import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SECTIONS_DIR = path.join(__dirname, '../public/drawings/sections');
const OUTPUT_DIR = path.join(__dirname, '../output');
const DETECTIONS_FILE = path.join(OUTPUT_DIR, 'all_detections.json');
const METADATA_FILE = path.join(SECTIONS_DIR, 'section_metadata.json');

// IoU threshold for considering two boxes as the same object
const IOU_THRESHOLD = 0.5;

// Distance threshold for center-based matching (in percentage)
const CENTER_DISTANCE_THRESHOLD = 5;

function calculateIoU(box1, box2) {
  // box format: { x, y, width, height } in percentage (0-100)
  const x1_min = box1.x;
  const y1_min = box1.y;
  const x1_max = box1.x + box1.width;
  const y1_max = box1.y + box1.height;

  const x2_min = box2.x;
  const y2_min = box2.y;
  const x2_max = box2.x + box2.width;
  const y2_max = box2.y + box2.height;

  const intersect_x_min = Math.max(x1_min, x2_min);
  const intersect_y_min = Math.max(y1_min, y2_min);
  const intersect_x_max = Math.min(x1_max, x2_max);
  const intersect_y_max = Math.min(y1_max, y2_max);

  if (intersect_x_max <= intersect_x_min || intersect_y_max <= intersect_y_min) {
    return 0;
  }

  const intersect_area = (intersect_x_max - intersect_x_min) * (intersect_y_max - intersect_y_min);
  const box1_area = box1.width * box1.height;
  const box2_area = box2.width * box2.height;
  const union_area = box1_area + box2_area - intersect_area;

  return intersect_area / union_area;
}

function calculateCenterDistance(box1, box2) {
  const center1_x = box1.x + box1.width / 2;
  const center1_y = box1.y + box1.height / 2;
  const center2_x = box2.x + box2.width / 2;
  const center2_y = box2.y + box2.height / 2;

  return Math.sqrt(Math.pow(center1_x - center2_x, 2) + Math.pow(center1_y - center2_y, 2));
}

function convertSectionCoordsToGlobal(box2d, sectionMeta, metadata) {
  // box2d format: [y_min, x_min, y_max, x_max] in 0-1000 scale
  const [y_min, x_min, y_max, x_max] = box2d;

  const originalWidth = metadata.originalImage.width;
  const originalHeight = metadata.originalImage.height;
  const { left, top, width: sectionWidth, height: sectionHeight } = sectionMeta;

  // Convert from 0-1000 scale to actual pixel coordinates within section
  const pixelX_min = (x_min / 1000) * sectionWidth;
  const pixelY_min = (y_min / 1000) * sectionHeight;
  const pixelX_max = (x_max / 1000) * sectionWidth;
  const pixelY_max = (y_max / 1000) * sectionHeight;

  // Add section offset to get global pixel coordinates
  const globalPixelX_min = left + pixelX_min;
  const globalPixelY_min = top + pixelY_min;
  const globalPixelX_max = left + pixelX_max;
  const globalPixelY_max = top + pixelY_max;

  // Convert to percentage (0-100)
  const x = (globalPixelX_min / originalWidth) * 100;
  const y = (globalPixelY_min / originalHeight) * 100;
  const width = ((globalPixelX_max - globalPixelX_min) / originalWidth) * 100;
  const height = ((globalPixelY_max - globalPixelY_min) / originalHeight) * 100;

  return { x, y, width, height };
}

function mergeBoxes(box1, box2) {
  // Merge two boxes by taking the union
  const x_min = Math.min(box1.x, box2.x);
  const y_min = Math.min(box1.y, box2.y);
  const x_max = Math.max(box1.x + box1.width, box2.x + box2.width);
  const y_max = Math.max(box1.y + box1.height, box2.y + box2.height);

  return {
    x: x_min,
    y: y_min,
    width: x_max - x_min,
    height: y_max - y_min,
  };
}

function normalizeStructureName(name) {
  // Normalize structure name for comparison
  return name
    .replace(/\s+/g, '')
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .replace(/[Ａ-Ｚａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .toLowerCase();
}

function areSameStructure(struct1, struct2, box1, box2) {
  // Check if two detections are the same structure
  const normalizedName1 = normalizeStructureName(struct1.name);
  const normalizedName2 = normalizeStructureName(struct2.name);

  // Same name and overlapping/close boxes
  if (normalizedName1 === normalizedName2) {
    const iou = calculateIoU(box1, box2);
    const centerDist = calculateCenterDistance(box1, box2);

    if (iou > IOU_THRESHOLD || centerDist < CENTER_DISTANCE_THRESHOLD) {
      return true;
    }
  }

  // Check if boxes are highly overlapping even with different names
  // (might be the same structure with different labels)
  const iou = calculateIoU(box1, box2);
  if (iou > 0.8) {
    console.log(`  Warning: High overlap (IoU=${iou.toFixed(2)}) between "${struct1.name}" and "${struct2.name}"`);
  }

  return false;
}

async function main() {
  // Load metadata
  if (!fs.existsSync(METADATA_FILE)) {
    console.error('Error: Section metadata not found. Run split-image.js first.');
    process.exit(1);
  }

  if (!fs.existsSync(DETECTIONS_FILE)) {
    console.error('Error: Detection results not found. Run detect-structures.js first.');
    process.exit(1);
  }

  const metadata = JSON.parse(fs.readFileSync(METADATA_FILE, 'utf-8'));
  const detections = JSON.parse(fs.readFileSync(DETECTIONS_FILE, 'utf-8'));

  console.log('Loading detections from all sections...\n');

  // Convert all detections to global coordinates
  const allStructures = [];

  for (const sectionDetection of detections) {
    const sectionName = sectionDetection.section;
    const sectionMeta = metadata.sections.find(s => s.section === sectionName);

    if (!sectionMeta) {
      console.error(`Warning: No metadata found for ${sectionName}`);
      continue;
    }

    if (!sectionDetection.structures || sectionDetection.structures.length === 0) {
      console.log(`${sectionName}: No structures detected`);
      continue;
    }

    console.log(`${sectionName}: ${sectionDetection.structures.length} structures`);

    for (const structure of sectionDetection.structures) {
      if (!structure.box_2d || structure.box_2d.length !== 4) {
        console.log(`  Skipping invalid box for "${structure.name}"`);
        continue;
      }

      const globalBounds = convertSectionCoordsToGlobal(structure.box_2d, sectionMeta, metadata);

      allStructures.push({
        name: structure.name,
        name_en: structure.name_en || '',
        bounds: globalBounds,
        sourceSection: sectionName,
      });
    }
  }

  console.log(`\nTotal structures before deduplication: ${allStructures.length}`);

  // Deduplicate structures
  const mergedStructures = [];

  for (const structure of allStructures) {
    let merged = false;

    for (const existing of mergedStructures) {
      if (areSameStructure(structure, existing, structure.bounds, existing.bounds)) {
        // Merge the boxes
        existing.bounds = mergeBoxes(existing.bounds, structure.bounds);
        existing.sourceSections = existing.sourceSections || [existing.sourceSection];
        existing.sourceSections.push(structure.sourceSection);
        merged = true;
        break;
      }
    }

    if (!merged) {
      mergedStructures.push({
        ...structure,
        sourceSections: [structure.sourceSection],
      });
    }
  }

  console.log(`Total structures after deduplication: ${mergedStructures.length}\n`);

  // Sort by position (top-left to bottom-right)
  mergedStructures.sort((a, b) => {
    const aScore = a.bounds.y * 100 + a.bounds.x;
    const bScore = b.bounds.y * 100 + b.bounds.x;
    return aScore - bScore;
  });

  // Generate output for drawingLinks.ts
  const drawingAreasOutput = mergedStructures.map((structure, index) => {
    const id = structure.name_en || `structure_${index + 1}`;

    return {
      id: id.replace(/\s+/g, '_').toLowerCase(),
      label: structure.name,
      labelEn: structure.name_en || '',
      bounds: {
        x: Math.round(structure.bounds.x * 100) / 100,
        y: Math.round(structure.bounds.y * 100) / 100,
        width: Math.round(structure.bounds.width * 100) / 100,
        height: Math.round(structure.bounds.height * 100) / 100,
      },
      relatedDrawings: [],
    };
  });

  // Print results
  console.log('Detected structures:');
  console.log('='.repeat(60));

  for (const area of drawingAreasOutput) {
    console.log(`\n${area.label} (${area.id})`);
    console.log(`  Position: x=${area.bounds.x}%, y=${area.bounds.y}%`);
    console.log(`  Size: ${area.bounds.width}% x ${area.bounds.height}%`);
  }

  // Save results
  const outputPath = path.join(OUTPUT_DIR, 'merged_structures.json');
  fs.writeFileSync(outputPath, JSON.stringify(drawingAreasOutput, null, 2));
  console.log(`\n\nResults saved to ${outputPath}`);

  // Generate TypeScript code for drawingLinks.ts
  const tsCode = `export const drawingAreas: DrawingArea[] = ${JSON.stringify(drawingAreasOutput, null, 2)};`;
  const tsOutputPath = path.join(OUTPUT_DIR, 'drawingAreas.ts');
  fs.writeFileSync(tsOutputPath, tsCode);
  console.log(`TypeScript code saved to ${tsOutputPath}`);
}

main().catch(console.error);

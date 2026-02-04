import sharp from 'sharp';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const INPUT_IMAGE = path.join(__dirname, '../public/drawings/page-010.png');
const OUTPUT_DIR = path.join(__dirname, '../public/drawings/sections');

const OVERLAP_RATIO = 0.10; // 10% overlap

async function splitImage() {
  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // Get image metadata
  const image = sharp(INPUT_IMAGE);
  const metadata = await image.metadata();
  const { width, height } = metadata;

  console.log(`Original image size: ${width} x ${height}`);

  // Calculate section sizes with overlap
  const baseWidth = Math.floor(width / 3);
  const baseHeight = Math.floor(height / 3);
  const overlapX = Math.floor(width * OVERLAP_RATIO / 2); // 5% on each side
  const overlapY = Math.floor(height * OVERLAP_RATIO / 2); // 5% on each side

  console.log(`Base section size: ${baseWidth} x ${baseHeight}`);
  console.log(`Overlap: ${overlapX}px (X), ${overlapY}px (Y)`);

  // Store section metadata for later use
  const sectionMetadata = [];

  for (let row = 1; row <= 3; row++) {
    for (let col = 1; col <= 3; col++) {
      // Calculate extraction coordinates
      let left, top, extractWidth, extractHeight;

      // Calculate starting position
      if (col === 1) {
        left = 0;
        extractWidth = baseWidth + overlapX;
      } else if (col === 2) {
        left = baseWidth - overlapX;
        extractWidth = baseWidth + overlapX * 2;
      } else {
        left = baseWidth * 2 - overlapX;
        extractWidth = width - left; // Extend to edge
      }

      if (row === 1) {
        top = 0;
        extractHeight = baseHeight + overlapY;
      } else if (row === 2) {
        top = baseHeight - overlapY;
        extractHeight = baseHeight + overlapY * 2;
      } else {
        top = baseHeight * 2 - overlapY;
        extractHeight = height - top; // Extend to edge
      }

      // Ensure we don't exceed image bounds
      extractWidth = Math.min(extractWidth, width - left);
      extractHeight = Math.min(extractHeight, height - top);

      const outputPath = path.join(OUTPUT_DIR, `section_${row}_${col}.png`);

      console.log(`Extracting section_${row}_${col}: left=${left}, top=${top}, width=${extractWidth}, height=${extractHeight}`);

      await sharp(INPUT_IMAGE)
        .extract({
          left,
          top,
          width: extractWidth,
          height: extractHeight,
        })
        .toFile(outputPath);

      // Store metadata for coordinate conversion later
      sectionMetadata.push({
        section: `section_${row}_${col}`,
        row,
        col,
        left,
        top,
        width: extractWidth,
        height: extractHeight,
        originalWidth: width,
        originalHeight: height,
      });

      console.log(`  -> Saved to ${outputPath}`);
    }
  }

  // Save metadata to JSON for use by merge script
  const metadataPath = path.join(OUTPUT_DIR, 'section_metadata.json');
  fs.writeFileSync(metadataPath, JSON.stringify({
    originalImage: {
      width,
      height,
    },
    overlapRatio: OVERLAP_RATIO,
    sections: sectionMetadata,
  }, null, 2));

  console.log(`\nMetadata saved to ${metadataPath}`);
  console.log('Done!');
}

splitImage().catch(console.error);

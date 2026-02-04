import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OUTPUT_DIR = path.join(__dirname, '../output');
const MAPPINGS_FILE = path.join(OUTPUT_DIR, 'structure_mappings.json');
const DRAWING_LINKS_FILE = path.join(__dirname, '../src/data/drawingLinks.ts');

// 既存のdrawingLinks.tsから座標情報を読み込む
function extractBoundsFromFile(content) {
  const boundsMap = {};

  // 各構造物のid と bounds を抽出
  const areaRegex = /id:\s*['"]([^'"]+)['"]\s*,[\s\S]*?bounds:\s*\{([^}]+)\}/g;
  let match;

  while ((match = areaRegex.exec(content)) !== null) {
    const id = match[1];
    const boundsStr = match[2];

    // bounds の各値を抽出
    const xMatch = boundsStr.match(/x:\s*([\d.]+)/);
    const yMatch = boundsStr.match(/y:\s*([\d.]+)/);
    const widthMatch = boundsStr.match(/width:\s*([\d.]+)/);
    const heightMatch = boundsStr.match(/height:\s*([\d.]+)/);

    if (xMatch && yMatch && widthMatch && heightMatch) {
      boundsMap[id] = {
        x: parseFloat(xMatch[1]),
        y: parseFloat(yMatch[1]),
        width: parseFloat(widthMatch[1]),
        height: parseFloat(heightMatch[1]),
      };
    }
  }

  return boundsMap;
}

function generateTypeScriptFile(mappings, boundsMap) {
  let output = `// 図面エリアの座標定義（パーセンテージベース）
export interface DrawingArea {
  id: string;
  label: string;
  labelEn: string;
  bounds: {
    x: number;      // 左端からの割合 (0-100)
    y: number;      // 上端からの割合 (0-100)
    width: number;  // 幅の割合 (0-100)
    height: number; // 高さの割合 (0-100)
  };
  relatedDrawings: RelatedDrawing[];
}

export interface RelatedDrawing {
  id: string;
  title: string;
  type: DrawingType;
  pageNumber: number;
  imagePath: string;
  isOutOfRange?: boolean;  // C-126以降のページ（サンプルデータ範囲外）
}

export type DrawingType = 'structure' | 'rebar' | 'section' | 'detail';

export const drawingTypeLabels: Record<DrawingType, string> = {
  structure: '構造図',
  rebar: '配筋図',
  section: '断面図',
  detail: '詳細図',
};

// 親図面（全体配置平面図）
export const mainDrawing = {
  id: 'main',
  title: '全体配置平面図',
  imagePath: '/drawings/page-010.png',
  pageNumber: 10,
};

// クリック可能エリアの定義（Gemini API検出結果 + 目次マッピング）
export const drawingAreas: DrawingArea[] = [\n`;

  for (const mapping of mappings) {
    const bounds = boundsMap[mapping.id];
    if (!bounds) {
      console.warn(`Warning: No bounds found for ${mapping.id}`);
      continue;
    }

    // 関連図面を最大10件に制限（デモ用）
    const limitedDrawings = mapping.relatedDrawings.slice(0, 10);

    output += `  {
    id: '${mapping.id}',
    label: '${mapping.label}',
    labelEn: '${mapping.labelEn}',
    bounds: {
      x: ${bounds.x},
      y: ${bounds.y},
      width: ${bounds.width},
      height: ${bounds.height},
    },
    relatedDrawings: [\n`;

    for (const drawing of limitedDrawings) {
      output += `      {
        id: '${drawing.id}',
        title: '${drawing.title}',
        type: '${drawing.type}',
        pageNumber: ${drawing.pageNumber},
        imagePath: '${drawing.imagePath}',`;

      if (drawing.isOutOfRange) {
        output += `
        isOutOfRange: true,`;
      }

      output += `
      },\n`;
    }

    output += `    ],
  },\n`;
  }

  output += `];
`;

  return output;
}

async function main() {
  // マッピング結果を読み込み
  if (!fs.existsSync(MAPPINGS_FILE)) {
    console.error('Error: Mappings file not found. Run map-related-drawings.js first.');
    process.exit(1);
  }

  const mappings = JSON.parse(fs.readFileSync(MAPPINGS_FILE, 'utf-8'));

  // 既存のdrawingLinks.tsから座標を読み込み
  const existingContent = fs.readFileSync(DRAWING_LINKS_FILE, 'utf-8');
  const boundsMap = extractBoundsFromFile(existingContent);

  console.log('Loaded bounds for structures:');
  for (const [id, bounds] of Object.entries(boundsMap)) {
    console.log(`  ${id}: x=${bounds.x}, y=${bounds.y}`);
  }
  console.log('');

  // 新しいTypeScriptファイルを生成
  const newContent = generateTypeScriptFile(mappings, boundsMap);

  // ファイルを書き込み
  fs.writeFileSync(DRAWING_LINKS_FILE, newContent);
  console.log(`Updated ${DRAWING_LINKS_FILE}`);

  // 統計を表示
  console.log('\nMapping summary:');
  for (const mapping of mappings) {
    const total = mapping.relatedDrawings.length;
    const outOfRange = mapping.relatedDrawings.filter(d => d.isOutOfRange).length;
    const inRange = total - outOfRange;
    console.log(`  ${mapping.label}: ${total} drawings (${inRange} in range, ${outOfRange} out of range)`);
  }
}

main().catch(console.error);

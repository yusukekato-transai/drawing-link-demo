import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OUTPUT_DIR = path.join(__dirname, '../output');
const TOC_FILE = path.join(OUTPUT_DIR, 'toc_drawings.json');

// 現在の構造物リスト（drawingLinks.tsから）
const STRUCTURES = [
  { id: 'receiving_well', label: '着水井', labelEn: 'Receiving Well' },
  { id: 'no_3_pac_mixing_basin', label: '3号PAC混和池', labelEn: 'No.3 PAC Mixing Basin' },
  { id: 'no_1_pac_mixing_basin', label: '1号PAC混和池', labelEn: 'No.1 PAC Mixing Basin' },
  { id: 'no_2_pac_mixing_basin', label: '2号PAC混和池', labelEn: 'No.2 PAC Mixing Basin' },
  { id: 'no_1_chemical_sedimentation_tank', label: '1号薬品沈でん池', labelEn: 'No.1 Chemical Sedimentation Tank' },
  { id: 'no_2_chemical_sedimentation_tank', label: '2号薬品沈でん池', labelEn: 'No.2 Chemical Sedimentation Tank' },
  { id: 'no_3_chemical_sedimentation_tank', label: '3号薬品沈でん池', labelEn: 'No.3 Chemical Sedimentation Tank' },
  { id: 'ordinary_sedimentation_basin', label: '普通沈でん池', labelEn: 'Ordinary Sedimentation Basin' },
  { id: 'no_5_intake_pump_room', label: '第5取水ポンプ室', labelEn: 'No.5 Intake Pump Room' },
  { id: 'rapid_mixing_pump_room', label: '急速かくはんポンプ室', labelEn: 'Rapid Mixing Pump Room' },
  { id: 'old_no1_chemical_sedimentation_basin', label: '旧1号薬品沈でん池', labelEn: 'Old No.1 Chemical Sedimentation Basin' },
  { id: 'no_2_intake_pump_room', label: '第2取水ポンプ室', labelEn: 'No.2 Intake Pump Room' },
  { id: 'no_3_rapid_sand_filter', label: '3号急速ろ過池', labelEn: 'No.3 Rapid Sand Filter' },
  { id: 'no_8_slow_sand_filter', label: '8号緩速ろ過池', labelEn: 'No.8 Slow Sand Filter' },
  { id: 'glf_rapid_filtration_basin', label: 'GLF急速ろ過池', labelEn: 'GLF Rapid Filtration Basin' },
  { id: 'no_10_sun_drying_bed', label: '10号天日乾燥場', labelEn: 'No. 10 Sun Drying Bed' },
  { id: 'dehydrator_building', label: '脱水機棟', labelEn: 'Dehydrator Building' },
];

// 構造物名のキーワードマッピング（部分一致用）
const KEYWORD_MAPPINGS = {
  '着水井': ['着水井'],
  '3号PAC混和池': ['3号PAC混和池', '３号PAC混和池'],
  '1号PAC混和池': ['1号PAC混和池', '１号PAC混和池'],
  '2号PAC混和池': ['2号PAC混和池', '２号PAC混和池'],
  '1号薬品沈でん池': ['1号薬品沈でん池', '１号薬品沈でん池'],
  '2号薬品沈でん池': ['2号薬品沈でん池', '２号薬品沈でん池'],
  '3号薬品沈でん池': ['3号薬品沈でん池', '３号薬品沈でん池', '新3号薬品沈でん池'],
  '普通沈でん池': ['普通沈でん池', '普通沈澱池', '普沈'],
  '第5取水ポンプ室': ['第5取水ポンプ', '第５取水ポンプ', '5号取水ポンプ'],
  '急速かくはんポンプ室': ['急速かくはん', '急速攪拌', '急速撹拌'],
  '旧1号薬品沈でん池': ['旧1号薬品沈でん', '旧１号薬品沈でん'],
  '第2取水ポンプ室': ['第2取水ポンプ', '第２取水ポンプ', '2号取水ポンプ'],
  '3号急速ろ過池': ['3号急速ろ過', '３号急速ろ過', '3号急速濾過'],
  '8号緩速ろ過池': ['8号緩速ろ過', '８号緩速ろ過', '8号緩速濾過'],
  'GLF急速ろ過池': ['GLF急速ろ過', 'GLF急速濾過'],
  '10号天日乾燥場': ['10号天日乾燥', '１０号天日乾燥'],
  '脱水機棟': ['脱水機棟', '脱水機'],
};

// 図面タイプを判定
function determineDrawingType(title) {
  if (title.includes('配筋')) return 'rebar';
  if (title.includes('断面')) return 'section';
  if (title.includes('詳細')) return 'detail';
  return 'structure';
}

// ページ番号が範囲外かどうか
const MAX_PAGE = 125;

// PDFページ番号と図面番号のオフセット
// 目次の図面番号(C-1等) + 7 = 実際のPDFページ番号
const PAGE_OFFSET = 7;

function isOutOfRange(pageNumber) {
  return pageNumber > MAX_PAGE;
}

// 構造物に関連する図面を探す
function findRelatedDrawings(structureLabel, tocDrawings) {
  const keywords = KEYWORD_MAPPINGS[structureLabel] || [structureLabel];
  const related = [];

  for (const drawing of tocDrawings) {
    const title = drawing.title;
    const matchesKeyword = keywords.some(keyword => title.includes(keyword));

    if (matchesKeyword) {
      const pageNumber = drawing.pageNumber;
      const outOfRange = isOutOfRange(pageNumber);

      // PDFページ番号 = 図面番号 + オフセット
      const pdfPageNumber = pageNumber + PAGE_OFFSET;
      const pdfOutOfRange = pdfPageNumber > (MAX_PAGE + PAGE_OFFSET);

      related.push({
        id: `${structureLabel.replace(/\s+/g, '_').toLowerCase()}_${related.length + 1}`,
        title: title,
        type: determineDrawingType(title),
        pageNumber: pageNumber,  // 表示用（図面番号）
        imagePath: outOfRange ? '' : `/drawings/page-${String(pdfPageNumber).padStart(3, '0')}.png`,
        isOutOfRange: outOfRange,
      });
    }
  }

  // ページ番号でソート
  related.sort((a, b) => a.pageNumber - b.pageNumber);

  return related;
}

async function main() {
  // 目次データを読み込み
  if (!fs.existsSync(TOC_FILE)) {
    console.error('Error: TOC file not found. Run parse-toc.js first.');
    process.exit(1);
  }

  const tocDrawings = JSON.parse(fs.readFileSync(TOC_FILE, 'utf-8'));
  console.log(`Loaded ${tocDrawings.length} drawings from TOC\n`);

  // 各構造物に関連図面をマッピング
  const mappingResults = [];

  for (const structure of STRUCTURES) {
    const relatedDrawings = findRelatedDrawings(structure.label, tocDrawings);

    mappingResults.push({
      ...structure,
      relatedDrawings,
    });

    console.log(`${structure.label}: ${relatedDrawings.length} related drawings`);
    relatedDrawings.forEach(d => {
      const status = d.isOutOfRange ? ' [OUT OF RANGE]' : '';
      console.log(`  - ${d.title} (p.${d.pageNumber})${status}`);
    });
    console.log('');
  }

  // 結果を保存
  const outputPath = path.join(OUTPUT_DIR, 'structure_mappings.json');
  fs.writeFileSync(outputPath, JSON.stringify(mappingResults, null, 2));
  console.log(`\nResults saved to ${outputPath}`);

  // TypeScript形式で出力（drawingLinks.ts用）
  const tsOutput = generateTypeScriptOutput(mappingResults);
  const tsOutputPath = path.join(OUTPUT_DIR, 'drawingAreas_with_related.ts');
  fs.writeFileSync(tsOutputPath, tsOutput);
  console.log(`TypeScript output saved to ${tsOutputPath}`);
}

function generateTypeScriptOutput(mappingResults) {
  const areas = mappingResults.map(structure => {
    const relatedDrawings = structure.relatedDrawings.map(d => ({
      id: d.id,
      title: d.title,
      type: d.type,
      pageNumber: d.pageNumber,
      imagePath: d.imagePath,
      ...(d.isOutOfRange ? { isOutOfRange: true } : {}),
    }));

    return {
      id: structure.id,
      label: structure.label,
      labelEn: structure.labelEn,
      bounds: '/* 既存の座標を維持 */',
      relatedDrawings,
    };
  });

  let output = '// 関連図面マッピング結果\n';
  output += '// このファイルの relatedDrawings を drawingLinks.ts にマージしてください\n\n';

  for (const area of areas) {
    output += `// ${area.label}\n`;
    output += `relatedDrawings: ${JSON.stringify(area.relatedDrawings, null, 2)},\n\n`;
  }

  return output;
}

main().catch(console.error);

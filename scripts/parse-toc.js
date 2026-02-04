import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenerativeAI } from '@google/generative-ai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DRAWINGS_DIR = path.join(__dirname, '../public/drawings');
const OUTPUT_DIR = path.join(__dirname, '../output');

// 目次ページ（page-002〜006）
const TOC_PAGES = [2, 3, 4, 5, 6];

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function parseTocPage(pageNumber) {
  const imagePath = path.join(DRAWINGS_DIR, `page-${String(pageNumber).padStart(3, '0')}.png`);

  if (!fs.existsSync(imagePath)) {
    console.error(`Image not found: ${imagePath}`);
    return [];
  }

  console.log(`Processing TOC page ${pageNumber}...`);

  const imageData = fs.readFileSync(imagePath);
  const base64Image = imageData.toString('base64');

  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const prompt = `この図面目録（目次）から全ての図面名とページ番号を抽出してください。

注意事項：
- 表の各行から「図面タイトル」と「ページ番号」を正確に読み取る
- ページ番号は数字のみ（C-XXXの場合はXXXの数字部分のみ）
- 空白行や見出し行は無視する

出力形式（JSON配列のみ、他のテキストは不要）:
[
  { "title": "図面タイトル", "pageNumber": 数字 },
  ...
]`;

  try {
    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          mimeType: 'image/png',
          data: base64Image,
        },
      },
    ]);

    const response = result.response.text();

    // JSONを抽出
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const drawings = JSON.parse(jsonMatch[0]);
      console.log(`  Found ${drawings.length} drawings`);
      return drawings;
    } else {
      console.error(`  Failed to parse JSON from response`);
      return [];
    }
  } catch (error) {
    console.error(`  Error processing page ${pageNumber}:`, error.message);
    return [];
  }
}

async function main() {
  if (!process.env.GEMINI_API_KEY) {
    console.error('Error: GEMINI_API_KEY environment variable is not set');
    process.exit(1);
  }

  // 出力ディレクトリ作成
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log('Parsing TOC pages...\n');

  const allDrawings = [];

  for (const pageNumber of TOC_PAGES) {
    const drawings = await parseTocPage(pageNumber);
    allDrawings.push(...drawings);

    // API制限を避けるため少し待機
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // 重複を除去（同じタイトルがある場合）
  const uniqueDrawings = [];
  const seenTitles = new Set();

  for (const drawing of allDrawings) {
    if (!seenTitles.has(drawing.title)) {
      seenTitles.add(drawing.title);
      uniqueDrawings.push(drawing);
    }
  }

  // ページ番号でソート
  uniqueDrawings.sort((a, b) => a.pageNumber - b.pageNumber);

  console.log(`\nTotal unique drawings: ${uniqueDrawings.length}`);

  // 結果を保存
  const outputPath = path.join(OUTPUT_DIR, 'toc_drawings.json');
  fs.writeFileSync(outputPath, JSON.stringify(uniqueDrawings, null, 2));
  console.log(`\nResults saved to ${outputPath}`);

  // 一部をプレビュー
  console.log('\nPreview (first 10 drawings):');
  uniqueDrawings.slice(0, 10).forEach(d => {
    console.log(`  ${d.pageNumber}: ${d.title}`);
  });
}

main().catch(console.error);

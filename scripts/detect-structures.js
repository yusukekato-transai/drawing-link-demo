import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SECTIONS_DIR = path.join(__dirname, '../public/drawings/sections');
const OUTPUT_DIR = path.join(__dirname, '../output');

// Model name
const MODEL_NAME = 'gemini-3-pro-preview';

// Get API key from environment variable
const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.error('Error: GEMINI_API_KEY environment variable is not set');
  console.error('Please set it with: export GEMINI_API_KEY=your_api_key_here');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(API_KEY);

const DETECTION_PROMPT = `
あなたは建築図面解析の専門家です。この浄水場の設計図面から、全ての構造物・設備を検出してください。

## 出力形式
以下のJSON形式で出力してください。必ずJSONのみを出力し、他の説明は不要です。

{
  "structures": [
    {
      "name": "構造物名（日本語）",
      "name_en": "structure_name_english",
      "box_2d": [y_min, x_min, y_max, x_max]
    }
  ]
}

## 座標系の説明
- box_2dは画像の左上を原点(0,0)、右下を(1000,1000)とした座標系です
- 形式: [y_min, x_min, y_max, x_max]（0-1000の整数値）
- y_min: 上端のY座標
- x_min: 左端のX座標
- y_max: 下端のY座標
- x_max: 右端のX座標

## 検出対象
以下のような構造物を全て検出してください:
- 着水井（ちゃくすいい）
- 混和池（こんわち）- PAC混和池、急速混和池など
- 沈でん池（ちんでんち）- 薬品沈でん池、普通沈でん池など
- ろ過池（ろかち）
- ポンプ室・ポンプ井
- 配水池
- 薬品注入設備
- 管廊（かんろう）
- その他の構造物や設備

## 注意事項
- 図面上のラベル・注釈を参考に構造物名を特定してください
- 小さな設備や機器も含めて検出してください
- 構造物が部分的にしか見えない場合も、見える範囲でバウンディングボックスを設定してください
- 必ず有効なJSONのみを出力してください
`;

async function detectStructures(imagePath, sectionName) {
  const model = genAI.getGenerativeModel({ model: MODEL_NAME });

  // Read image as base64
  const imageData = fs.readFileSync(imagePath);
  const base64Image = imageData.toString('base64');

  // Determine mime type
  const ext = path.extname(imagePath).toLowerCase();
  const mimeType = ext === '.png' ? 'image/png' : 'image/jpeg';

  console.log(`Processing ${sectionName}...`);

  try {
    const result = await model.generateContent([
      {
        inlineData: {
          mimeType,
          data: base64Image,
        },
      },
      { text: DETECTION_PROMPT },
    ]);

    const response = await result.response;
    const text = response.text();

    // Extract JSON from response
    let jsonStr = text;

    // Try to find JSON in the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonStr = jsonMatch[0];
    }

    // Parse JSON
    const parsed = JSON.parse(jsonStr);

    console.log(`  Found ${parsed.structures?.length || 0} structures`);

    return {
      section: sectionName,
      ...parsed,
    };
  } catch (error) {
    console.error(`  Error processing ${sectionName}:`, error.message);
    return {
      section: sectionName,
      structures: [],
      error: error.message,
    };
  }
}

async function main() {
  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // Get all section images
  const sectionFiles = fs.readdirSync(SECTIONS_DIR)
    .filter(f => f.startsWith('section_') && f.endsWith('.png'))
    .sort();

  console.log(`Found ${sectionFiles.length} section images`);
  console.log(`Using model: ${MODEL_NAME}`);
  console.log('');

  const allResults = [];

  for (const file of sectionFiles) {
    const imagePath = path.join(SECTIONS_DIR, file);
    const sectionName = path.basename(file, '.png');

    const result = await detectStructures(imagePath, sectionName);
    allResults.push(result);

    // Save individual result
    const outputPath = path.join(OUTPUT_DIR, `${sectionName}_detection.json`);
    fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
    console.log(`  -> Saved to ${outputPath}`);
    console.log('');

    // Add delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Save combined results
  const combinedPath = path.join(OUTPUT_DIR, 'all_detections.json');
  fs.writeFileSync(combinedPath, JSON.stringify(allResults, null, 2));
  console.log(`\nAll results saved to ${combinedPath}`);
}

main().catch(console.error);

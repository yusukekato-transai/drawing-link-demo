// 図面エリアの座標定義（パーセンテージベース）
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
  isASeries?: boolean;     // A系列図面（今回のサンプルデータに含まれない）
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
export const drawingAreas: DrawingArea[] = [
  {
    id: 'receiving_well',
    label: '着水井',
    labelEn: 'Receiving Well',
    bounds: {
      x: 69.95,
      y: 35.21,
      width: 3.5,
      height: 8.74,
    },
    relatedDrawings: [
      { id: 'chakusui-1', title: '着水井構造図(1)', type: 'structure', pageNumber: 22, imagePath: '/drawings/page-029.png' },
      { id: 'chakusui-2', title: '着水井構造図(2)', type: 'structure', pageNumber: 23, imagePath: '/drawings/page-030.png' },
      { id: 'chakusui-3', title: '着水井構造図(3)', type: 'structure', pageNumber: 24, imagePath: '/drawings/page-031.png' },
      { id: 'chakusui-4', title: '着水井構造図(4)', type: 'structure', pageNumber: 25, imagePath: '/drawings/page-032.png' },
      { id: 'chakusui-5', title: '着水井構造図(5)', type: 'structure', pageNumber: 26, imagePath: '/drawings/page-033.png' },
      { id: 'chakusui-6', title: '着水井構造図(6)', type: 'structure', pageNumber: 27, imagePath: '/drawings/page-034.png' },
      { id: 'chakusui-7', title: '着水井構造図(7)', type: 'structure', pageNumber: 28, imagePath: '/drawings/page-035.png' },
      { id: 'chakusui-8', title: '着水井配筋要領図(1)', type: 'rebar', pageNumber: 29, imagePath: '/drawings/page-036.png' },
      { id: 'chakusui-9', title: '着水井配筋要領図(2)', type: 'rebar', pageNumber: 30, imagePath: '/drawings/page-037.png' },
      { id: 'chakusui-10', title: '着水井配筋図(1)', type: 'rebar', pageNumber: 31, imagePath: '/drawings/page-038.png' },
    ],
  },
  {
    id: 'no_3_pac_mixing_basin',
    label: '3号PAC混和池',
    labelEn: 'No.3 PAC Mixing Basin',
    bounds: {
      x: 61.18,
      y: 31,
      width: 6.91,
      height: 8.44,
    },
    relatedDrawings: [
      { id: 'pac3-1', title: '3号PAC混和池構造図(1)', type: 'structure', pageNumber: 52, imagePath: '/drawings/page-059.png' },
      { id: 'pac3-2', title: '3号PAC混和池構造図(2)', type: 'structure', pageNumber: 53, imagePath: '/drawings/page-060.png' },
      { id: 'pac3-3', title: '3号PAC混和池構造図(3)', type: 'structure', pageNumber: 54, imagePath: '/drawings/page-061.png' },
      { id: 'pac3-4', title: '3号PAC混和池構造図(4)', type: 'structure', pageNumber: 55, imagePath: '/drawings/page-062.png' },
      { id: 'pac3-5', title: '3号PAC混和池構造図(5)', type: 'structure', pageNumber: 56, imagePath: '/drawings/page-063.png' },
      { id: 'pac3-6', title: '3号PAC混和池構造図(6)', type: 'structure', pageNumber: 57, imagePath: '/drawings/page-064.png' },
      { id: 'pac3-7', title: '3号PAC混和池構造図(7)', type: 'structure', pageNumber: 58, imagePath: '/drawings/page-065.png' },
      { id: 'pac3-8', title: '3号PAC混和池配筋図(1)', type: 'rebar', pageNumber: 78, imagePath: '/drawings/page-085.png' },
      { id: 'pac3-9', title: '3号PAC混和池配筋図(2)', type: 'rebar', pageNumber: 79, imagePath: '/drawings/page-086.png' },
      { id: 'pac3-10', title: '3号PAC混和池配筋図(3)', type: 'rebar', pageNumber: 80, imagePath: '/drawings/page-087.png' },
    ],
  },
  {
    id: 'no_1_pac_mixing_basin',
    label: '1号PAC混和池',
    labelEn: 'No.1 PAC Mixing Basin',
    bounds: {
      x: 35.6,
      y: 34.87,
      width: 7,
      height: 4.58,
    },
    relatedDrawings: [
      { id: 'pac12-1', title: '1,2号PAC混和池構造図(1)', type: 'structure', pageNumber: 45, imagePath: '/drawings/page-052.png' },
      { id: 'pac12-2', title: '1,2号PAC混和池構造図(2)', type: 'structure', pageNumber: 46, imagePath: '/drawings/page-053.png' },
      { id: 'pac12-3', title: '1,2号PAC混和池構造図(3)', type: 'structure', pageNumber: 47, imagePath: '/drawings/page-054.png' },
      { id: 'pac12-4', title: '1,2号PAC混和池構造図(4)', type: 'structure', pageNumber: 48, imagePath: '/drawings/page-055.png' },
      { id: 'pac12-5', title: '1,2号PAC混和池構造図(5)', type: 'structure', pageNumber: 49, imagePath: '/drawings/page-056.png' },
      { id: 'pac12-6', title: '1,2号PAC混和池配筋図(1)', type: 'rebar', pageNumber: 61, imagePath: '/drawings/page-068.png' },
      { id: 'pac12-7', title: '1,2号PAC混和池配筋図(2)', type: 'rebar', pageNumber: 62, imagePath: '/drawings/page-069.png' },
      { id: 'pac12-8', title: '1,2号PAC混和池配筋図(3)', type: 'rebar', pageNumber: 63, imagePath: '/drawings/page-070.png' },
    ],
  },
  {
    id: 'no_2_pac_mixing_basin',
    label: '2号PAC混和池',
    labelEn: 'No.2 PAC Mixing Basin',
    bounds: {
      x: 48.21,
      y: 34.87,
      width: 6.7,
      height: 4.58,
    },
    relatedDrawings: [
      { id: 'pac2-1', title: '1,2号PAC混和池構造図(1)', type: 'structure', pageNumber: 45, imagePath: '/drawings/page-052.png' },
      { id: 'pac2-2', title: '1,2号PAC混和池構造図(3)', type: 'structure', pageNumber: 47, imagePath: '/drawings/page-054.png' },
      { id: 'pac2-3', title: '1,2号PAC混和池配筋図(3)', type: 'rebar', pageNumber: 63, imagePath: '/drawings/page-070.png' },
      { id: 'pac2-4', title: '1,2号PAC混和池配筋図(4)', type: 'rebar', pageNumber: 64, imagePath: '/drawings/page-071.png' },
    ],
  },
  {
    id: 'no_1_chemical_sedimentation_tank',
    label: '1号薬品沈でん池',
    labelEn: 'No.1 Chemical Sedimentation Tank',
    bounds: {
      x: 30.93,
      y: 39.75,
      width: 12.32,
      height: 26.18,
    },
    relatedDrawings: [
      { id: 'yakuhin1-1', title: '1号薬品沈でん池 階段室改修図', type: 'structure', pageNumber: 16, imagePath: '', isASeries: true },
      { id: 'yakuhin1-2', title: '1号薬品沈でん池 排気塔改修図', type: 'structure', pageNumber: 17, imagePath: '', isASeries: true },
      { id: 'yakuhin1-3', title: '1号薬品沈でん池改修図(1)', type: 'structure', pageNumber: 111, imagePath: '/drawings/page-118.png' },
      { id: 'yakuhin1-4', title: '1号薬品沈でん池改修図(2)', type: 'structure', pageNumber: 112, imagePath: '/drawings/page-119.png' },
      { id: 'yakuhin1-5', title: '1号薬品沈でん池改修図(3)', type: 'structure', pageNumber: 113, imagePath: '/drawings/page-120.png' },
      { id: 'yakuhin1-6', title: '1号薬品沈でん池改修図(4)', type: 'structure', pageNumber: 114, imagePath: '/drawings/page-121.png' },
      { id: 'yakuhin1-7', title: '1号薬品沈でん池改修図(5)', type: 'structure', pageNumber: 115, imagePath: '/drawings/page-122.png' },
      { id: 'yakuhin1-8', title: '1号薬品沈でん池改修図(6)', type: 'structure', pageNumber: 116, imagePath: '/drawings/page-123.png' },
      { id: 'yakuhin1-9', title: '1号薬品沈でん池改修図(7)', type: 'structure', pageNumber: 117, imagePath: '/drawings/page-124.png' },
      { id: 'yakuhin1-10', title: '1号薬品沈でん池改修図(8)', type: 'structure', pageNumber: 118, imagePath: '/drawings/page-125.png' },
    ],
  },
  {
    id: 'no_2_chemical_sedimentation_tank',
    label: '2号薬品沈でん池',
    labelEn: 'No.2 Chemical Sedimentation Tank',
    bounds: {
      x: 43.46,
      y: 39.75,
      width: 12.19,
      height: 25.96,
    },
    relatedDrawings: [
      { id: 'yakuhin2-1', title: '2号薬品沈でん池 階段室改修図', type: 'structure', pageNumber: 18, imagePath: '', isASeries: true },
      { id: 'yakuhin2-2', title: '2号薬品沈でん池 排気塔改修図', type: 'structure', pageNumber: 19, imagePath: '', isASeries: true },
      { id: 'yakuhin2-3', title: '2号薬品沈でん池改修図(1)', type: 'structure', pageNumber: 159, imagePath: '', isOutOfRange: true },
      { id: 'yakuhin2-4', title: '2号薬品沈でん池改修図(2)', type: 'structure', pageNumber: 160, imagePath: '', isOutOfRange: true },
      { id: 'yakuhin2-5', title: '2号薬品沈でん池改修図(3)', type: 'structure', pageNumber: 161, imagePath: '', isOutOfRange: true },
      { id: 'yakuhin2-6', title: '2号薬品沈でん池改修図(4)', type: 'structure', pageNumber: 162, imagePath: '', isOutOfRange: true },
      { id: 'yakuhin2-7', title: '2号薬品沈でん池改修図(5)', type: 'structure', pageNumber: 163, imagePath: '', isOutOfRange: true },
    ],
  },
  {
    id: 'no_3_chemical_sedimentation_tank',
    label: '3号薬品沈でん池',
    labelEn: 'No.3 Chemical Sedimentation Tank',
    bounds: {
      x: 56.08,
      y: 39.75,
      width: 12.66,
      height: 25.96,
    },
    relatedDrawings: [
      { id: 'yakuhin3-1', title: '3号薬品沈でん池 階段室意匠図', type: 'structure', pageNumber: 7, imagePath: '', isASeries: true },
      { id: 'yakuhin3-2', title: '3号薬品沈でん池 階段室伏図・軸組図・部材リスト', type: 'structure', pageNumber: 14, imagePath: '', isASeries: true },
      { id: 'yakuhin3-3', title: '3号薬品沈でん池 階段室 各部配筋図', type: 'rebar', pageNumber: 15, imagePath: '', isASeries: true },
      { id: 'yakuhin3-4', title: '3号薬品沈でん池構造図(1)', type: 'structure', pageNumber: 206, imagePath: '', isOutOfRange: true },
      { id: 'yakuhin3-5', title: '3号薬品沈でん池構造図(2)', type: 'structure', pageNumber: 207, imagePath: '', isOutOfRange: true },
      { id: 'yakuhin3-6', title: '3号薬品沈でん池構造図(3)', type: 'structure', pageNumber: 208, imagePath: '', isOutOfRange: true },
      { id: 'yakuhin3-7', title: '3号薬品沈でん池構造図(4)', type: 'structure', pageNumber: 209, imagePath: '', isOutOfRange: true },
    ],
  },
  {
    id: 'ordinary_sedimentation_basin',
    label: '普通沈でん池',
    labelEn: 'Ordinary Sedimentation Basin',
    bounds: {
      x: 3.06,
      y: 37.8,
      width: 12.62,
      height: 29.21,
    },
    relatedDrawings: [],
  },
  {
    id: 'no_5_intake_pump_room',
    label: '第5取水ポンプ室',
    labelEn: 'No.5 Intake Pump Room',
    bounds: {
      x: 20.85,
      y: 7.85,
      width: 7.46,
      height: 7.27,
    },
    relatedDrawings: [],
  },
  {
    id: 'rapid_mixing_pump_room',
    label: '急速かくはんポンプ室',
    labelEn: 'Rapid Mixing Pump Room',
    bounds: {
      x: 28.12,
      y: 23.73,
      width: 5.74,
      height: 3.64,
    },
    relatedDrawings: [],
  },
  {
    id: 'old_no1_chemical_sedimentation_basin',
    label: '旧1号薬品沈でん池',
    labelEn: 'Old No.1 Chemical Sedimentation Basin',
    bounds: {
      x: 18.36,
      y: 39.75,
      width: 12.43,
      height: 26.4,
    },
    relatedDrawings: [
      { id: 'old-yakuhin-1', title: '旧1号薬品沈でん池撤去図', type: 'structure', pageNumber: 95, imagePath: '/drawings/page-102.png' },
      { id: 'old-yakuhin-2', title: '旧1号薬品沈でん池改修図(1)', type: 'structure', pageNumber: 96, imagePath: '/drawings/page-103.png' },
      { id: 'old-yakuhin-3', title: '旧1号薬品沈でん池改修図(2)', type: 'structure', pageNumber: 97, imagePath: '/drawings/page-104.png' },
    ],
  },
  {
    id: 'no_2_intake_pump_room',
    label: '第2取水ポンプ室',
    labelEn: 'No.2 Intake Pump Room',
    bounds: {
      x: 85.23,
      y: 40.92,
      width: 5.18,
      height: 5.32,
    },
    relatedDrawings: [],
  },
  {
    id: 'no_3_rapid_sand_filter',
    label: '3号急速ろ過池',
    labelEn: 'No.3 Rapid Sand Filter',
    bounds: {
      x: 32.66,
      y: 74.82,
      width: 17.72,
      height: 15.57,
    },
    relatedDrawings: [],
  },
  {
    id: 'no_8_slow_sand_filter',
    label: '8号緩速ろ過池',
    labelEn: 'No.8 Slow Sand Filter',
    bounds: {
      x: 53.62,
      y: 74.82,
      width: 13.96,
      height: 18.45,
    },
    relatedDrawings: [],
  },
  {
    id: 'glf_rapid_filtration_basin',
    label: 'GLF急速ろ過池',
    labelEn: 'GLF Rapid Filtration Basin',
    bounds: {
      x: 16.91,
      y: 75.32,
      width: 3.94,
      height: 3.73,
    },
    relatedDrawings: [],
  },
  {
    id: 'no_10_sun_drying_bed',
    label: '10号天日乾燥場',
    labelEn: 'No. 10 Sun Drying Bed',
    bounds: {
      x: 67.85,
      y: 74.86,
      width: 14.04,
      height: 18.3,
    },
    relatedDrawings: [],
  },
  {
    id: 'dehydrator_building',
    label: '脱水機棟',
    labelEn: 'Dehydrator Building',
    bounds: {
      x: 85.84,
      y: 82.47,
      width: 5.26,
      height: 4.23,
    },
    relatedDrawings: [],
  },
];

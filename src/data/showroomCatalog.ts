export type RoomId = 'living' | 'bedroom' | 'dining';

export type LightingPresetId = 'morning' | 'golden' | 'evening';

export interface LightingPresetConfig {
  id: LightingPresetId;
  label: string;
  description: string;
  icon: string;
  swatchHex: string;
  sunPosition: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  interiorColor: string;
  interiorIntensity: number;
  coveColor: string;
  coveIntensity: number;
  backgroundHex: string;
  environmentIntensity: number;
  exposure: number;
}

export type RoomSurfaceId =
  | 'allWalls'
  | 'backWall'
  | 'leftWall'
  | 'panelling'
  | 'floor'
  | 'ceiling'
  | 'frames'
  | 'cove'
  | 'rug';

export type WallSheenId = 'matte' | 'eggshell' | 'satin';

export type FloorMaterialId = 'travertine' | 'oak-parquet' | 'basalt' | 'alabaster';

export interface RoomCustomization {
  backWallColor: string;
  leftWallColor: string;
  panellingColor: string;
  wallSheen: WallSheenId;
  floorMaterial: FloorMaterialId;
  floorColor: string;
  ceilingColor: string;
  baseboardColor: string;
  frameColor: string;
  coveColor: string;
  rugColor: string;
}

export interface FurnitureTransform {
  x: number;
  z: number;
  rotY: number;
}

export const DEFAULT_ROOM_CUSTOMIZATION: RoomCustomization = {
  backWallColor: '#F2ECE1',
  leftWallColor: '#EBE3D5',
  panellingColor: '#7D5B42',
  wallSheen: 'matte',
  floorMaterial: 'travertine',
  floorColor: '#FFFFFF',
  ceilingColor: '#F5F0E7',
  baseboardColor: '#D8CFC0',
  frameColor: '#231E1B',
  coveColor: '#FFE3B8',
  rugColor: '#FFFFFF',
};

export const ROOM_SURFACE_LABELS: Record<RoomSurfaceId, string> = {
  allWalls: 'All Walls',
  backWall: 'Back Wall',
  leftWall: 'Left Wall',
  panelling: 'Walnut Panelling',
  floor: 'Floor',
  ceiling: 'Ceiling',
  frames: 'Window Frames',
  cove: 'Cove Light',
  rug: 'Area Rug',
};

export const PANELLING_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'American Walnut', hex: '#7D5B42' },
  { name: 'Smoked Walnut', hex: '#4A3527' },
  { name: 'White Oak', hex: '#C4A682' },
  { name: 'Ebonized Ash', hex: '#282422' },
];

export type ArchitecturalCalloutId = 'frames' | 'panelling' | 'backWall' | 'floor' | 'cove';

export interface ArchitecturalCalloutConfig {
  id: ArchitecturalCalloutId;
  surface: RoomSurfaceId;
  code: string;
  label: string;
  detail: string;
  position: [number, number, number];
  align: 'left' | 'right';
}

export const ARCHITECTURAL_CALLOUTS: ArchitecturalCalloutConfig[] = [
  {
    id: 'frames',
    surface: 'frames',
    code: 'ARC-01',
    label: 'Floor-to-ceiling windows',
    detail: 'Low-iron glazing · Anodized mullions',
    position: [3.15, 2.25, -0.35],
    align: 'left',
  },
  {
    id: 'panelling',
    surface: 'panelling',
    code: 'ARC-02',
    label: 'Walnut panelling',
    detail: 'Vertical acoustic timber slats',
    position: [-3.36, 1.95, -0.7],
    align: 'right',
  },
  {
    id: 'backWall',
    surface: 'backWall',
    code: 'ARC-03',
    label: 'Mineral lime plaster',
    detail: 'Hand-troweled matte wall finish',
    position: [-1.95, 2.58, -2.68],
    align: 'right',
  },
  {
    id: 'floor',
    surface: 'floor',
    code: 'ARC-04',
    label: 'Architectural flooring',
    detail: 'Honed stone or oak parquet',
    position: [1.55, 0.08, 1.55],
    align: 'left',
  },
  {
    id: 'cove',
    surface: 'cove',
    code: 'ARC-05',
    label: 'Recessed sky cove',
    detail: 'Linear indirect perimeter glow',
    position: [0.95, 3.46, -2.35],
    align: 'left',
  },
];

export type WallArtStyleId =
  | 'bas-relief'
  | 'terracotta-sun'
  | 'nordic-grid'
  | 'kintsugi-nocturne'
  | 'botanical-study'
  | 'travertine-arch';

export interface WallArtEditionSpec {
  id: WallArtStyleId;
  title: string;
  medium: string;
  palette: [string, string, string];
}

export const WALL_ART_EDITIONS: WallArtEditionSpec[] = [
  {
    id: 'bas-relief',
    title: 'Arch Bas-Relief 04',
    medium: 'Mineral Plaster & Ink',
    palette: ['#EFE7DA', '#A39079', '#302822'],
  },
  {
    id: 'terracotta-sun',
    title: 'Sienna Sun Horizon',
    medium: 'Pigmented Clay & Ochre',
    palette: ['#F2E9DC', '#C26D4D', '#D9B17E'],
  },
  {
    id: 'nordic-grid',
    title: 'Nordic Mineral Grid',
    medium: 'Gesso & Slate Pigment',
    palette: ['#EAEAE4', '#4B6375', '#8DA3B2'],
  },
  {
    id: 'kintsugi-nocturne',
    title: 'Kintsugi Nocturne',
    medium: 'Smoked Charcoal & Gold Leaf',
    palette: ['#25201D', '#C9A462', '#6B5A49'],
  },
  {
    id: 'botanical-study',
    title: 'Olive Herbarium II',
    medium: 'Archival Linen Lithograph',
    palette: ['#F4EFE6', '#5F7354', '#A9B59E'],
  },
  {
    id: 'travertine-arch',
    title: 'Travertine Monolith',
    medium: 'Layered Chalk & Umber',
    palette: ['#E9E0D1', '#7A5B43', '#C9BBA6'],
  },
];

export type WallMountSide = 'back' | 'left';

export type PlaceableFurnitureKey =
  | 'lounge-chair'
  | 'side-table'
  | 'floor-lamp'
  | 'credenza'
  | 'ottoman'
  | 'wall-triptych'
  | 'brass-sunburst'
  | 'ceramic-wall-plates'
  | 'woven-tapestry'
  | 'arched-mirror'
  | 'monolith-canvas';

export interface PlaceableFurnitureSpec {
  key: PlaceableFurnitureKey;
  name: string;
  category: string;
  placement: 'floor' | 'wall';
  dimensions: string;
  price: number;
  description: string;
  defaultFinish: FinishId;
  availableFinishes: FinishId[];
  hotspotHeight: number;
  defaultArtStyle?: WallArtStyleId;
}

export interface PlacedFurnitureItem {
  instanceId: string;
  catalogKey: PlaceableFurnitureKey;
  room: RoomId;
  x: number;
  y?: number;
  z: number;
  rotY: number;
  wallSide?: WallMountSide;
  finishId: FinishId;
  artStyleId?: WallArtStyleId;
}

export const PLACEABLE_FURNITURE_CATALOG: PlaceableFurnitureSpec[] = [
  {
    key: 'lounge-chair',
    name: 'Sora Bouclé Armchair',
    category: 'Accent Seating',
    placement: 'floor',
    dimensions: '84 × 80 × 74 cm',
    price: 2450,
    description: 'Wrap-around sculptural barrel armchair on turned walnut legs.',
    defaultFinish: 'cream-boucle',
    availableFinishes: ['cream-boucle', 'warm-oat', 'charcoal-linen'],
    hotspotHeight: 0.78,
  },
  {
    key: 'side-table',
    name: 'Colonna Drum Side Table',
    category: 'Tables & Plinths',
    placement: 'floor',
    dimensions: '46 × 46 × 50 cm',
    price: 980,
    description: 'Cylindrical solid walnut occasional table with brushed brass collar.',
    defaultFinish: 'smoked-walnut',
    availableFinishes: ['smoked-walnut', 'natural-walnut'],
    hotspotHeight: 0.56,
  },
  {
    key: 'floor-lamp',
    name: 'Lumina Arc Floor Lamp',
    category: 'Architectural Lighting',
    placement: 'floor',
    dimensions: '44 × 44 × 178 cm',
    price: 1620,
    description: 'Slender brushed-brass column lamp with a warm glowing opal diffuser.',
    defaultFinish: 'smoked-walnut',
    availableFinishes: ['smoked-walnut', 'natural-walnut'],
    hotspotHeight: 1.55,
  },
  {
    key: 'credenza',
    name: 'Brera Slatted Credenza',
    category: 'Architectural Storage',
    placement: 'floor',
    dimensions: '180 × 46 × 68 cm',
    price: 4200,
    description: 'Low fluted walnut console cabinet elevated on minimalist timber legs.',
    defaultFinish: 'smoked-walnut',
    availableFinishes: ['smoked-walnut', 'natural-walnut'],
    hotspotHeight: 0.76,
  },
  {
    key: 'ottoman',
    name: 'Lune Sculptural Ottoman',
    category: 'Accent Seating',
    placement: 'floor',
    dimensions: '76 × 76 × 40 cm',
    price: 1350,
    description: 'Rounded upholstered bouclé pouf anchored by a recessed walnut ring.',
    defaultFinish: 'warm-oat',
    availableFinishes: ['cream-boucle', 'warm-oat', 'charcoal-linen'],
    hotspotHeight: 0.45,
  },
  {
    key: 'wall-triptych',
    name: 'Caldera Bas-Relief Triptych',
    category: 'Wall Artifacts & Art',
    placement: 'wall',
    dimensions: '165 × 82 × 5 cm',
    price: 2650,
    description: 'Three-panel sculptural mineral plaster relief mounted in shadow-gap timber frames.',
    defaultFinish: 'smoked-walnut',
    availableFinishes: ['smoked-walnut', 'natural-walnut', 'charcoal-linen'],
    hotspotHeight: 2.0,
    defaultArtStyle: 'travertine-arch',
  },
  {
    key: 'brass-sunburst',
    name: 'Solis Brass Wall Sculpture',
    category: 'Wall Artifacts & Art',
    placement: 'wall',
    dimensions: '96 × 96 × 7 cm',
    price: 1980,
    description: 'Architectural brushed-brass concentric rings radiating from a honed travertine core.',
    defaultFinish: 'smoked-walnut',
    availableFinishes: ['smoked-walnut', 'natural-walnut', 'cream-boucle'],
    hotspotHeight: 2.0,
  },
  {
    key: 'ceramic-wall-plates',
    name: 'Tivoli Ceramic Wall Plates',
    category: 'Wall Artifacts & Art',
    placement: 'wall',
    dimensions: '118 × 72 × 6 cm',
    price: 1120,
    description: 'Asymmetric gallery trio of hand-lathed stoneware discs in mineral glazes.',
    defaultFinish: 'warm-oat',
    availableFinishes: ['cream-boucle', 'warm-oat', 'charcoal-linen'],
    hotspotHeight: 1.95,
  },
  {
    key: 'woven-tapestry',
    name: 'Loom & Walnut Tapestry',
    category: 'Wall Artifacts & Art',
    placement: 'wall',
    dimensions: '94 × 132 × 6 cm',
    price: 1740,
    description: 'Hand-loomed French wool-bouclé architectural tapestry suspended from a walnut dowel.',
    defaultFinish: 'cream-boucle',
    availableFinishes: ['cream-boucle', 'warm-oat', 'charcoal-linen'],
    hotspotHeight: 2.05,
  },
  {
    key: 'arched-mirror',
    name: 'Arco Brass & Smoked Mirror',
    category: 'Wall Artifacts & Art',
    placement: 'wall',
    dimensions: '82 × 148 × 9 cm',
    price: 2290,
    description: 'Tall arched gallery mirror with smoked architectural glass and a travertine micro-ledge.',
    defaultFinish: 'smoked-walnut',
    availableFinishes: ['smoked-walnut', 'natural-walnut', 'charcoal-linen'],
    hotspotHeight: 1.95,
  },
  {
    key: 'monolith-canvas',
    name: 'Horizon Boxed Linen Canvas',
    category: 'Wall Artifacts & Art',
    placement: 'wall',
    dimensions: '116 × 138 × 6 cm',
    price: 2150,
    description: 'Museum-stretched raw linen canvas framed in a deep recessed timber floater frame.',
    defaultFinish: 'natural-walnut',
    availableFinishes: ['smoked-walnut', 'natural-walnut', 'charcoal-linen'],
    hotspotHeight: 2.05,
    defaultArtStyle: 'terracotta-sun',
  },
];

export const WALL_SHEEN_OPTIONS: Array<{
  id: WallSheenId;
  label: string;
  roughness: number;
}> = [
  { id: 'matte', label: 'Matte Plaster', roughness: 0.9 },
  { id: 'eggshell', label: 'Eggshell', roughness: 0.56 },
  { id: 'satin', label: 'Venetian Satin', roughness: 0.3 },
];

export const WALL_PAINT_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'Warm Ivory', hex: '#F2ECE1' },
  { name: 'Roman Sand', hex: '#E6DAC7' },
  { name: 'Sage Chalk', hex: '#CBD4C6' },
  { name: 'Terracotta Clay', hex: '#C6856D' },
  { name: 'Dusty Ochre', hex: '#D8BD96' },
  { name: 'Mineral Blue', hex: '#7D97A8' },
  { name: 'Nordic Slate', hex: '#3D4B59' },
  { name: 'Smoked Espresso', hex: '#382E28' },
];

export const FLOOR_MATERIAL_OPTIONS: Array<{
  id: FloorMaterialId;
  label: string;
  swatchHex: string;
  roughness: number;
}> = [
  { id: 'travertine', label: 'Roman Travertine', swatchHex: '#E5DDD0', roughness: 0.62 },
  { id: 'oak-parquet', label: 'Oak Parquet', swatchHex: '#9D7751', roughness: 0.54 },
  { id: 'basalt', label: 'Charcoal Basalt', swatchHex: '#3C3A38', roughness: 0.72 },
  { id: 'alabaster', label: 'Alabaster Cement', swatchHex: '#EFECE6', roughness: 0.45 },
];

export const CEILING_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'Soft Chalk', hex: '#F5F0E7' },
  { name: 'Warm Greige', hex: '#E3DACB' },
  { name: 'Slate Mist', hex: '#CAD2D9' },
  { name: 'Architectural Charcoal', hex: '#2D2824' },
];

export const FRAME_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'Matte Black', hex: '#231E1B' },
  { name: 'Brushed Brass', hex: '#B49257' },
  { name: 'Warm Bronze', hex: '#5C4432' },
  { name: 'Satin Steel', hex: '#A5ACB3' },
];

export const COVE_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'Warm Architectural', hex: '#FFE3B8' },
  { name: 'Warm Candle', hex: '#FBBF77' },
  { name: 'Daylight White', hex: '#F5F7FA' },
  { name: 'Electric Sky', hex: '#38BDF8' },
  { name: 'Soft Emerald', hex: '#34D399' },
];

export const RUG_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'Natural Ivory', hex: '#FFFFFF' },
  { name: 'Oatmeal Heather', hex: '#DDD1BE' },
  { name: 'Sage Wool', hex: '#C7D0C4' },
  { name: 'Charcoal Bouclé', hex: '#4B4641' },
];

export const ROOM_THEME_PRESETS: Array<{
  id: string;
  label: string;
  config: Partial<RoomCustomization>;
}> = [
  {
    id: 'ivory-gallery',
    label: 'Ivory Gallery',
    config: DEFAULT_ROOM_CUSTOMIZATION,
  },
  {
    id: 'terracotta-warmth',
    label: 'Roman Clay',
    config: {
      backWallColor: '#C6856D',
      leftWallColor: '#E6DAC7',
      panellingColor: '#5C402D',
      floorMaterial: 'travertine',
      floorColor: '#FFFFFF',
      ceilingColor: '#F5F0E7',
      frameColor: '#5C4432',
      coveColor: '#FBBF77',
    },
  },
  {
    id: 'nordic-sage',
    label: 'Nordic Sage',
    config: {
      backWallColor: '#CBD4C6',
      leftWallColor: '#E5E7E1',
      panellingColor: '#B89A78',
      floorMaterial: 'oak-parquet',
      floorColor: '#FFFFFF',
      ceilingColor: '#F5F0E7',
      frameColor: '#231E1B',
      coveColor: '#F5F7FA',
    },
  },
  {
    id: 'midnight-atelier',
    label: 'Midnight Slate',
    config: {
      backWallColor: '#3D4B59',
      leftWallColor: '#2E3843',
      panellingColor: '#4A3527',
      floorMaterial: 'basalt',
      floorColor: '#FFFFFF',
      ceilingColor: '#2D2824',
      frameColor: '#B49257',
      coveColor: '#38BDF8',
    },
  },
];

export const LIGHTING_PRESET_ORDER: LightingPresetId[] = [
  'morning',
  'golden',
  'evening',
];

export const LIGHTING_PRESETS: Record<LightingPresetId, LightingPresetConfig> = {
  morning: {
    id: 'morning',
    label: 'Morning Light',
    description: 'Soft, warm natural daylight',
    icon: 'wb_sunny',
    swatchHex: '#FFF1D6',
    sunPosition: [7.8, 3.35, 1.9],
    sunColor: '#FFF0D8',
    sunIntensity: 2.05,
    ambientColor: '#FFF7EC',
    ambientIntensity: 0.14,
    hemiSky: '#D6E6F5',
    hemiGround: '#9E8970',
    hemiIntensity: 0.54,
    interiorColor: '#FFE8CC',
    interiorIntensity: 0.85,
    coveColor: '#FFE2B5',
    coveIntensity: 0.42,
    backgroundHex: '#E5DDD0',
    environmentIntensity: 0.52,
    exposure: 0.91,
  },
  golden: {
    id: 'golden',
    label: 'Golden Hour',
    description: 'Dramatic, high-contrast warmth',
    icon: 'wb_twilight',
    swatchHex: '#F59E42',
    sunPosition: [9.4, 2.35, 1.85],
    sunColor: '#FFB66E',
    sunIntensity: 2.45,
    ambientColor: '#FFE1BF',
    ambientIntensity: 0.11,
    hemiSky: '#E8B88C',
    hemiGround: '#594636',
    hemiIntensity: 0.34,
    interiorColor: '#FFC98A',
    interiorIntensity: 1.15,
    coveColor: '#FBBF77',
    coveIntensity: 0.48,
    backgroundHex: '#D8C2A8',
    environmentIntensity: 0.42,
    exposure: 0.89,
  },
  evening: {
    id: 'evening',
    label: 'Evening Mood',
    description: 'Subtle, blue-toned twilight',
    icon: 'bedtime',
    swatchHex: '#38BDF8',
    sunPosition: [7.6, 4.4, 2.8],
    sunColor: '#88B4E8',
    sunIntensity: 0.65,
    ambientColor: '#90B2DB',
    ambientIntensity: 0.18,
    hemiSky: '#4A6E99',
    hemiGround: '#242B36',
    hemiIntensity: 0.44,
    interiorColor: '#A9CBEF',
    interiorIntensity: 0.95,
    coveColor: '#38BDF8',
    coveIntensity: 1.55,
    backgroundHex: '#202D3D',
    environmentIntensity: 0.32,
    exposure: 0.94,
  },
};

export type ProductId =
  | 'lune-sofa'
  | 'walnut-table'
  | 'ceramic-decor'
  | 'indoor-plant'
  | 'wall-art'
  | 'atelier-bed'
  | 'travertine-nightstand'
  | 'monolith-dining-table'
  | 'curved-dining-chairs'
  | 'halo-pendant';

export type FinishId =
  | 'cream-boucle'
  | 'warm-oat'
  | 'charcoal-linen'
  | 'smoked-walnut'
  | 'natural-walnut';

export interface FinishOption {
  id: FinishId;
  name: string;
  swatchHex: string;
  note: string;
}

export interface ShowroomProduct {
  id: ProductId;
  room: RoomId;
  name: string;
  category: string;
  subtitle: string;
  price: number;
  dimensions: string;
  materials: string;
  description: string;
  hotspotPosition: [number, number, number];
  cameraView: {
    position: [number, number, number];
    target: [number, number, number];
  };
  defaultFinish: FinishId;
  availableFinishes: FinishId[];
}

export interface RoomSceneConfig {
  id: RoomId;
  label: string;
  kicker: string;
  title: string;
  description: string;
  cameraView: {
    position: [number, number, number];
    target: [number, number, number];
  };
  lighting: {
    sunPosition: [number, number, number];
    sunColor: string;
    sunIntensity: number;
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    interiorColor: string;
    interiorIntensity: number;
    coveIntensity: number;
  };
  hotspotIds: ProductId[];
}

export const FINISH_OPTIONS: Record<FinishId, FinishOption> = {
  'cream-boucle': {
    id: 'cream-boucle',
    name: 'Cream French Bouclé',
    swatchHex: '#F3EDE2',
    note: 'Normandy wool-alpaca weave',
  },
  'warm-oat': {
    id: 'warm-oat',
    name: 'Warm Beige Bouclé',
    swatchHex: '#DDD1BE',
    note: 'Undyed raw heather fleece',
  },
  'charcoal-linen': {
    id: 'charcoal-linen',
    name: 'Charcoal Belgian Linen',
    swatchHex: '#3A3734',
    note: 'Heavyweight architectural weave',
  },
  'smoked-walnut': {
    id: 'smoked-walnut',
    name: 'Smoked American Walnut',
    swatchHex: '#4A3527',
    note: 'Kiln-finished matte oil',
  },
  'natural-walnut': {
    id: 'natural-walnut',
    name: 'Natural Honey Walnut',
    swatchHex: '#7A573B',
    note: 'Hand-rubbed satin grain',
  },
};

export const ROOM_SCENES: Record<RoomId, RoomSceneConfig> = {
  living: {
    id: 'living',
    label: 'Living Room',
    kicker: 'Pavilion 01 · Living',
    title: 'Sculptural Living Pavilion',
    description:
      'Sunlit reception room anchored by a curved bouclé three-seat sofa, smoked walnut coffee table, and Roman travertine accents.',
    cameraView: {
      position: [3.45, 2.05, 4.15],
      target: [-0.15, 0.72, -0.35],
    },
    lighting: {
      sunPosition: [7.2, 5.8, 3.6],
      sunColor: '#FFF5E2',
      sunIntensity: 1.95,
      hemiSky: '#DCEBFF',
      hemiGround: '#A89782',
      hemiIntensity: 0.55,
      interiorColor: '#FFEAD0',
      interiorIntensity: 1.0,
      coveIntensity: 0.45,
    },
    hotspotIds: ['lune-sofa', 'walnut-table'],
  },
  bedroom: {
    id: 'bedroom',
    label: 'Bedroom',
    kicker: 'Pavilion 02 · Sanctuary',
    title: 'Golden-Hour Bedroom Suite',
    description:
      'Low-profile walnut platform bed with an enveloping cream bouclé headboard, travertine bedside plinths, and warm evening illumination.',
    cameraView: {
      position: [3.1, 1.95, 3.85],
      target: [-0.15, 0.7, -0.55],
    },
    lighting: {
      sunPosition: [8.4, 3.3, 2.1],
      sunColor: '#FFD3A1',
      sunIntensity: 1.55,
      hemiSky: '#F0DEC8',
      hemiGround: '#8D7C68',
      hemiIntensity: 0.48,
      interiorColor: '#FFD8A8',
      interiorIntensity: 1.15,
      coveIntensity: 0.38,
    },
    hotspotIds: ['atelier-bed', 'travertine-nightstand'],
  },
  dining: {
    id: 'dining',
    label: 'Dining Room',
    kicker: 'Pavilion 03 · Atelier Dining',
    title: 'Architectural Dining Gallery',
    description:
      'Monumental smoked walnut dining table surrounded by six curved bouclé armchairs beneath a floating halo luminaire.',
    cameraView: {
      position: [3.7, 2.35, 4.35],
      target: [-0.1, 0.82, -0.15],
    },
    lighting: {
      sunPosition: [6.0, 6.8, 4.2],
      sunColor: '#FFF9F0',
      sunIntensity: 2.05,
      hemiSky: '#E2EFFC',
      hemiGround: '#B3A28E',
      hemiIntensity: 0.58,
      interiorColor: '#FFE8C8',
      interiorIntensity: 1.1,
      coveIntensity: 0.55,
    },
    hotspotIds: ['monolith-dining-table', 'curved-dining-chairs', 'halo-pendant'],
  },
};

export const SHOWROOM_PRODUCTS: Record<ProductId, ShowroomProduct> = {
  'lune-sofa': {
    id: 'lune-sofa',
    room: 'living',
    name: 'Lune Curved Sofa',
    category: 'Sculptural Seating',
    subtitle: 'Three-Seat Curved Architectural Sofa',
    price: 6850,
    dimensions: '280 × 110 × 76 cm',
    materials: 'French Bouclé Upholstery · Solid Walnut Legs',
    description:
      'Gently sweeping three-seat silhouette featuring deep contoured seat cushions, separate lumbar back bolsters, padded wrap-around armrests, and four turned walnut legs.',
    hotspotPosition: [-0.2, 1.08, -1.05],
    cameraView: {
      position: [1.9, 1.55, 1.85],
      target: [-0.2, 0.55, -1.1],
    },
    defaultFinish: 'cream-boucle',
    availableFinishes: ['cream-boucle', 'warm-oat', 'charcoal-linen'],
  },
  'walnut-table': {
    id: 'walnut-table',
    room: 'living',
    name: 'Monolith Walnut Table',
    category: 'Tables & Plinths',
    subtitle: 'Rounded Solid Walnut Coffee Table',
    price: 2950,
    dimensions: '148 × 88 × 36 cm',
    materials: 'Solid American Walnut · Brushed Brass Collars',
    description:
      'Generously chamfered rounded-oval walnut deck supported by twin sculptural fluted pedestals with recessed brass shadow collars.',
    hotspotPosition: [-0.15, 0.55, 0.65],
    cameraView: {
      position: [-1.85, 1.25, 2.35],
      target: [-0.15, 0.3, 0.65],
    },
    defaultFinish: 'smoked-walnut',
    availableFinishes: ['smoked-walnut', 'natural-walnut'],
  },
  'ceramic-decor': {
    id: 'ceramic-decor',
    room: 'living',
    name: 'Tivoli Ceramic & Monographs',
    category: 'Architectural Objects',
    subtitle: 'Hand-Thrown Vase & Curated Linen Volumes',
    price: 640,
    dimensions: '34 × 24 × 28 cm',
    materials: 'Matte Limestone Glaze · Linen-Bound Editions',
    description:
      'Minimalist lathed stoneware vessel paired with linen-bound architectural monographs curated for tactile tabletop balance.',
    hotspotPosition: [0.18, 0.72, 0.6],
    cameraView: {
      position: [1.15, 1.05, 1.85],
      target: [0.05, 0.45, 0.65],
    },
    defaultFinish: 'cream-boucle',
    availableFinishes: ['cream-boucle', 'warm-oat'],
  },
  'indoor-plant': {
    id: 'indoor-plant',
    room: 'living',
    name: 'Olive & Travertine Planter',
    category: 'Botanical Architecture',
    subtitle: 'Sculptural Indoor Olive Tree in Honed Stone',
    price: 1180,
    dimensions: '62 × 62 × 185 cm',
    materials: 'Honed Ceramic Vessel · Organic Foliage',
    description:
      'Multi-stem indoor botanical specimen anchored in a matte ivory architectural vessel placed to catch south-facing window light.',
    hotspotPosition: [2.35, 1.55, -2.05],
    cameraView: {
      position: [0.4, 1.65, 0.8],
      target: [2.35, 1.1, -2.05],
    },
    defaultFinish: 'cream-boucle',
    availableFinishes: ['cream-boucle', 'warm-oat'],
  },
  'wall-art': {
    id: 'wall-art',
    room: 'living',
    name: 'Bas-Relief Diptych 04',
    category: 'Spatial Artworks',
    subtitle: 'Framed Plaster & Walnut Gallery Relief',
    price: 2400,
    dimensions: '150 × 110 × 6 cm',
    materials: 'Hand-Troweled Mineral Plaster · Walnut Frame',
    description:
      'Minimalist architectural wall relief cast in warm mineral lime plaster and framed in smoked American walnut.',
    hotspotPosition: [-0.2, 2.25, -2.65],
    cameraView: {
      position: [-0.2, 1.95, 0.65],
      target: [-0.2, 2.05, -2.65],
    },
    defaultFinish: 'smoked-walnut',
    availableFinishes: ['smoked-walnut', 'natural-walnut'],
  },
  'atelier-bed': {
    id: 'atelier-bed',
    room: 'bedroom',
    name: 'Serene Platform Bed',
    category: 'Bedroom Sanctuary',
    subtitle: 'Curved Bouclé Headboard & Walnut Plinth',
    price: 7400,
    dimensions: '228 × 216 × 106 cm',
    materials: 'French Bouclé · Smoked American Walnut',
    description:
      'Low architectural timber platform wrapped in a wide cushioned bouclé headboard with tailored Belgian linen bedding.',
    hotspotPosition: [-0.2, 1.12, -1.35],
    cameraView: {
      position: [2.05, 1.55, 2.2],
      target: [-0.2, 0.68, -0.95],
    },
    defaultFinish: 'cream-boucle',
    availableFinishes: ['cream-boucle', 'warm-oat', 'charcoal-linen'],
  },
  'travertine-nightstand': {
    id: 'travertine-nightstand',
    room: 'bedroom',
    name: 'Colonna Bedside Plinth & Lamp',
    category: 'Bedroom Objects',
    subtitle: 'Cylindrical Walnut Table & Opal Diffuser',
    price: 1650,
    dimensions: '48 × 48 × 54 cm',
    materials: 'Smoked Walnut · Mouth-Blown Opal Glass',
    description:
      'Monolithic fluted bedside drum topped with a warm dimmable opal glass sphere luminaire.',
    hotspotPosition: [1.38, 0.72, -1.78],
    cameraView: {
      position: [2.5, 1.25, 0.45],
      target: [1.35, 0.6, -1.78],
    },
    defaultFinish: 'smoked-walnut',
    availableFinishes: ['smoked-walnut', 'natural-walnut'],
  },
  'monolith-dining-table': {
    id: 'monolith-dining-table',
    room: 'dining',
    name: 'Atelier Dining Table',
    category: 'Dining Architecture',
    subtitle: 'Eight-Seat Rounded Solid Walnut Table',
    price: 5900,
    dimensions: '240 × 105 × 75 cm',
    materials: 'Solid American Walnut · Brushed Brass Reveal',
    description:
      'Expansive chamfered walnut dining slab cantilevered across twin monumental drum pedestals for architectural dining spaces.',
    hotspotPosition: [-0.15, 0.92, -0.15],
    cameraView: {
      position: [2.25, 1.7, 2.35],
      target: [-0.15, 0.72, -0.15],
    },
    defaultFinish: 'smoked-walnut',
    availableFinishes: ['smoked-walnut', 'natural-walnut'],
  },
  'curved-dining-chairs': {
    id: 'curved-dining-chairs',
    room: 'dining',
    name: 'Vela Dining Armchair Set',
    category: 'Dining Seating',
    subtitle: 'Curved Barrel Back in Ivory Bouclé',
    price: 1280,
    dimensions: '58 × 56 × 78 cm',
    materials: 'French Bouclé · Turned Walnut Legs',
    description:
      'Ergonomic wrap-around dining chair proportioned for lingering evening conversation around the Atelier Dining Table.',
    hotspotPosition: [0.72, 0.95, 0.62],
    cameraView: {
      position: [2.1, 1.38, 2.15],
      target: [0.5, 0.68, 0.45],
    },
    defaultFinish: 'cream-boucle',
    availableFinishes: ['cream-boucle', 'warm-oat', 'charcoal-linen'],
  },
  'halo-pendant': {
    id: 'halo-pendant',
    room: 'dining',
    name: 'Halo Linear Ring Luminaire',
    category: 'Atmospheric Light',
    subtitle: 'Suspended Brushed Brass & Opal Diffuser',
    price: 2250,
    dimensions: '110 × 110 × 12 cm',
    materials: 'Brushed Architectural Brass · Warm LED Ring',
    description:
      'Floating architectural brass ring luminaire casting warm dining illumination paired with subtle upper sky-blue ambient glow.',
    hotspotPosition: [-0.15, 2.25, -0.15],
    cameraView: {
      position: [2.1, 2.1, 2.2],
      target: [-0.15, 1.85, -0.15],
    },
    defaultFinish: 'smoked-walnut',
    availableFinishes: ['smoked-walnut', 'natural-walnut'],
  },
};

export const HERO_INTRO_START_CAMERA = {
  position: [4.85, 2.55, 5.75] as [number, number, number],
  target: [-0.55, 1.0, -0.85] as [number, number, number],
};

export const HERO_CAMERA_VIEW = {
  position: [3.95, 2.15, 4.65] as [number, number, number],
  target: [-0.35, 0.85, -0.55] as [number, number, number],
};

export const SHOWROOM_OVERVIEW_CAMERA = ROOM_SCENES.living.cameraView;

export interface MaterialProvenanceItem {
  code: string;
  title: string;
  origin: string;
  description: string;
  swatchHex: string;
  textureNote: string;
}

export const MATERIAL_PROVENANCE: MaterialProvenanceItem[] = [
  {
    code: 'MAT-01',
    title: 'Ivory French Bouclé',
    origin: 'Normandy, France',
    description:
      'Heavyweight looped wool-alpaca weave milled in Normandy for deep acoustic softness and sculptural curve retention.',
    swatchHex: '#F3EDE2',
    textureNote: '840 g/m² · Martindale 65,000',
  },
  {
    code: 'MAT-02',
    title: 'Smoked Walnut',
    origin: 'Ohio Valley, USA',
    description:
      'Kiln-finished American black walnut hand-rubbed with matte natural oil to preserve open-pore grain depth.',
    swatchHex: '#4A3527',
    textureNote: 'FSC Certified · Zero-VOC Matte Oil',
  },
  {
    code: 'MAT-03',
    title: 'Honed Travertine',
    origin: 'Tivoli, Italy',
    description:
      'Unfilled Roman silver-beige limestone cut along the vein for architectural floors, plinths, and vessels.',
    swatchHex: '#DDD1BE',
    textureNote: 'Open-Pore Honed · Sealed Matte',
  },
];

export type FrameCategory = 'todos' | 'clasicos' | 'monos' | 'dorados' | 'ilustrados';

export interface FrameOpening {
  /** Normalized center X (0–1) of the transparent window */
  cx: number;
  /** Normalized center Y (0–1) of the transparent window */
  cy: number;
  /** Normalized width (0–1) of the transparent window */
  rw: number;
  /** Normalized height (0–1) of the transparent window */
  rh: number;
}

export interface WreathFrame {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<FrameCategory, 'todos'>;
  src: string;
  width: number;
  height: number;
  opening: FrameOpening;
  isCustom?: boolean;
}

export interface PhotoTransform {
  /** Normalized offset X relative to canvas width */
  x: number;
  /** Normalized offset Y relative to canvas height */
  y: number;
  /** Multiplier relative to auto-cover scale (1 = fits opening snugly) */
  scale: number;
  /** Rotation in degrees (-180 to 180) */
  rotation: number;
  flipX: boolean;
  flipY: boolean;
}

export type FilterPresetId = 'original' | 'calida' | 'suave' | 'nitida' | 'bn';

export interface PhotoAdjustments {
  preset: FilterPresetId;
  brightness: number; // 50–150, default 100
  contrast: number; // 50–150, default 100
  saturation: number; // 0–200, default 100
  warmth: number; // 0–100 (sepia-like warmth), default 0
  grayscale: number; // 0–100, default 0
}

export interface CaptionSettings {
  enabled: boolean;
  text: string;
  font: 'serif' | 'sans';
  color: string;
}

export type ExportFormat = 'png' | 'jpeg' | 'webp';
export type ExportResolution = 1080 | 1500 | 2048 | 0; // 0 = original frame size

export interface LoadedPhoto {
  name: string;
  src: string;
  width: number;
  height: number;
}

export interface SavedCreation {
  id: string;
  title: string;
  frameId: string;
  frameName: string;
  dataUrl: string;
  width: number;
  height: number;
  createdAt: number;
}

export type AppView = 'editor' | 'marcos' | 'guardados';

export const DEFAULT_TRANSFORM: PhotoTransform = {
  x: 0,
  y: 0,
  scale: 1,
  rotation: 0,
  flipX: false,
  flipY: false,
};

export const DEFAULT_ADJUSTMENTS: PhotoAdjustments = {
  preset: 'original',
  brightness: 100,
  contrast: 100,
  saturation: 100,
  warmth: 0,
  grayscale: 0,
};

export const DEFAULT_CAPTION: CaptionSettings = {
  enabled: false,
  text: 'Feliz Navidad 2026',
  font: 'serif',
  color: '#1C4532',
};

export const FILTER_PRESETS: Array<{
  id: FilterPresetId;
  label: string;
  values: Omit<PhotoAdjustments, 'preset'>;
}> = [
  {
    id: 'original',
    label: 'Original',
    values: { brightness: 100, contrast: 100, saturation: 100, warmth: 0, grayscale: 0 },
  },
  {
    id: 'calida',
    label: 'Cálida',
    values: { brightness: 104, contrast: 105, saturation: 108, warmth: 20, grayscale: 0 },
  },
  {
    id: 'suave',
    label: 'Suave',
    values: { brightness: 108, contrast: 92, saturation: 90, warmth: 8, grayscale: 0 },
  },
  {
    id: 'nitida',
    label: 'Nítida',
    values: { brightness: 102, contrast: 118, saturation: 112, warmth: 0, grayscale: 0 },
  },
  {
    id: 'bn',
    label: 'B/N',
    values: { brightness: 103, contrast: 112, saturation: 0, warmth: 0, grayscale: 100 },
  },
];

export const INNER_MAT_SWATCHES: Array<{ label: string; value: string }> = [
  { label: 'Blanco', value: '#FFFFFF' },
  { label: 'Marfil', value: '#FAF7F0' },
  { label: 'Arena', value: '#EFECE3' },
  { label: 'Pino', value: '#1C4532' },
  { label: 'Acebo', value: '#7A2022' },
  { label: 'Carbón', value: '#1F2321' },
];

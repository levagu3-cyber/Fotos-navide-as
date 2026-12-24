import React, { useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Download,
  FlipHorizontal2,
  FlipVertical2,
  ImagePlus,
  Loader2,
  RotateCcw,
  RotateCw,
  Trash2,
} from 'lucide-react';
import {
  CaptionSettings,
  DEFAULT_ADJUSTMENTS,
  ExportFormat,
  ExportResolution,
  FILTER_PRESETS,
  INNER_MAT_SWATCHES,
  LoadedPhoto,
  PhotoAdjustments,
  PhotoTransform,
  WreathFrame,
} from '../types';

interface InspectorPanelProps {
  frame: WreathFrame;
  photo: LoadedPhoto | null;
  transform: PhotoTransform;
  adjustments: PhotoAdjustments;
  innerMatColor: string;
  caption: CaptionSettings;
  exportFormat: ExportFormat;
  exportResolution: ExportResolution;
  isExporting: boolean;
  isSaving: boolean;
  onPickPhoto: () => void;
  onRemovePhoto: () => void;
  onTransformChange: (next: PhotoTransform) => void;
  onResetTransform: () => void;
  onAdjustmentsChange: (next: PhotoAdjustments) => void;
  onInnerMatColorChange: (color: string) => void;
  onCaptionChange: (next: CaptionSettings) => void;
  onExportFormatChange: (format: ExportFormat) => void;
  onExportResolutionChange: (res: ExportResolution) => void;
  onDownload: () => void;
  onSaveToLibrary: () => void;
}

const CAPTION_COLORS = [
  { label: 'Pino', value: '#1C4532' },
  { label: 'Acebo', value: '#9C2A2B' },
  { label: 'Carbón', value: '#1B1E1C' },
  { label: 'Dorado', value: '#8B651A' },
];

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  frame,
  photo,
  transform,
  adjustments,
  innerMatColor,
  caption,
  exportFormat,
  exportResolution,
  isExporting,
  isSaving,
  onPickPhoto,
  onRemovePhoto,
  onTransformChange,
  onResetTransform,
  onAdjustmentsChange,
  onInnerMatColorChange,
  onCaptionChange,
  onExportFormatChange,
  onExportResolutionChange,
  onDownload,
  onSaveToLibrary,
}) => {
  const [showFineSliders, setShowFineSliders] = useState(false);

  const rotateBy = (deg: number) => {
    let next = transform.rotation + deg;
    if (next > 180) next -= 360;
    if (next < -180) next += 360;
    onTransformChange({ ...transform, rotation: next });
  };

  const applyPreset = (presetId: PhotoAdjustments['preset']) => {
    const found = FILTER_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    onAdjustmentsChange({ preset: presetId, ...found.values });
  };

  const resolutionLabel =
    exportResolution === 0
      ? `${frame.width} px (Original)`
      : `${exportResolution} px`;

  return (
    <aside className="bg-surface border border-hairline rounded-2xl flex flex-col divide-y divide-hairline lg:sticky lg:top-[84px] lg:max-h-[calc(100vh-116px)] lg:overflow-y-auto">
      {/* 1. Photo source */}
      <div className="p-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold tracking-tight text-ink">
            Tu foto
          </h2>
          {photo && (
            <button
              type="button"
              onClick={onRemovePhoto}
              aria-label="Quitar foto"
              className="text-xs font-medium text-muted hover:text-holly flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Quitar</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onPickPhoto}
          className="w-full h-11 px-4 rounded-lg bg-forest hover:bg-forest-hover text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
        >
          <ImagePlus className="w-4 h-4 shrink-0" />
          <span>{photo ? 'Cambiar foto' : 'Buscar foto'}</span>
        </button>

        {photo && (
          <div className="text-xs text-muted flex items-center gap-1.5 min-w-0">
            <span className="truncate font-medium text-ink">{photo.name}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums whitespace-nowrap shrink-0">
              {photo.width}×{photo.height}
            </span>
          </div>
        )}
      </div>

      {/* 2. Transform / framing */}
      <div className={`p-4 space-y-4 ${!photo ? 'opacity-55 pointer-events-none' : ''}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink">Encuadre</h3>
          <button
            type="button"
            onClick={onResetTransform}
            className="text-xs font-medium text-muted hover:text-ink transition-colors cursor-pointer"
          >
            Restablecer
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="zoom-slider" className="text-muted">
              Zoom
            </label>
            <span className="font-medium text-ink tabular-nums">
              {Math.round(transform.scale * 100)}%
            </span>
          </div>
          <input
            id="zoom-slider"
            type="range"
            min={0.4}
            max={3.2}
            step={0.01}
            value={transform.scale}
            onChange={(e) =>
              onTransformChange({ ...transform, scale: parseFloat(e.target.value) })
            }
            className="studio-slider"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="rotate-slider" className="text-muted">
              Rotación
            </label>
            <span className="font-medium text-ink tabular-nums">
              {transform.rotation}°
            </span>
          </div>
          <input
            id="rotate-slider"
            type="range"
            min={-180}
            max={180}
            step={1}
            value={transform.rotation}
            onChange={(e) =>
              onTransformChange({ ...transform, rotation: parseInt(e.target.value, 10) })
            }
            className="studio-slider"
          />
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => rotateBy(-90)}
            title="Girar 90° a la izquierda"
            className="h-9 rounded-lg border border-hairline bg-canvas hover:bg-subtle text-ink flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => rotateBy(90)}
            title="Girar 90° a la derecha"
            className="h-9 rounded-lg border border-hairline bg-canvas hover:bg-subtle text-ink flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onTransformChange({ ...transform, flipX: !transform.flipX })}
            aria-pressed={transform.flipX}
            title="Voltear horizontalmente"
            className={`h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
              transform.flipX
                ? 'border-forest bg-forest text-white'
                : 'border-hairline bg-canvas hover:bg-subtle text-ink'
            }`}
          >
            <FlipHorizontal2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onTransformChange({ ...transform, flipY: !transform.flipY })}
            aria-pressed={transform.flipY}
            title="Voltear verticalmente"
            className={`h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
              transform.flipY
                ? 'border-forest bg-forest text-white'
                : 'border-hairline bg-canvas hover:bg-subtle text-ink'
            }`}
          >
            <FlipVertical2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3. Tone & Mat */}
      <div className="p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink">Color y fondo</h3>
          {(adjustments.preset !== 'original' ||
            adjustments.brightness !== 100 ||
            adjustments.contrast !== 100 ||
            adjustments.saturation !== 100 ||
            adjustments.warmth !== 0 ||
            adjustments.grayscale !== 0) && (
            <button
              type="button"
              onClick={() => onAdjustmentsChange(DEFAULT_ADJUSTMENTS)}
              className="text-xs font-medium text-muted hover:text-ink transition-colors cursor-pointer"
            >
              Original
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTER_PRESETS.map((preset) => {
            const active = adjustments.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-forest text-white'
                    : 'bg-canvas text-ink hover:bg-subtle'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowFineSliders((prev) => !prev)}
          className="w-full flex items-center justify-between text-xs font-medium text-muted hover:text-ink py-0.5 cursor-pointer"
        >
          <span>Ajuste fino</span>
          {showFineSliders ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showFineSliders && (
          <div className="space-y-3 pt-1">
            {[
              { id: 'brightness', label: 'Brillo', min: 50, max: 150, val: adjustments.brightness },
              { id: 'contrast', label: 'Contraste', min: 50, max: 150, val: adjustments.contrast },
              { id: 'saturation', label: 'Saturación', min: 0, max: 200, val: adjustments.saturation },
              { id: 'warmth', label: 'Calidez', min: 0, max: 100, val: adjustments.warmth },
            ].map((s) => (
              <div key={s.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={`adj-${s.id}`} className="text-muted">
                    {s.label}
                  </label>
                  <span className="font-medium text-ink tabular-nums">{s.val}%</span>
                </div>
                <input
                  id={`adj-${s.id}`}
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={1}
                  value={s.val}
                  onChange={(e) =>
                    onAdjustmentsChange({
                      ...adjustments,
                      [s.id]: parseInt(e.target.value, 10),
                    })
                  }
                  className="studio-slider"
                />
              </div>
            ))}
          </div>
        )}

        <div className="pt-1 space-y-2">
          <span className="block text-xs text-muted">Fondo interior</span>
          <div className="flex items-center gap-2">
            {INNER_MAT_SWATCHES.map((sw) => {
              const active = innerMatColor.toLowerCase() === sw.value.toLowerCase();
              return (
                <button
                  key={sw.value}
                  type="button"
                  onClick={() => onInnerMatColorChange(sw.value)}
                  title={sw.label}
                  aria-label={`Fondo ${sw.label}`}
                  aria-pressed={active}
                  className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                    active
                      ? 'ring-2 ring-forest ring-offset-2 border-ink/30 scale-105'
                      : 'border-hairline hover:scale-105'
                  }`}
                  style={{ backgroundColor: sw.value }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Optional greeting caption */}
      <div className="p-4 space-y-3">
        <label className="flex items-center justify-between gap-2 cursor-pointer">
          <span className="text-sm font-semibold text-ink">Mensaje opcional</span>
          <input
            type="checkbox"
            checked={caption.enabled}
            onChange={(e) => onCaptionChange({ ...caption, enabled: e.target.checked })}
            className="w-4 h-4 accent-forest cursor-pointer"
          />
        </label>

        {caption.enabled && (
          <div className="space-y-3 pt-1">
            <input
              type="text"
              value={caption.text}
              maxLength={42}
              onChange={(e) => onCaptionChange({ ...caption, text: e.target.value })}
              placeholder="Ej. Feliz Navidad 2026"
              aria-label="Texto del mensaje"
              className="w-full h-9 px-3 text-sm bg-canvas border border-hairline rounded-lg text-ink focus:border-forest focus:bg-surface"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 bg-canvas p-0.5 rounded-lg border border-hairline">
                <button
                  type="button"
                  onClick={() => onCaptionChange({ ...caption, font: 'serif' })}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    caption.font === 'serif' ? 'bg-surface text-ink shadow-2xs' : 'text-muted hover:text-ink'
                  }`}
                >
                  Clásica
                </button>
                <button
                  type="button"
                  onClick={() => onCaptionChange({ ...caption, font: 'sans' })}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    caption.font === 'sans' ? 'bg-surface text-ink shadow-2xs' : 'text-muted hover:text-ink'
                  }`}
                >
                  Moderna
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                {CAPTION_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => onCaptionChange({ ...caption, color: c.value })}
                    aria-label={`Color ${c.label}`}
                    title={c.label}
                    className={`w-5 h-5 rounded-full border cursor-pointer ${
                      caption.color === c.value
                        ? 'ring-2 ring-forest ring-offset-1 border-transparent'
                        : 'border-hairline'
                    }`}
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 5. Export & Save */}
      <div className="p-4 space-y-3 bg-canvas/40">
        <h3 className="text-sm font-semibold text-ink">Guardar imagen</h3>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label htmlFor="export-format" className="block text-xs text-muted">
              Formato
            </label>
            <select
              id="export-format"
              value={exportFormat}
              onChange={(e) => onExportFormatChange(e.target.value as ExportFormat)}
              className="w-full h-9 px-2.5 text-xs font-medium bg-surface border border-hairline rounded-lg text-ink"
            >
              <option value="png">PNG</option>
              <option value="jpeg">JPG</option>
              <option value="webp">WebP</option>
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="export-size" className="block text-xs text-muted">
              Resolución
            </label>
            <select
              id="export-size"
              value={exportResolution}
              onChange={(e) =>
                onExportResolutionChange(parseInt(e.target.value, 10) as ExportResolution)
              }
              className="w-full h-9 px-2.5 text-xs font-medium bg-surface border border-hairline rounded-lg text-ink"
            >
              <option value={1080}>1080 px</option>
              <option value={1500}>1500 px</option>
              <option value={2048}>2048 px</option>
              <option value={0}>{frame.width} px (Original)</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={onDownload}
          disabled={!photo || isExporting}
          className="w-full h-11 px-4 rounded-lg bg-holly hover:bg-holly-hover disabled:bg-subtle disabled:text-muted disabled:cursor-not-allowed text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
        >
          {isExporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>{isExporting ? 'Generando...' : `Descargar ${exportFormat.toUpperCase()}`}</span>
        </button>

        <button
          type="button"
          onClick={onSaveToLibrary}
          disabled={!photo || isSaving}
          className="w-full h-10 px-4 rounded-lg border border-hairline bg-surface hover:bg-subtle disabled:opacity-50 disabled:cursor-not-allowed text-ink text-xs font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
        >
          {isSaving ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Bookmark className="w-3.5 h-3.5 text-forest" />
          )}
          <span>{isSaving ? 'Guardando...' : 'Guardar en galería'}</span>
        </button>

        <p className="text-[11px] text-muted text-center tabular-nums">
          Salida cuadrada · {resolutionLabel}
        </p>
      </div>
    </aside>
  );
};

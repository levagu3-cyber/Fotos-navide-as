import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  Frame,
  ImagePlus,
  Minus,
  Plus,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  CaptionSettings,
  LoadedPhoto,
  PhotoAdjustments,
  PhotoTransform,
  WreathFrame,
} from '../types';
import { buildCssFilter, computeCoverSize } from '../utils/canvasRenderer';

interface FrameStageProps {
  frame: WreathFrame;
  photo: LoadedPhoto | null;
  transform: PhotoTransform;
  adjustments: PhotoAdjustments;
  innerMatColor: string;
  caption: CaptionSettings;
  showGuide: boolean;
  onToggleGuide: () => void;
  onTransformChange: (next: PhotoTransform) => void;
  onResetTransform: () => void;
  onPickPhoto: () => void;
  onDropPhotoFile: (file: File) => void;
}

export const FrameStage: React.FC<FrameStageProps> = ({
  frame,
  photo,
  transform,
  adjustments,
  innerMatColor,
  caption,
  showGuide,
  onToggleGuide,
  onTransformChange,
  onResetTransform,
  onPickPhoto,
  onDropPhotoFile,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [isDragOverFile, setIsDragOverFile] = useState(false);
  const dragOriginRef = useRef<{
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
    rectSize: number;
  } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!photo) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingPhoto(true);
    dragOriginRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: transform.x,
      startY: transform.y,
      rectSize: rect.width,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOriginRef.current) return;
    const { pointerX, pointerY, startX, startY, rectSize } = dragOriginRef.current;
    const dx = (e.clientX - pointerX) / rectSize;
    const dy = (e.clientY - pointerY) / rectSize;
    const clamp = (val: number) => Math.max(-0.6, Math.min(0.6, val));
    onTransformChange({
      ...transform,
      x: clamp(startX + dx),
      y: clamp(startY + dy),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragOriginRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer already released
      }
      dragOriginRef.current = null;
      setIsDraggingPhoto(false);
    }
  };

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      if (!photo) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      const nextScale = Math.max(0.4, Math.min(3.2, +(transform.scale + delta).toFixed(3)));
      onTransformChange({ ...transform, scale: nextScale });
    },
    [photo, transform, onTransformChange],
  );

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isDragOverFile) setIsDragOverFile(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragOverFile(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOverFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onDropPhotoFile(file);
    }
  };

  const cover = photo ? computeCoverSize(photo.width, photo.height, frame) : null;
  const filterCss = buildCssFilter(adjustments);

  const nudgeZoom = (step: number) => {
    const next = Math.max(0.4, Math.min(3.2, +(transform.scale + step).toFixed(2)));
    onTransformChange({ ...transform, scale: next });
  };

  return (
    <section className="flex flex-col items-center gap-4">
      <div className="w-full max-w-[600px] mx-auto">
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative aspect-square w-full bg-surface rounded-2xl border shadow-[0_12px_36px_-18px_rgba(27,30,28,0.18)] overflow-hidden select-none touch-none transition-colors ${
            isDragOverFile
              ? 'border-forest ring-2 ring-forest/25'
              : 'border-hairline'
          } ${photo ? (isDraggingPhoto ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'}`}
        >
          {/* Inner opening background color */}
          <div
            className="absolute inset-0 transition-colors duration-200"
            style={{ backgroundColor: innerMatColor }}
          />

          {/* User photo layer */}
          {photo && cover && (
            <img
              src={photo.src}
              alt={photo.name}
              draggable={false}
              className="absolute pointer-events-none max-w-none max-h-none will-change-transform"
              style={{
                width: `${cover.normW * 100}%`,
                height: `${cover.normH * 100}%`,
                left: `${(frame.opening.cx + transform.x) * 100}%`,
                top: `${(frame.opening.cy + transform.y) * 100}%`,
                transform: `translate(-50%, -50%) rotate(${transform.rotation}deg) scale(${
                  transform.scale * (transform.flipX ? -1 : 1)
                }, ${transform.scale * (transform.flipY ? -1 : 1)})`,
                filter: filterCss,
              }}
            />
          )}

          {/* Wreath frame overlay */}
          <img
            src={frame.src}
            alt={frame.name}
            draggable={false}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          />

          {/* Empty state directly inside the wreath opening */}
          {!photo && (
            <div
              className="absolute flex flex-col items-center justify-center text-center px-3"
              style={{
                left: `${frame.opening.cx * 100}%`,
                top: `${frame.opening.cy * 100}%`,
                width: `${Math.max(36, frame.opening.rw * 82)}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <button
                type="button"
                onClick={onPickPhoto}
                className="group flex flex-col items-center gap-2.5 p-4 rounded-2xl focus-visible:outline-2 focus-visible:outline-forest cursor-pointer"
              >
                <span className="w-12 h-12 rounded-full bg-canvas border border-hairline flex items-center justify-center text-forest group-hover:bg-forest group-hover:text-white transition-colors">
                  <ImagePlus className="w-5 h-5" />
                </span>
                <span className="text-sm font-semibold text-ink">
                  Buscar foto
                </span>
                <span className="text-xs text-muted leading-snug max-w-[170px]">
                  Haz clic o arrastra una imagen dentro del marco
                </span>
              </button>
            </div>
          )}

          {/* Optional elliptical opening guide when adjusting */}
          {showGuide && (
            <div
              className="absolute border border-dashed border-forest/65 rounded-full pointer-events-none"
              style={{
                left: `${frame.opening.cx * 100}%`,
                top: `${frame.opening.cy * 100}%`,
                width: `${frame.opening.rw * 100}%`,
                height: `${frame.opening.rh * 100}%`,
                transform: 'translate(-50%, -50%)',
              }}
            />
          )}

          {/* Optional greeting caption along bottom edge */}
          {caption.enabled && caption.text.trim() && (
            <div
              className="absolute left-1/2 -translate-x-1/2 pointer-events-none flex items-center justify-center max-w-[88%]"
              style={{ top: '94.2%', transform: 'translate(-50%, -50%)' }}
            >
              <span
                className={`px-4 py-1 rounded-full bg-white/90 shadow-xs text-center truncate leading-tight ${
                  caption.font === 'serif' ? 'font-display font-semibold' : 'font-sans font-semibold'
                }`}
                style={{
                  color: caption.color,
                  fontSize: 'clamp(0.8rem, 2.2vw, 1.35rem)',
                }}
              >
                {caption.text.trim()}
              </span>
            </div>
          )}

          {/* Drag-over file feedback */}
          {isDragOverFile && (
            <div className="absolute inset-0 bg-forest/10 backdrop-blur-[1px] flex items-center justify-center pointer-events-none">
              <div className="bg-surface border border-forest rounded-xl px-5 py-3 shadow-sm flex items-center gap-2.5 text-sm font-medium text-forest">
                <Upload className="w-4 h-4" />
                <span>Suelta tu foto aquí</span>
              </div>
            </div>
          )}
        </div>

        {/* Clean studio toolbar below the frame */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5 text-xs text-muted min-w-0">
            <span className="font-medium text-ink truncate">{frame.name}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums whitespace-nowrap shrink-0">
              {frame.width}×{frame.height} px
            </span>
          </div>

          <div className="flex items-center gap-1">
            {photo && (
              <>
                <button
                  type="button"
                  onClick={() => nudgeZoom(-0.1)}
                  aria-label="Alejar foto"
                  className="w-8 h-8 rounded-lg border border-hairline bg-surface text-ink hover:bg-subtle flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-12 text-center text-xs font-medium text-ink tabular-nums">
                  {Math.round(transform.scale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => nudgeZoom(0.1)}
                  aria-label="Acercar foto"
                  className="w-8 h-8 rounded-lg border border-hairline bg-surface text-ink hover:bg-subtle flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onResetTransform}
                  title="Centrar y ajustar"
                  aria-label="Centrar foto"
                  className="h-8 px-2.5 ml-1 rounded-lg border border-hairline bg-surface text-xs font-medium text-ink hover:bg-subtle flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Centrar</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onToggleGuide}
              aria-pressed={showGuide}
              title="Mostrar guía de apertura"
              className={`h-8 px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showGuide
                  ? 'border-forest bg-forest text-white'
                  : 'border-hairline bg-surface text-ink hover:bg-subtle'
              }`}
            >
              {showGuide ? <Crosshair className="w-3.5 h-3.5" /> : <Frame className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Guía</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

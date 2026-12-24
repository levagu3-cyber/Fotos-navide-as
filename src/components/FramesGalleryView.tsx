import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, ImagePlus, Trash2 } from 'lucide-react';
import { FRAME_CATEGORIES } from '../data/frames';
import { FrameCategory, WreathFrame } from '../types';

interface FramesGalleryViewProps {
  frames: WreathFrame[];
  selectedFrameId: string;
  onUseFrame: (frameId: string) => void;
  onUploadCustomFrame: (file: File) => void;
  onDeleteCustomFrame: (frameId: string) => void;
}

export const FramesGalleryView: React.FC<FramesGalleryViewProps> = ({
  frames,
  selectedFrameId,
  onUseFrame,
  onUploadCustomFrame,
  onDeleteCustomFrame,
}) => {
  const [category, setCategory] = useState<FrameCategory>('todos');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const visibleFrames = useMemo(() => {
    if (category === 'todos') return frames;
    return frames.filter((f) => f.category === category);
  }, [frames, category]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-hairline pb-6">
        <div className="space-y-1.5 max-w-xl">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
            Colección de marcos navideños
          </h1>
          <p className="text-sm sm:text-base text-muted">
            Selecciona cualquiera de tus marcos para abrirlo en el editor y ajustar tu foto dentro de la corona.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadCustomFrame(file);
              e.target.value = '';
            }}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-10 px-4 rounded-lg bg-surface border border-hairline hover:bg-subtle text-sm font-medium text-ink flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <ImagePlus className="w-4 h-4 text-forest" />
            <span>Agregar marco PNG</span>
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-1 p-1 bg-subtle rounded-lg overflow-x-auto">
          {FRAME_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-surface text-ink shadow-2xs'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
        <span className="text-xs text-muted tabular-nums">
          {visibleFrames.length} marcos disponibles
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleFrames.map((frame) => {
          const isCurrent = frame.id === selectedFrameId;
          return (
            <article
              key={frame.id}
              className={`group bg-surface rounded-2xl border overflow-hidden flex flex-col transition-all ${
                isCurrent ? 'border-forest' : 'border-hairline hover:border-ink/30'
              }`}
            >
              <div className="relative aspect-square w-full bg-surface p-4 flex items-center justify-center overflow-hidden">
                <button
                  type="button"
                  onClick={() => onUseFrame(frame.id)}
                  aria-label={`Usar ${frame.name}`}
                  className="w-full h-full flex items-center justify-center cursor-pointer"
                >
                  <img
                    src={frame.src}
                    alt={frame.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>
                {frame.isCustom && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCustomFrame(frame.id);
                    }}
                    aria-label={`Eliminar ${frame.name}`}
                    className="w-8 h-8 rounded-lg bg-surface border border-hairline text-muted hover:text-holly flex items-center justify-center absolute top-3 right-3 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="px-5 py-4 border-t border-hairline flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-ink truncate">
                    {frame.name}
                  </h2>
                  <p className="text-xs text-muted truncate mt-0.5">
                    {frame.subtitle} ·{' '}
                    <span className="tabular-nums">
                      {frame.width}×{frame.height} px
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onUseFrame(frame.id)}
                  className={`h-9 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-forest text-white'
                      : 'bg-canvas text-ink hover:bg-forest hover:text-white'
                  }`}
                >
                  <span>{isCurrent ? 'En uso' : 'Usar'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

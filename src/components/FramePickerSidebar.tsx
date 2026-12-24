import React, { useMemo, useRef, useState } from 'react';
import { ImagePlus, Search, Trash2, X } from 'lucide-react';
import { FRAME_CATEGORIES } from '../data/frames';
import { FrameCategory, WreathFrame } from '../types';

interface FramePickerSidebarProps {
  frames: WreathFrame[];
  selectedFrameId: string;
  onSelectFrame: (frameId: string) => void;
  onUploadCustomFrame: (file: File) => void;
  onDeleteCustomFrame: (frameId: string) => void;
}

export const FramePickerSidebar: React.FC<FramePickerSidebarProps> = ({
  frames,
  selectedFrameId,
  onSelectFrame,
  onUploadCustomFrame,
  onDeleteCustomFrame,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FrameCategory>('todos');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredFrames = useMemo(() => {
    const q = query.trim().toLowerCase();
    return frames.filter((frame) => {
      const matchesCat = category === 'todos' || frame.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        frame.name.toLowerCase().includes(q) || frame.subtitle.toLowerCase().includes(q)
      );
    });
  }, [frames, query, category]);

  const handleCustomFrameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadCustomFrame(file);
    }
    e.target.value = '';
  };

  return (
    <aside className="bg-surface border border-hairline rounded-2xl flex flex-col lg:h-[calc(100vh-116px)] lg:sticky lg:top-[84px] overflow-hidden">
      <div className="p-4 border-b border-hairline space-y-3 shrink-0">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold tracking-tight text-ink">
            Marcos
          </h2>
          <span className="text-xs text-muted tabular-nums">
            {filteredFrames.length} de {frames.length}
          </span>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar marco..."
            aria-label="Buscar marco navideño"
            className="w-full h-9 pl-9 pr-8 text-sm bg-canvas border border-hairline rounded-lg text-ink placeholder:text-muted focus:border-forest focus:bg-surface transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpiar búsqueda"
              className="w-6 h-6 flex items-center justify-center rounded-md text-muted hover:text-ink absolute right-1.5 top-1/2 -translate-y-1/2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-0.5 -mx-1 px-1">
          {FRAME_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-forest text-white'
                    : 'text-muted hover:text-ink hover:bg-subtle'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop grid / Mobile horizontal strip */}
      <div className="p-3 overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto flex-1">
        {filteredFrames.length === 0 ? (
          <div className="py-10 px-4 text-center">
            <p className="text-sm text-muted">No se encontraron marcos para "{query}".</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('todos');
              }}
              className="mt-2 text-xs font-medium text-forest hover:underline cursor-pointer"
            >
              Mostrar todos
            </button>
          </div>
        ) : (
          <div className="flex lg:grid lg:grid-cols-2 gap-2.5 min-w-max lg:min-w-0">
            {filteredFrames.map((frame) => {
              const selected = frame.id === selectedFrameId;
              return (
                <div key={frame.id} className="relative group w-28 lg:w-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectFrame(frame.id)}
                    aria-pressed={selected}
                    title={frame.name}
                    className={`w-full text-left rounded-xl p-2 transition-all cursor-pointer border ${
                      selected
                        ? 'border-forest bg-canvas ring-1 ring-forest/20'
                        : 'border-hairline bg-surface hover:border-ink/30'
                    }`}
                  >
                    <div className="aspect-square w-full bg-surface rounded-lg overflow-hidden flex items-center justify-center">
                      <img
                        src={frame.src}
                        alt={frame.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </div>
                    <p
                      className={`mt-1.5 text-xs leading-snug truncate ${
                        selected ? 'font-semibold text-forest' : 'font-medium text-ink'
                      }`}
                    >
                      {frame.name}
                    </p>
                  </button>
                  {frame.isCustom && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteCustomFrame(frame.id);
                      }}
                      aria-label={`Eliminar ${frame.name}`}
                      className="w-7 h-7 rounded-lg bg-surface/95 border border-hairline text-muted hover:text-holly hover:border-holly/40 flex items-center justify-center absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-hairline shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/webp"
          onChange={handleCustomFrameChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full h-10 px-3 text-xs font-medium text-ink bg-canvas hover:bg-subtle border border-hairline rounded-lg flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
        >
          <ImagePlus className="w-4 h-4 text-forest shrink-0" />
          <span>Subir otro marco PNG</span>
        </button>
      </div>
    </aside>
  );
};

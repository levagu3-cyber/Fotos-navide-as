import React, { useEffect, useState } from 'react';
import { Download, ImagePlus, Trash2, X } from 'lucide-react';
import { SavedCreation } from '../types';
import { triggerDownload } from '../utils/canvasRenderer';

interface SavedGalleryViewProps {
  items: SavedCreation[];
  onDelete: (id: string) => void;
  onStartNew: () => void;
}

function formatDate(ts: number): string {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

export const SavedGalleryView: React.FC<SavedGalleryViewProps> = ({
  items,
  onDelete,
  onStartNew,
}) => {
  const [previewItem, setPreviewItem] = useState<SavedCreation | null>(null);

  useEffect(() => {
    if (!previewItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewItem]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
            Fotos guardadas
          </h1>
          <p className="text-sm sm:text-base text-muted">
            Tus creaciones guardadas en este navegador listas para volver a descargar cuando quieras.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNew}
          className="h-10 px-4 rounded-lg bg-forest hover:bg-forest-hover text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ImagePlus className="w-4 h-4" />
          <span>Crear nueva</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="bg-surface border border-hairline rounded-2xl py-20 px-6 text-center space-y-4">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Aún no has guardado ninguna foto
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            Abre el editor, busca una foto de tu dispositivo, encuádrala en tu marco navideño favorito y presiona «Guardar en galería».
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartNew}
              className="h-11 px-5 rounded-lg bg-forest hover:bg-forest-hover text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ImagePlus className="w-4 h-4" />
              <span>Ir al editor</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <article
              key={item.id}
              className="group bg-surface rounded-2xl border border-hairline overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => setPreviewItem(item)}
                className="aspect-square w-full bg-surface p-3 overflow-hidden cursor-zoom-in"
              >
                <img
                  src={item.dataUrl}
                  alt={item.title}
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </button>

              <div className="px-4 py-3.5 border-t border-hairline flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-ink truncate">
                    {item.title}
                  </h2>
                  <p className="text-xs text-muted truncate mt-0.5 tabular-nums">
                    {item.frameName} · {formatDate(item.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(
                        item.dataUrl,
                        `${item.title.replace(/\s+/g, '-').toLowerCase()}.png`,
                      )
                    }
                    aria-label={`Descargar ${item.title}`}
                    title="Descargar"
                    className="w-8 h-8 rounded-lg border border-hairline bg-canvas hover:bg-forest hover:text-white hover:border-forest text-ink flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Eliminar ${item.title}`}
                    title="Eliminar"
                    className="w-8 h-8 rounded-lg border border-hairline bg-canvas hover:bg-holly hover:text-white hover:border-holly text-muted flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Fullscreen lightbox preview */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-ink/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          onClick={() => setPreviewItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.title}
        >
          <div
            className="bg-surface rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-hairline"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-hairline flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-ink truncate">
                  {previewItem.title}
                </h3>
                <p className="text-xs text-muted tabular-nums">
                  {previewItem.frameName} · {previewItem.width}×{previewItem.height} px
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Cerrar vista previa"
                className="w-9 h-9 rounded-lg hover:bg-subtle text-ink flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 bg-canvas flex items-center justify-center">
              <img
                src={previewItem.dataUrl}
                alt={previewItem.title}
                className="max-h-[65vh] w-auto object-contain rounded-lg bg-surface shadow-sm"
              />
            </div>

            <div className="px-5 py-3.5 border-t border-hairline flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  onDelete(previewItem.id);
                  setPreviewItem(null);
                }}
                className="h-9 px-3.5 rounded-lg border border-hairline text-xs font-medium text-muted hover:text-holly hover:border-holly/40 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  triggerDownload(
                    previewItem.dataUrl,
                    `${previewItem.title.replace(/\s+/g, '-').toLowerCase()}.png`,
                  )
                }
                className="h-9 px-4 rounded-lg bg-holly hover:bg-holly-hover text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

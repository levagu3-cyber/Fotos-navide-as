import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled || dismissed) {
    return null;
  }

  return (
    <>
      <div className="bg-surface border-b border-hairline">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted min-w-0">
            <Smartphone className="w-3.5 h-3.5 text-forest shrink-0" />
            <span className="truncate">
              Instala <strong className="font-semibold text-ink">Estudio Navideño</strong> en tu teléfono para usarla como app y sin conexión.
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isInstallable ? (
              <button
                type="button"
                onClick={() => void install()}
                className="h-8 px-3 rounded-lg bg-forest hover:bg-forest-hover text-white text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Instalar app</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowGuide(true)}
                className="h-8 px-3 rounded-lg border border-hairline bg-canvas hover:bg-subtle text-ink text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-forest" />
                <span>Cómo instalar</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Ocultar aviso de instalación"
              className="w-7 h-7 rounded-md text-muted hover:text-ink hover:bg-subtle flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Cómo instalar la aplicación"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-surface border border-hairline p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-display text-xl font-semibold text-ink">
                {isIOS ? 'Instalar en iPhone / iPad' : 'Instalar en Android'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar instrucciones"
                className="w-8 h-8 rounded-lg hover:bg-subtle text-muted hover:text-ink flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-sm text-muted space-y-2 list-decimal pl-5 leading-relaxed">
                <li>
                  Abre esta página en <strong className="text-ink">Safari</strong>.
                </li>
                <li>
                  Toca el botón <strong className="text-ink">Compartir</strong> en la barra inferior.
                </li>
                <li>
                  Elige <strong className="text-ink">Agregar a pantalla de inicio</strong>.
                </li>
              </ol>
            ) : (
              <div className="space-y-3 text-sm text-muted leading-relaxed">
                <ol className="space-y-2 list-decimal pl-5">
                  <li>
                    Abre el enlace compartido de esta app en <strong className="text-ink">Chrome</strong> en tu teléfono Android.
                  </li>
                  <li>
                    Toca el menú <strong className="text-ink">⋮</strong> y selecciona <strong className="text-ink">Instalar app</strong> o <strong className="text-ink">Añadir a pantalla de inicio</strong>.
                  </li>
                </ol>
                <p className="text-xs border-t border-hairline pt-3">
                  Para generar un archivo <strong className="text-ink">.apk</strong> descargable, pega la URL pública de esta app en <strong className="text-ink">PWABuilder.com</strong> y selecciona Android Package.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full h-10 rounded-lg bg-forest hover:bg-forest-hover text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};

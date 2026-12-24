import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, ImagePlus } from 'lucide-react';
import { BUILTIN_FRAMES } from './data/frames';
import { FramePickerSidebar } from './components/FramePickerSidebar';
import { FrameStage } from './components/FrameStage';
import { FramesGalleryView } from './components/FramesGalleryView';
import { InspectorPanel } from './components/InspectorPanel';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SavedGalleryView } from './components/SavedGalleryView';
import {
  AppView,
  CaptionSettings,
  DEFAULT_ADJUSTMENTS,
  DEFAULT_CAPTION,
  DEFAULT_TRANSFORM,
  ExportFormat,
  ExportResolution,
  LoadedPhoto,
  PhotoAdjustments,
  PhotoTransform,
  SavedCreation,
  WreathFrame,
} from './types';
import {
  detectFrameOpening,
  exportCompositionDataUrl,
  triggerDownload,
} from './utils/canvasRenderer';
import {
  deleteCustomFrame,
  deleteSavedCreation,
  getAllCustomFrames,
  getAllSavedCreations,
  putCustomFrame,
  putSavedCreation,
} from './utils/storage';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    reader.readAsDataURL(file);
  });
}

function measureImage(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () =>
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error('Imagen no válida.'));
    img.src = src;
  });
}

export default function App() {
  const [view, setView] = useState<AppView>('editor');
  const [customFrames, setCustomFrames] = useState<WreathFrame[]>([]);
  const [savedItems, setSavedItems] = useState<SavedCreation[]>([]);

  const [selectedFrameId, setSelectedFrameId] = useState<string>(BUILTIN_FRAMES[0].id);
  const [photo, setPhoto] = useState<LoadedPhoto | null>(null);
  const [transform, setTransform] = useState<PhotoTransform>(DEFAULT_TRANSFORM);
  const [adjustments, setAdjustments] = useState<PhotoAdjustments>(DEFAULT_ADJUSTMENTS);
  const [innerMatColor, setInnerMatColor] = useState<string>('#FFFFFF');
  const [caption, setCaption] = useState<CaptionSettings>(DEFAULT_CAPTION);
  const [showGuide, setShowGuide] = useState<boolean>(false);

  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [exportResolution, setExportResolution] = useState<ExportResolution>(2048);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const [storedSaved, storedFrames] = await Promise.all([
        getAllSavedCreations(),
        getAllCustomFrames(),
      ]);
      if (!active) return;
      setSavedItems(storedSaved);
      setCustomFrames(storedFrames);
    })();
    return () => {
      active = false;
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const allFrames = useMemo(
    () => [...BUILTIN_FRAMES, ...customFrames],
    [customFrames],
  );

  const selectedFrame = useMemo(
    () => allFrames.find((f) => f.id === selectedFrameId) ?? BUILTIN_FRAMES[0],
    [allFrames, selectedFrameId],
  );

  const loadPhotoFile = useCallback(
    async (file: File) => {
      try {
        const src = await readFileAsDataUrl(file);
        const { width, height } = await measureImage(src);
        const cleanName = file.name.replace(/\.[^.]+$/, '') || 'Foto';
        setPhoto({ name: cleanName, src, width, height });
        setTransform(DEFAULT_TRANSFORM);
        setView('editor');
        showToast('Foto cargada. Arrastra o haz zoom para encuadrar.');
      } catch {
        showToast('No se pudo abrir esa imagen. Prueba con JPG, PNG o WebP.');
      }
    },
    [showToast],
  );

  const handlePickPhoto = useCallback(() => {
    photoInputRef.current?.click();
  }, []);

  const handlePhotoInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void loadPhotoFile(file);
    }
    e.target.value = '';
  };

  const handleSelectFrame = useCallback((frameId: string) => {
    setSelectedFrameId(frameId);
    setTransform(DEFAULT_TRANSFORM);
  }, []);

  const handleUploadCustomFrame = useCallback(
    async (file: File) => {
      try {
        const src = await readFileAsDataUrl(file);
        const detected = await detectFrameOpening(src);
        const name = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Marco propio';
        const newFrame: WreathFrame = {
          id: `custom-${Date.now()}`,
          name,
          subtitle: 'Marco personalizado',
          category: 'clasicos',
          src,
          width: detected.width,
          height: detected.height,
          opening: detected.opening,
          isCustom: true,
        };
        await putCustomFrame(newFrame);
        setCustomFrames((prev) => [...prev, newFrame]);
        setSelectedFrameId(newFrame.id);
        setTransform(DEFAULT_TRANSFORM);
        setView('editor');
        showToast('Marco agregado a tu colección.');
      } catch {
        showToast('No se pudo agregar el marco PNG.');
      }
    },
    [showToast],
  );

  const handleDeleteCustomFrame = useCallback(
    async (frameId: string) => {
      await deleteCustomFrame(frameId);
      setCustomFrames((prev) => prev.filter((f) => f.id !== frameId));
      if (selectedFrameId === frameId) {
        setSelectedFrameId(BUILTIN_FRAMES[0].id);
      }
      showToast('Marco eliminado.');
    },
    [selectedFrameId, showToast],
  );

  // Keyboard nudging in the editor
  useEffect(() => {
    if (view !== 'editor' || !photo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      const step = e.shiftKey ? 0.025 : 0.008;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setTransform((t) => ({ ...t, x: Math.max(-0.6, t.x - step) }));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setTransform((t) => ({ ...t, x: Math.min(0.6, t.x + step) }));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setTransform((t) => ({ ...t, y: Math.max(-0.6, t.y - step) }));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setTransform((t) => ({ ...t, y: Math.min(0.6, t.y + step) }));
      } else if (e.key === '+' || e.key === '=') {
        setTransform((t) => ({ ...t, scale: Math.min(3.2, +(t.scale + 0.08).toFixed(2)) }));
      } else if (e.key === '-') {
        setTransform((t) => ({ ...t, scale: Math.max(0.4, +(t.scale - 0.08).toFixed(2)) }));
      } else if (e.key.toLowerCase() === 'r') {
        setTransform(DEFAULT_TRANSFORM);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, photo]);

  const getExportSize = () =>
    exportResolution === 0 ? selectedFrame.width : exportResolution;

  const handleDownload = async () => {
    if (!photo) {
      handlePickPhoto();
      return;
    }
    setIsExporting(true);
    try {
      const size = getExportSize();
      const dataUrl = await exportCompositionDataUrl(
        {
          frame: selectedFrame,
          photo,
          transform,
          adjustments,
          innerMatColor,
          caption,
          size,
        },
        exportFormat,
      );
      const ext = exportFormat === 'jpeg' ? 'jpg' : exportFormat;
      const safeName = `${photo.name}-${selectedFrame.id}`
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-');
      triggerDownload(dataUrl, `${safeName}.${ext}`);
      showToast(`Imagen descargada en ${size}×${size} px.`);
    } catch {
      showToast('Hubo un problema al generar la descarga.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleSaveToLibrary = async () => {
    if (!photo) return;
    setIsSaving(true);
    try {
      const size = 1200;
      const dataUrl = await exportCompositionDataUrl(
        {
          frame: selectedFrame,
          photo,
          transform,
          adjustments,
          innerMatColor,
          caption,
          size,
        },
        'png',
      );
      const item: SavedCreation = {
        id: `save-${Date.now()}`,
        title: photo.name,
        frameId: selectedFrame.id,
        frameName: selectedFrame.name,
        dataUrl,
        width: size,
        height: size,
        createdAt: Date.now(),
      };
      await putSavedCreation(item);
      setSavedItems((prev) => [item, ...prev]);
      showToast('Guardada en tu galería local.');
    } catch {
      showToast('No se pudo guardar en la galería.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSaved = async (id: string) => {
    await deleteSavedCreation(id);
    setSavedItems((prev) => prev.filter((item) => item.id !== id));
    showToast('Foto eliminada de la galería.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      {/* Hidden global photo file input */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoInputChange}
        className="hidden"
      />

      {/* Clean 3-zone top bar */}
      <header className="sticky top-0 z-30 h-16 bg-surface/95 backdrop-blur-xs border-b border-hairline">
        <div className="h-full max-w-[1440px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => setView('editor')}
            className="font-display text-lg sm:text-xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer"
          >
            Estudio Navideño
          </button>

          <nav
            aria-label="Navegación principal"
            className="flex items-center gap-4 sm:gap-7 text-sm font-medium"
          >
            {[
              { id: 'editor' as AppView, label: 'Editor' },
              { id: 'marcos' as AppView, label: 'Marcos' },
              { id: 'guardados' as AppView, label: 'Guardados' },
            ].map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-forest text-ink'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                  {item.id === 'guardados' && savedItems.length > 0 && (
                    <span className="ml-1.5 text-xs text-muted tabular-nums">
                      {savedItems.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handlePickPhoto}
            className="h-9 px-3.5 sm:px-4 rounded-lg bg-forest hover:bg-forest-hover text-white text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImagePlus className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{photo ? 'Cambiar foto' : 'Buscar foto'}</span>
            <span className="sm:hidden">Foto</span>
          </button>
        </div>
      </header>

      <PWAInstallButton />

      {/* Main content */}
      <main className="flex-1">
        {view === 'editor' && (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 lg:py-6">
            <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_300px] xl:grid-cols-[280px_minmax(0,1fr)_320px] gap-5 items-start">
              {/* Left: Frame picker */}
              <div className="order-2 lg:order-1">
                <FramePickerSidebar
                  frames={allFrames}
                  selectedFrameId={selectedFrame.id}
                  onSelectFrame={handleSelectFrame}
                  onUploadCustomFrame={(f) => void handleUploadCustomFrame(f)}
                  onDeleteCustomFrame={(id) => void handleDeleteCustomFrame(id)}
                />
              </div>

              {/* Center: Interactive canvas */}
              <div className="order-1 lg:order-2 flex flex-col justify-center lg:pt-2">
                <FrameStage
                  frame={selectedFrame}
                  photo={photo}
                  transform={transform}
                  adjustments={adjustments}
                  innerMatColor={innerMatColor}
                  caption={caption}
                  showGuide={showGuide}
                  onToggleGuide={() => setShowGuide((g) => !g)}
                  onTransformChange={setTransform}
                  onResetTransform={() => setTransform(DEFAULT_TRANSFORM)}
                  onPickPhoto={handlePickPhoto}
                  onDropPhotoFile={(f) => void loadPhotoFile(f)}
                />
              </div>

              {/* Right: Inspector & Export */}
              <div className="order-3">
                <InspectorPanel
                  frame={selectedFrame}
                  photo={photo}
                  transform={transform}
                  adjustments={adjustments}
                  innerMatColor={innerMatColor}
                  caption={caption}
                  exportFormat={exportFormat}
                  exportResolution={exportResolution}
                  isExporting={isExporting}
                  isSaving={isSaving}
                  onPickPhoto={handlePickPhoto}
                  onRemovePhoto={() => {
                    setPhoto(null);
                    setTransform(DEFAULT_TRANSFORM);
                  }}
                  onTransformChange={setTransform}
                  onResetTransform={() => setTransform(DEFAULT_TRANSFORM)}
                  onAdjustmentsChange={setAdjustments}
                  onInnerMatColorChange={setInnerMatColor}
                  onCaptionChange={setCaption}
                  onExportFormatChange={setExportFormat}
                  onExportResolutionChange={setExportResolution}
                  onDownload={() => void handleDownload()}
                  onSaveToLibrary={() => void handleSaveToLibrary()}
                />
              </div>
            </div>
          </div>
        )}

        {view === 'marcos' && (
          <FramesGalleryView
            frames={allFrames}
            selectedFrameId={selectedFrame.id}
            onUseFrame={(frameId) => {
              handleSelectFrame(frameId);
              setView('editor');
            }}
            onUploadCustomFrame={(f) => void handleUploadCustomFrame(f)}
            onDeleteCustomFrame={(id) => void handleDeleteCustomFrame(id)}
          />
        )}

        {view === 'guardados' && (
          <SavedGalleryView
            items={savedItems}
            onDelete={(id) => void handleDeleteSaved(id)}
            onStartNew={() => setView('editor')}
          />
        )}
      </main>

      {/* Quiet toast confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-ink text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 whitespace-nowrap max-w-[calc(100vw-2rem)] truncate"
        >
          <Check className="w-4 h-4 text-emerald-300 shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}

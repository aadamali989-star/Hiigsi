import { useRef, useState } from 'react';
import {
  Check,
  Download,
  Move,
  RotateCcw,
  Upload,
  X,
  ZoomIn,
} from 'lucide-react';
import { CropShape, ImageCropConfig } from '../types/workout';
import { DEFAULT_DEVELOPER_IMAGE, DEFAULT_SETTINGS } from '../hooks/useWorkoutStore';

interface ImageCropperModalProps {
  imageSrc: string;
  initialCrop: ImageCropConfig;
  onClose: () => void;
  onSave: (nextSrc: string, nextCrop: ImageCropConfig) => void;
}

export function getCroppedAvatarClasses(shape: CropShape): string {
  if (shape === 'circle') return 'rounded-full';
  if (shape === 'square') return 'rounded-lg';
  return 'rounded-2xl';
}

export function CroppedPortrait({
  src,
  alt,
  crop,
  sizeOverride,
}: {
  src: string;
  alt: string;
  crop: ImageCropConfig;
  sizeOverride?: number;
}) {
  const px = sizeOverride ?? crop.sizePx;
  return (
    <div
      style={{ width: `${px}px`, height: `${px}px` }}
      className={`relative overflow-hidden bg-slate-200 dark:bg-slate-800 border-2 border-[#1D6BFF]/40 shadow-md shrink-0 ${getCroppedAvatarClasses(
        crop.shape
      )}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        draggable={false}
        className="w-full h-full object-cover select-none"
        style={{
          objectPosition: `${crop.offsetX}% ${crop.offsetY}%`,
          transform: `scale(${crop.zoom})`,
          transformOrigin: `${crop.offsetX}% ${crop.offsetY}%`,
        }}
      />
    </div>
  );
}

export function ImageCropperModal({
  imageSrc,
  initialCrop,
  onClose,
  onSave,
}: ImageCropperModalProps) {
  const [src, setSrc] = useState(imageSrc);
  const [crop, setCrop] = useState<ImageCropConfig>(initialCrop);
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    ox: number;
    oy: number;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      ox: crop.offsetX,
      oy: crop.offsetY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const dy = e.clientY - dragStartRef.current.clientY;
    const sensitivity = 0.35 / Math.max(1, crop.zoom * 0.65);
    setCrop((prev) => ({
      ...prev,
      offsetX: Math.max(0, Math.min(100, Math.round(dragStartRef.current!.ox - dx * sensitivity))),
      offsetY: Math.max(0, Math.min(100, Math.round(dragStartRef.current!.oy - dy * sensitivity))),
    }));
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSrc(reader.result);
        setCrop((prev) => ({ ...prev, zoom: 1.2, offsetX: 50, offsetY: 35 }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadCropped = () => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const outSize = 512;
      const canvas = document.createElement('canvas');
      canvas.width = outSize;
      canvas.height = outSize;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const baseScale = Math.max(outSize / iw, outSize / ih);
      const scale = baseScale * crop.zoom;
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (outSize - dw) * (crop.offsetX / 100);
      const dy = (outSize - dh) * (crop.offsetY / 100);

      if (crop.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(outSize / 2, outSize / 2, outSize / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
      }
      ctx.drawImage(img, dx, dy, dw, dh);

      const link = document.createElement('a');
      link.download = 'hiigsi-developer-avatar.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = src;
  };

  return (
    <div
      className="fixed inset-0 z-60 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Crop and resize developer photo"
    >
      <div className="w-full max-w-md max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#0A101F] dark:text-white">
              Crop &amp; Resize Image
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Drag preview to reposition, then save
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close cropper"
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Interactive Drag Preview */}
          <div className="flex flex-col items-center gap-2.5">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`relative w-52 h-52 overflow-hidden bg-slate-900 border-2 border-[#1D6BFF] shadow-xl touch-none ${
                dragging ? 'cursor-grabbing' : 'cursor-grab'
              } ${getCroppedAvatarClasses(crop.shape)}`}
            >
              <img
                src={src}
                alt="Crop preview"
                draggable={false}
                className="w-full h-full object-cover pointer-events-none select-none"
                style={{
                  objectPosition: `${crop.offsetX}% ${crop.offsetY}%`,
                  transform: `scale(${crop.zoom})`,
                  transformOrigin: `${crop.offsetX}% ${crop.offsetY}%`,
                }}
              />
              {/* Rule-of-thirds subtle crop guide */}
              <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 opacity-25">
                <div className="border-r border-b border-white" />
                <div className="border-r border-b border-white" />
                <div className="border-b border-white" />
                <div className="border-r border-b border-white" />
                <div className="border-r border-b border-white" />
                <div className="border-b border-white" />
                <div className="border-r border-white" />
                <div className="border-r border-white" />
                <div />
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <Move className="w-3 h-3" />
              Drag photo or use sliders below
            </span>
          </div>

          {/* Sliders */}
          <div className="space-y-3">
            <label className="block space-y-1">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <ZoomIn className="w-3.5 h-3.5 text-[#1D6BFF]" />
                  Zoom
                </span>
                <span className="font-mono tabular-nums text-slate-400">
                  {crop.zoom.toFixed(2)}×
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="3"
                step="0.05"
                value={crop.zoom}
                onChange={(e) =>
                  setCrop((p) => ({ ...p, zoom: parseFloat(e.target.value) }))
                }
                className="w-full accent-[#1D6BFF]"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Position X
                  </span>
                  <span className="font-mono tabular-nums text-slate-400">
                    {crop.offsetX}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={crop.offsetX}
                  onChange={(e) =>
                    setCrop((p) => ({
                      ...p,
                      offsetX: parseInt(e.target.value, 10),
                    }))
                  }
                  className="w-full accent-[#1D6BFF]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Position Y
                  </span>
                  <span className="font-mono tabular-nums text-slate-400">
                    {crop.offsetY}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={crop.offsetY}
                  onChange={(e) =>
                    setCrop((p) => ({
                      ...p,
                      offsetY: parseInt(e.target.value, 10),
                    }))
                  }
                  className="w-full accent-[#1D6BFF]"
                />
              </label>
            </div>
          </div>

          {/* Shape & Display Size Presets */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Frame Shape
              </div>
              <div className="flex gap-1">
                {(['circle', 'rounded', 'square'] as CropShape[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => setCrop((p) => ({ ...p, shape: s }))}
                    className={`flex-1 h-8 rounded-lg text-[11px] font-semibold capitalize cursor-pointer ${
                      crop.shape === s
                        ? 'bg-[#1D6BFF] text-white'
                        : 'bg-slate-100 dark:bg-[#142038] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Display Size
              </div>
              <div className="flex gap-1">
                {([72, 96, 128] as const).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setCrop((p) => ({ ...p, sizePx: sz }))}
                    className={`flex-1 h-8 rounded-lg font-mono tabular-nums text-[11px] font-semibold cursor-pointer ${
                      crop.sizePx === sz
                        ? 'bg-[#FF6B1A] text-white'
                        : 'bg-slate-100 dark:bg-[#142038] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {sz}px
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Utility Row: Upload / Download PNG / Reset */}
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload</span>
            </button>
            <button
              onClick={handleDownloadCropped}
              className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save PNG</span>
            </button>
            <button
              onClick={() => {
                setSrc(DEFAULT_DEVELOPER_IMAGE);
                setCrop(DEFAULT_SETTINGS.developer.crop);
              }}
              className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
          <button
            onClick={onClose}
            className="flex-1 h-11 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(src, crop)}
            className="flex-1 h-11 rounded-xl bg-[#1D6BFF] hover:bg-[#1456D9] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Apply Crop</span>
          </button>
        </div>
      </div>
    </div>
  );
}

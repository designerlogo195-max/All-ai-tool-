import React, { useState, useRef, useEffect } from "react";
import { ImageOff, Upload, Download, RefreshCw, Sliders } from "lucide-react";
import { logUserActivity } from "../../lib/activity";

interface Props {
  userId?: string;
}

export const BackgroundRemover: React.FC<Props> = ({ userId }) => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [tolerance, setTolerance] = useState<number>(30);
  const [targetColor, setTargetColor] = useState<{ r: number; g: number; b: number } | null>(null);
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);

  const originalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImageSrc(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (!imageSrc) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = originalCanvasRef.current;
      const outCanvas = outputCanvasRef.current;
      if (!canvas || !outCanvas) return;

      canvas.width = img.width;
      canvas.height = img.height;
      outCanvas.width = img.width;
      outCanvas.height = img.height;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);

      // Auto pick top-left corner color as default target background color
      const cornerPixel = ctx.getImageData(0, 0, 1, 1).data;
      const autoBg = targetColor || { r: cornerPixel[0], g: cornerPixel[1], b: cornerPixel[2] };

      processBackgroundRemoval(ctx, outCanvas, img.width, img.height, autoBg, tolerance);
    };
    img.src = imageSrc;
  }, [imageSrc, tolerance, targetColor]);

  const processBackgroundRemoval = (
    ctx: CanvasRenderingContext2D,
    outCanvas: HTMLCanvasElement,
    width: number,
    height: number,
    bg: { r: number; g: number; b: number },
    tol: number
  ) => {
    const outCtx = outCanvas.getContext("2d");
    if (!outCtx) return;

    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    // Tolerance distance threshold squared
    const maxDist = (tol * 255) / 100;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const diffR = Math.abs(r - bg.r);
      const diffG = Math.abs(g - bg.g);
      const diffB = Math.abs(b - bg.b);

      if (diffR <= maxDist && diffG <= maxDist && diffB <= maxDist) {
        data[i + 3] = 0; // Set Alpha to completely transparent
      }
    }

    outCtx.putImageData(imgData, 0, 0);
    setProcessedUrl(outCanvas.toDataURL("image/png"));
  };

  const handleDownload = () => {
    if (!processedUrl) return;
    const link = document.createElement("a");
    link.download = `removed_bg_${Date.now()}.png`;
    link.href = processedUrl;
    link.click();

    if (userId) {
      logUserActivity(userId, "Removed Image Background", "background-remover", "PNG Export");
    }
  };

  const handleClear = () => {
    setImageSrc(null);
    setProcessedUrl(null);
    setTargetColor(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="p-3 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl">
          <ImageOff className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Background Remover
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Client-side canvas background removal tool for product photos, headshots, and logos.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center hover:bg-slate-50/50 dark:hover:bg-slate-950/50 transition">
            <Upload className="w-8 h-8 mx-auto text-slate-400 mb-2" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Upload Image (PNG, JPG, WebP)
            </p>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="mt-3 text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 cursor-pointer"
            />
          </div>

          {imageSrc && (
            <div className="space-y-4 pt-2">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase flex items-center gap-1">
                    <Sliders className="w-3.5 h-3.5 text-indigo-500" /> Color Tolerance ({tolerance}%)
                  </label>
                </div>
                <input
                  type="range"
                  min="5"
                  max="80"
                  value={tolerance}
                  onChange={(e) => setTolerance(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Increase tolerance if remnants of the background remain. Decrease if target object gets clipped.
                </p>
              </div>

              <div className="flex justify-between">
                <button
                  onClick={handleClear}
                  className="text-xs text-rose-500 hover:underline cursor-pointer"
                >
                  Clear Image
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Display Canvas Preview Column */}
        <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400 tracking-wider">
              Transparent Canvas Preview
            </span>

            {/* Hidden original canvas */}
            <canvas ref={originalCanvasRef} className="hidden" />

            {/* Output canvas */}
            <div className="mt-4 p-4 border border-slate-200 dark:border-slate-800 rounded-2xl bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:12px_12px] flex items-center justify-center min-h-[300px]">
              {imageSrc ? (
                <canvas ref={outputCanvasRef} className="max-h-[340px] max-w-full object-contain rounded-lg shadow-sm" />
              ) : (
                <p className="text-xs text-slate-400">Upload an image to preview transparent output.</p>
              )}
            </div>
          </div>

          {processedUrl && (
            <button
              onClick={handleDownload}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl transition shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download Transparent PNG
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

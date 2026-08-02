import React, { useState, useEffect, useRef } from "react";
import { QrCode, Download, Copy, Check, RefreshCw } from "lucide-react";
import QRCode from "qrcode";
import { logUserActivity } from "../../lib/activity";

interface Props {
  userId?: string;
}

export const QrCodeGenerator: React.FC<Props> = ({ userId }) => {
  const [text, setText] = useState("https://aibusinesstoolkit.app");
  const [fgColor, setFgColor] = useState("#0f172a");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [correctionLevel, setCorrectionLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [size, setSize] = useState(300);

  const [dataUrl, setDataUrl] = useState<string>("");
  const [svgUrl, setSvgUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    generateQr();
  }, [text, fgColor, bgColor, correctionLevel, size]);

  const generateQr = async () => {
    if (!text) {
      setDataUrl("");
      setSvgUrl("");
      return;
    }
    setError(null);
    try {
      if (canvasRef.current) {
        await QRCode.toCanvas(canvasRef.current, text, {
          width: size,
          margin: 2,
          color: {
            dark: fgColor,
            light: bgColor,
          },
          errorCorrectionLevel: correctionLevel,
        });

        const url = canvasRef.current.toDataURL("image/png");
        setDataUrl(url);

        const svgString = await QRCode.toString(text, {
          type: "svg",
          color: {
            dark: fgColor,
            light: bgColor,
          },
          errorCorrectionLevel: correctionLevel,
        });
        const svgBlob = new Blob([svgString], { type: "image/svg+xml" });
        setSvgUrl(URL.createObjectURL(svgBlob));
      }
    } catch (err: any) {
      setError(err.message || "Error generating QR code.");
    }
  };

  const handleDownloadPng = () => {
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.download = `qrcode_${Date.now()}.png`;
    link.href = dataUrl;
    link.click();

    if (userId) {
      logUserActivity(userId, "Downloaded QR Code PNG", "qr-code-generator", text);
    }
  };

  const handleDownloadSvg = () => {
    if (!svgUrl) return;
    const link = document.createElement("a");
    link.download = `qrcode_${Date.now()}.svg`;
    link.href = svgUrl;
    link.click();

    if (userId) {
      logUserActivity(userId, "Downloaded QR Code SVG", "qr-code-generator", text);
    }
  };

  const handleCopyDataUrl = async () => {
    if (!dataUrl) return;
    await navigator.clipboard.writeText(dataUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setText("");
    setDataUrl("");
    setSvgUrl("");
    setError(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="p-3 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl">
          <QrCode className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">QR Code Generator</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Generate crisp, high-resolution QR codes for websites, contact info, WiFi networks, or text.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Target URL or Text Content *
            </label>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="https://yourwebsite.com"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Foreground Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border border-slate-200"
                />
                <input
                  type="text"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Background Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border border-slate-200"
                />
                <input
                  type="text"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Error Correction
              </label>
              <select
                value={correctionLevel}
                onChange={(e) => setCorrectionLevel(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
              >
                <option value="L">Low (7%)</option>
                <option value="M">Medium (15%)</option>
                <option value="Q">Quartile (25%)</option>
                <option value="H">High (30%)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Dimension ({size}px)
              </label>
              <input
                type="range"
                min="180"
                max="500"
                step="20"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full mt-2 accent-indigo-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-between">
            <button
              onClick={handleClear}
              className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
            >
              Reset All
            </button>
          </div>
        </div>

        {/* Live Preview & Downloads */}
        <div className="lg:col-span-6 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-between">
          <div className="w-full flex flex-col items-center">
            <h2 className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-4 self-start">
              Live QR Preview
            </h2>

            <div className="p-6 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-inner flex items-center justify-center min-h-[280px]">
              <canvas ref={canvasRef} className="max-w-full rounded-lg" />
            </div>

            {error && <p className="mt-2 text-xs text-rose-500">{error}</p>}
          </div>

          <div className="w-full mt-6 space-y-2">
            <div className="flex gap-3">
              <button
                onClick={handleDownloadPng}
                disabled={!dataUrl}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl transition shadow-sm cursor-pointer disabled:opacity-50"
              >
                <Download className="w-4 h-4" /> PNG Image
              </button>

              <button
                onClick={handleDownloadSvg}
                disabled={!svgUrl}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-medium text-sm rounded-xl transition shadow-sm cursor-pointer disabled:opacity-50"
              >
                <Download className="w-4 h-4" /> Vector SVG
              </button>
            </div>

            <button
              onClick={handleCopyDataUrl}
              disabled={!dataUrl}
              className="w-full py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl transition inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied Data URI" : "Copy Data URI String"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

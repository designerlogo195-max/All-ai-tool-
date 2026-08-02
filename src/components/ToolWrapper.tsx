import React, { useState } from "react";
import { Copy, Trash2, Download, BookmarkPlus, Check, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { saveUserDocument } from "../lib/activity";
import { jsPDF } from "jspdf";

interface ToolWrapperProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  userId?: string;
  toolId: string;
  output: string;
  loading: boolean;
  error?: string | null;
  onGenerate: () => void;
  onClear: () => void;
  generateLabel?: string;
  children: React.ReactNode;
  downloadFileName?: string;
}

export const ToolWrapper: React.FC<ToolWrapperProps> = ({
  title,
  description,
  icon,
  userId,
  toolId,
  output,
  loading,
  error,
  onGenerate,
  onClear,
  generateLabel = "Generate Output",
  children,
  downloadFileName = "document.pdf",
}) => {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  const handleSave = async () => {
    if (!userId || !output) return;
    setSaving(true);
    const docId = await saveUserDocument(userId, `${title} - ${new Date().toLocaleDateString()}`, toolId, output);
    setSaving(false);
    if (docId) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  };

  const handleDownloadPDF = () => {
    if (!output) return;
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "pt",
      format: "a4",
    });

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);

    const margin = 40;
    const maxLineWidth = 515; // 595 - 80
    const lines = pdf.splitTextToSize(output, maxLineWidth);

    let cursorY = 50;
    const pageHeight = 842;

    pdf.setFontSize(16);
    pdf.text(title, margin, cursorY);
    cursorY += 25;
    pdf.setFontSize(10);
    pdf.setTextColor(100);
    pdf.text(`Generated via AI Business Toolkit on ${new Date().toLocaleDateString()}`, margin, cursorY);
    cursorY += 25;
    pdf.setFontSize(11);
    pdf.setTextColor(20);

    for (let i = 0; i < lines.length; i++) {
      if (cursorY + 15 > pageHeight - margin) {
        pdf.addPage();
        cursorY = margin;
      }
      pdf.text(lines[i], margin, cursorY);
      cursorY += 15;
    }

    pdf.save(downloadFileName);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
        <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20 flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">{title}</h1>
          <p className="text-xs text-slate-400 mt-0.5">{description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form Column */}
        <div className="lg:col-span-6 bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">{children}</div>

          <div className="pt-6 flex items-center gap-3">
            <button
              onClick={onGenerate}
              disabled={loading}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-sm rounded-xl transition-all shadow-lg shadow-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  {generateLabel}
                </>
              )}
            </button>

            <button
              onClick={onClear}
              type="button"
              disabled={loading}
              className="p-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition cursor-pointer"
              title="Clear Inputs"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Output Display Column */}
        <div className="lg:col-span-6 bg-[#0c0c0e] p-6 rounded-xl border border-slate-800 shadow-sm flex flex-col">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Generated Output
            </h2>

            {output && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopy}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 rounded-lg transition inline-flex items-center gap-1 cursor-pointer"
                  title="Copy to clipboard"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>

                {userId && (
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 rounded-lg transition inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    title="Save to dashboard"
                  >
                    {saved ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <BookmarkPlus className="w-3.5 h-3.5" />
                    )}
                    {saved ? "Saved" : "Save"}
                  </button>
                )}

                <button
                  onClick={handleDownloadPDF}
                  className="px-2.5 py-1.5 text-xs font-medium text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg transition inline-flex items-center gap-1 cursor-pointer"
                  title="Download as PDF"
                >
                  <Download className="w-3.5 h-3.5" />
                  PDF
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-950/40 border border-rose-900 text-rose-300 rounded-xl text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex-1 min-h-[320px] bg-[#09090b] p-4 rounded-xl border border-slate-800 text-slate-200 text-xs whitespace-pre-wrap font-sans overflow-y-auto leading-relaxed">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-3 py-12">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                <p className="text-xs font-medium">Crafting tailored business content...</p>
              </div>
            ) : output ? (
              output
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-2 py-12 text-center">
                <Sparkles className="w-8 h-8 stroke-1 text-slate-600" />
                <p className="text-xs">Fill in the fields on the left and click generate to view content here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

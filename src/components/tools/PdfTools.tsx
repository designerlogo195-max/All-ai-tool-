import React, { useState } from "react";
import { FileCode, Download, Upload, Sparkles, Loader2, Copy, Check, FileText } from "lucide-react";
import { generateAIText } from "../../lib/ai";
import { logUserActivity, saveUserDocument } from "../../lib/activity";
import { jsPDF } from "jspdf";

interface Props {
  userId?: string;
}

export const PdfTools: React.FC<Props> = ({ userId }) => {
  const [activeTab, setActiveTab] = useState<"text2pdf" | "img2pdf" | "summarize">("text2pdf");

  // Mode 1: Text to PDF
  const [pdfTitle, setPdfTitle] = useState("Business Brief");
  const [textContent, setTextContent] = useState(
    "1. Executive Summary\nOur quarterly revenue grew by 24% year-over-year driven by cloud adoption.\n\n2. Key Milestones\n- Scaled enterprise customer count to 150+\n- Reduced customer churn to under 1.2%\n\n3. Strategic Roadmap\nExpand European presence and roll out real-time collaboration features."
  );

  // Mode 2: Image to PDF
  const [imageFiles, setImageFiles] = useState<{ name: string; dataUrl: string }[]>([]);

  // Mode 3: AI Summarizer
  const [rawText, setRawText] = useState("");
  const [summaryOutput, setSummaryOutput] = useState("");
  const [loading, setLoading] = useState(false);

  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  // Convert Text to PDF
  const handleDownloadTextPdf = () => {
    if (!textContent) return;
    const pdf = new jsPDF("p", "pt", "a4");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    pdf.text(pdfTitle || "Document", 40, 50);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(100);
    pdf.text(`Created on ${new Date().toLocaleDateString()}`, 40, 68);

    pdf.setFontSize(11);
    pdf.setTextColor(30);
    const splitLines = pdf.splitTextToSize(textContent, 515);

    let y = 100;
    for (let i = 0; i < splitLines.length; i++) {
      if (y + 15 > 800) {
        pdf.addPage();
        y = 50;
      }
      pdf.text(splitLines[i], 40, y);
      y += 15;
    }

    pdf.save(`${(pdfTitle || "document").replace(/\s+/g, "_")}.pdf`);
    if (userId) {
      logUserActivity(userId, "Converted Text to PDF", "pdf-tools", pdfTitle);
    }
  };

  // Image Upload handler
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImageFiles((prev) => [
            ...prev,
            { name: file.name, dataUrl: event.target!.result as string },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDownloadImagePdf = () => {
    if (imageFiles.length === 0) return;
    const pdf = new jsPDF("p", "pt", "a4");

    imageFiles.forEach((img, idx) => {
      if (idx > 0) pdf.addPage();
      pdf.addImage(img.dataUrl, "JPEG", 40, 40, 515, 700, undefined, "FAST");
    });

    pdf.save("Converted_Images.pdf");
    if (userId) {
      logUserActivity(userId, "Converted Images to PDF", "pdf-tools", `${imageFiles.length} images`);
    }
  };

  // AI Summarizer
  const handleSummarize = async () => {
    if (!rawText) return;
    setLoading(true);
    try {
      const res = await generateAIText({
        prompt: `Please read the following text and provide a structured, executive summary.
Output requirements:
1. Executive Summary (2-3 sentences)
2. Top 5 Key Action Items & Insights (bullet points)
3. Main Takeaways

Raw Document Text:
${rawText}`,
        systemInstruction: "You are a professional business document analyst.",
      });
      setSummaryOutput(res);
      if (userId) {
        logUserActivity(userId, "Summarized Document", "pdf-tools", "Text summary");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopySummary = async () => {
    await navigator.clipboard.writeText(summaryOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveSummary = async () => {
    if (!userId) return;
    const docId = await saveUserDocument(userId, "Document Summary", "pdf-tools", summaryOutput);
    if (docId) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="p-3 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl">
          <FileCode className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">PDF Tools & Utility</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Convert text and markdown to PDF, combine images into a PDF, or extract AI document summaries.
          </p>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl w-fit border border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab("text2pdf")}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
            activeTab === "text2pdf"
              ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          Text/Markdown to PDF
        </button>

        <button
          onClick={() => setActiveTab("img2pdf")}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
            activeTab === "img2pdf"
              ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          Images to PDF
        </button>

        <button
          onClick={() => setActiveTab("summarize")}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
            activeTab === "summarize"
              ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
          }`}
        >
          AI Document Summarizer
        </button>
      </div>

      {/* Tab 1: Text to PDF */}
      {activeTab === "text2pdf" && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Document Header Title
            </label>
            <input
              type="text"
              value={pdfTitle}
              onChange={(e) => setPdfTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Text / Body Content
            </label>
            <textarea
              rows={10}
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-sans resize-none"
            />
          </div>

          <button
            onClick={handleDownloadTextPdf}
            className="inline-flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl transition shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download PDF File
          </button>
        </div>
      )}

      {/* Tab 2: Images to PDF */}
      {activeTab === "img2pdf" && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center hover:bg-slate-50/50 dark:hover:bg-slate-950/50 transition">
            <Upload className="w-8 h-8 mx-auto text-slate-400 mb-2" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Select or drop image files (JPG, PNG)
            </p>
            <p className="text-xs text-slate-400 mt-1">Convert multiple scans/photos into a single PDF document</p>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="mt-4 text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
            />
          </div>

          {imageFiles.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">
                  {imageFiles.length} Image(s) Attached
                </span>
                <button
                  onClick={() => setImageFiles([])}
                  className="text-xs text-rose-500 hover:underline cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {imageFiles.map((img, i) => (
                  <div
                    key={i}
                    className="relative group border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-950 aspect-square"
                  >
                    <img src={img.dataUrl} alt={img.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition flex items-end p-2">
                      <span className="text-[10px] text-white truncate">{img.name}</span>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleDownloadImagePdf}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl transition shadow-sm cursor-pointer"
              >
                <Download className="w-4 h-4" /> Download Combined PDF
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: AI Document Summarizer */}
      {activeTab === "summarize" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Paste Document Text or Report
            </label>
            <textarea
              rows={10}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste article, contract terms, or business report here..."
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm resize-none"
            />
            <button
              onClick={handleSummarize}
              disabled={loading || !rawText}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl transition shadow-sm cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? "Analyzing..." : "Summarize with AI"}
            </button>
          </div>

          <div className="lg:col-span-6 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                <span className="text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">
                  AI Summary Output
                </span>
                {summaryOutput && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopySummary}
                      className="px-2.5 py-1 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                    {userId && (
                      <button
                        onClick={handleSaveSummary}
                        className="px-2.5 py-1 text-xs text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 rounded-lg transition cursor-pointer"
                      >
                        {saved ? "Saved" : "Save"}
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="min-h-[260px] text-xs font-sans text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                {summaryOutput || <p className="text-slate-400 italic">Summary will appear here after clicking analyze.</p>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

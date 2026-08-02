import React, { useState, useRef } from "react";
import {
  Briefcase,
  Sparkles,
  Download,
  Printer,
  Copy,
  BookmarkPlus,
  Check,
  Layout,
  Palette,
  Type,
  Eye,
  Edit3,
  Award,
  Building
} from "lucide-react";
import html2pdf from "html2pdf.js";
import { generateAIJson } from "../../lib/ai";
import { logUserActivity, saveUserDocument } from "../../lib/activity";

interface Props {
  userId?: string;
}

export interface BusinessLetterData {
  companyName: string;
  companyTagline: string;
  companyAddress: string;
  companyContact: string;
  refNumber: string;
  date: string;
  recipientName: string;
  recipientTitle: string;
  recipientCompany: string;
  recipientAddress: string;
  subject: string;
  salutation: string;
  opening: string;
  paragraphs: string[];
  callToAction: string;
  signoff: string;
  senderName: string;
  senderTitle: string;
}

const DEFAULT_BUSINESS_LETTER: BusinessLetterData = {
  companyName: "Acme Global Solutions",
  companyTagline: "Enterprise Technology & Infrastructure",
  companyAddress: "100 Financial Center Blvd, Suite 2200, New York, NY 10005",
  companyContact: "contact@acmeglobal.com | +1 (212) 555-0199",
  refNumber: "REF-2026-8891",
  date: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
  recipientName: "Mr. Jonathan Vance",
  recipientTitle: "Chief Technology Officer",
  recipientCompany: "Vanguard Enterprises Inc.",
  recipientAddress: "500 Market Street, San Francisco, CA 94105",
  subject: "CONFIDENTIAL: Strategic Technology & AI Integration Partnership",
  salutation: "Dear Mr. Vance,",
  opening:
    "Following our productive preliminary discussions last month, I am pleased to present this formal proposal outlining the strategic technology partnership between Acme Global Solutions and Vanguard Enterprises Inc.",
  paragraphs: [
    "Over the past decade, Acme Global Solutions has pioneered enterprise AI middleware and cloud migration architectures for Fortune 500 organizations. By combining our high-throughput AI infrastructure with Vanguard Enterprises' industry-leading analytics portfolio, we project a 40% reduction in operational deployment timelines.",
    "Our proposed SLA guarantees 99.99% system availability, sub-50ms latency across global API edge points, and dedicated executive support. All data transfers will adhere strictly to SOC 2 Type II and ISO 27001 compliance standards."
  ],
  callToAction:
    "We respectfully request a formal execution review meeting during the week of August 18th to finalize terms. Please contact our team at your earliest convenience to confirm availability.",
  signoff: "Sincerely,",
  senderName: "Marcus Sterling",
  senderTitle: "Executive Vice President, Strategic Partnerships"
};

export const BusinessLetterGenerator: React.FC<Props> = ({ userId }) => {
  const [letterData, setLetterData] = useState<BusinessLetterData>(DEFAULT_BUSINESS_LETTER);
  const [template, setTemplate] = useState<"corporate-navy" | "executive-gold" | "modern-minimal">("corporate-navy");
  const [accentColor, setAccentColor] = useState("#0f172a");
  const [fontFamily, setFontFamily] = useState<"sans" | "serif" | "mono">("sans");
  const [activeTab, setActiveTab] = useState<"designer" | "editor">("designer");

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const documentRef = useRef<HTMLDivElement>(null);

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setError(null);

    const promptText = `Generate a formal, authoritative corporate business letter in JSON based on this prompt: "${aiPrompt}".
Output strictly valid JSON:
{
  "companyName": "Sender Org Name",
  "companyTagline": "Corporate Slogan",
  "companyAddress": "Address",
  "companyContact": "email | phone",
  "refNumber": "REF-2026-XXXX",
  "date": "Date String",
  "recipientName": "Name",
  "recipientTitle": "Title",
  "recipientCompany": "Company",
  "recipientAddress": "Address",
  "subject": "Formal Subject Line",
  "salutation": "Dear Name,",
  "opening": "Opening paragraph",
  "paragraphs": ["Body paragraph 1", "Body paragraph 2"],
  "callToAction": "Closing action paragraph",
  "signoff": "Sincerely,",
  "senderName": "Sender Name",
  "senderTitle": "Sender Title"
}`;

    try {
      const generated = await generateAIJson<BusinessLetterData>({
        prompt: promptText,
        systemInstruction: "You are an executive corporate communications writer.",
        temperature: 0.5,
      });

      if (generated && generated.opening) {
        setLetterData(generated);
        if (userId) {
          logUserActivity(userId, "Generated Business Letter", "business-letter-generator", generated.subject);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate business letter.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!documentRef.current) return;
    const element = documentRef.current;
    const opt = {
      margin: 0,
      filename: `Business_Letter_${letterData.refNumber}.pdf`,
      image: { type: "jpeg" as const, quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: "pt", format: "a4", orientation: "portrait" as const },
    };
    html2pdf().set(opt).from(element).save();

    if (userId) {
      logUserActivity(userId, "Downloaded Business Letter PDF", "business-letter-generator", letterData.refNumber);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = async () => {
    const text = `${letterData.companyName}\n${letterData.companyAddress}\n${letterData.companyContact}\n\nRef: ${letterData.refNumber}\nDate: ${letterData.date}\n\nTo:\n${letterData.recipientName}\n${letterData.recipientTitle}\n${letterData.recipientCompany}\n${letterData.recipientAddress}\n\nSubject: ${letterData.subject}\n\n${letterData.salutation}\n\n${letterData.opening}\n\n${letterData.paragraphs.join("\n\n")}\n\n${letterData.callToAction}\n\n${letterData.signoff}\n${letterData.senderName}\n${letterData.senderTitle}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async () => {
    if (!userId) return;
    const title = `${letterData.companyName} - Letter ${letterData.refNumber}`;
    const docId = await saveUserDocument(userId, title, "business-letter-generator", JSON.stringify(letterData, null, 2));
    if (docId) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const fontStyleClass =
    fontFamily === "serif"
      ? "font-serif"
      : fontFamily === "mono"
      ? "font-mono"
      : "font-sans";

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20 flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Corporate Business Letter Designer
            </h1>
            <p className="text-xs text-slate-400">
              Generate official letterheads, proposals, RFPs & formal contracts with PDF export.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-[#0c0c0e] p-1 border border-slate-800 rounded-lg flex items-center gap-1">
            <button
              onClick={() => setActiveTab("designer")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === "designer" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              <Eye className="w-3.5 h-3.5" /> Visual Canvas
            </button>
            <button
              onClick={() => setActiveTab("editor")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === "editor" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Fields
            </button>
          </div>

          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-900/20"
          >
            <Download className="w-3.5 h-3.5" /> Download PDF
          </button>

          <button
            onClick={handleCopy}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>

          <button
            onClick={handlePrint}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
        </div>
      </div>

      {/* AI Prompt */}
      <div className="bg-gradient-to-r from-blue-950/40 via-slate-900 to-indigo-950/40 p-4 rounded-xl border border-blue-900/50 flex flex-col md:flex-row items-center gap-3">
        <div className="flex items-center gap-2 text-blue-400 font-medium text-xs shrink-0">
          <Sparkles className="w-4 h-4 text-blue-400" />
          <span>AI Letter Writer:</span>
        </div>
        <input
          type="text"
          value={aiPrompt}
          onChange={(e) => setAiPrompt(e.target.value)}
          placeholder="e.g. Partnership proposal to Vanguard CTO regarding cloud AI infrastructure terms..."
          className="flex-1 w-full px-3.5 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
        />
        <button
          onClick={handleAiGenerate}
          disabled={aiLoading || !aiPrompt.trim()}
          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-lg cursor-pointer shrink-0 disabled:opacity-50 transition"
        >
          {aiLoading ? "Generating..." : "Generate Letter"}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-rose-950/40 border border-rose-900 text-rose-300 rounded-lg text-xs">
          {error}
        </div>
      )}

      {/* Styling Controls */}
      <div className="bg-[#0c0c0e] p-3 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Layout className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-300">Letterhead:</span>
          {(["corporate-navy", "executive-gold", "modern-minimal"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTemplate(t)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md capitalize transition cursor-pointer ${
                template === t ? "bg-blue-600/20 text-blue-400 border border-blue-500/40" : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {t.replace("-", " ")}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-300">Accent:</span>
          {["#0f172a", "#2563eb", "#059669", "#7c3aed", "#b45309"].map((c) => (
            <button
              key={c}
              onClick={() => setAccentColor(c)}
              style={{ backgroundColor: c }}
              className={`w-5 h-5 rounded-full border transition cursor-pointer ${
                accentColor === c ? "border-white scale-110" : "border-transparent opacity-70"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Type className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-300">Font:</span>
          {(["sans", "serif", "mono"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFontFamily(f)}
              className={`px-2 py-1 text-[11px] uppercase font-medium rounded-md transition cursor-pointer ${
                fontFamily === f ? "bg-blue-600/20 text-blue-400 border border-blue-500/40" : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* CANVAS */}
      {activeTab === "designer" ? (
        <div className="flex justify-center bg-slate-950 p-6 rounded-2xl border border-slate-800 overflow-x-auto min-h-[800px]">
          <div
            id="business-letter-document"
            ref={documentRef}
            className={`w-[794px] min-h-[1123px] bg-white text-slate-900 p-12 shadow-2xl relative ${fontStyleClass} space-y-8`}
          >
            {/* Letterhead Top Header */}
            <div className="flex justify-between items-start pb-6 border-b-2" style={{ borderColor: accentColor }}>
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-xl text-white flex items-center justify-center font-bold text-xl shrink-0"
                  style={{ backgroundColor: accentColor }}
                >
                  <Building className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    {letterData.companyName}
                  </h1>
                  <p className="text-xs font-medium text-slate-500">{letterData.companyTagline}</p>
                </div>
              </div>

              <div className="text-right text-[11px] text-slate-600 leading-snug">
                <p className="font-semibold text-slate-900">{letterData.companyAddress}</p>
                <p>{letterData.companyContact}</p>
                <p className="font-mono text-slate-400 mt-1">Ref: {letterData.refNumber}</p>
              </div>
            </div>

            {/* Date & Recipient Block */}
            <div className="flex justify-between items-start text-xs text-slate-700">
              <div className="space-y-0.5">
                <p className="text-slate-400 uppercase font-semibold text-[10px]">Addressed To:</p>
                <p className="font-bold text-slate-900">{letterData.recipientName}</p>
                <p className="text-slate-600">{letterData.recipientTitle}</p>
                <p className="font-semibold text-slate-900">{letterData.recipientCompany}</p>
                <p className="text-slate-500">{letterData.recipientAddress}</p>
              </div>
              <div className="text-right font-mono text-slate-500">{letterData.date}</div>
            </div>

            {/* Subject */}
            <div className="p-3 bg-slate-50 rounded-lg border-l-4" style={{ borderColor: accentColor }}>
              <p className="text-xs font-bold text-slate-900">{letterData.subject}</p>
            </div>

            {/* Body */}
            <div className="space-y-4 text-xs text-slate-800 leading-relaxed">
              <p className="font-bold">{letterData.salutation}</p>
              <p>{letterData.opening}</p>
              {letterData.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <p>{letterData.callToAction}</p>
            </div>

            {/* Signature Block */}
            <div className="pt-8 border-t border-slate-200 flex justify-between items-end">
              <div>
                <p className="text-xs text-slate-700">{letterData.signoff}</p>
                <div className="my-3 text-lg font-serif italic text-slate-800">
                  {letterData.senderName}
                </div>
                <p className="text-xs font-bold text-slate-900">{letterData.senderName}</p>
                <p className="text-[11px] text-slate-500">{letterData.senderTitle}</p>
              </div>

              <div className="text-center border p-2 rounded-lg bg-slate-50 text-[10px] text-slate-400 font-mono">
                <Award className="w-5 h-5 mx-auto text-amber-500 mb-0.5" />
                <span>OFFICIAL SEAL</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* EDIT FORM */
        <div className="bg-[#0c0c0e] p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Company Name</label>
              <input
                type="text"
                value={letterData.companyName}
                onChange={(e) => setLetterData({ ...letterData, companyName: e.target.value })}
                className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Subject Line</label>
              <input
                type="text"
                value={letterData.subject}
                onChange={(e) => setLetterData({ ...letterData, subject: e.target.value })}
                className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Opening Paragraph</label>
            <textarea
              rows={3}
              value={letterData.opening}
              onChange={(e) => setLetterData({ ...letterData, opening: e.target.value })}
              className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
            />
          </div>
        </div>
      )}
    </div>
  );
};

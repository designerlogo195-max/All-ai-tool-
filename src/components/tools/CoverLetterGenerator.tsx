import React, { useState, useRef } from "react";
import {
  FileText,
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
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building,
  UserCheck
} from "lucide-react";
import html2pdf from "html2pdf.js";
import { generateAIJson, generateAIText } from "../../lib/ai";
import { logUserActivity, saveUserDocument } from "../../lib/activity";

interface Props {
  userId?: string;
}

export interface CoverLetterData {
  senderName: string;
  senderTitle: string;
  senderEmail: string;
  senderPhone: string;
  senderLocation: string;
  date: string;
  recipientName: string;
  recipientTitle: string;
  companyName: string;
  companyAddress: string;
  jobTitle: string;
  salutation: string;
  openingParagraph: string;
  bodyParagraphs: string[];
  callToAction: string;
  signoff: string;
}

const DEFAULT_COVER_LETTER: CoverLetterData = {
  senderName: "Alex Rivera",
  senderTitle: "Senior Product Engineer",
  senderEmail: "alex.rivera@example.com",
  senderPhone: "+1 (555) 382-9102",
  senderLocation: "San Francisco, CA",
  date: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
  recipientName: "Hiring Manager",
  recipientTitle: "Head of Talent Acquisition",
  companyName: "Acme Innovations Inc.",
  companyAddress: "500 Tech Blvd, Suite 400, San Francisco, CA 94105",
  jobTitle: "Lead Full-Stack Product Engineer",
  salutation: "Dear Hiring Manager,",
  openingParagraph:
    "I am writing to express my enthusiastic interest in the Lead Full-Stack Product Engineer position at Acme Innovations Inc. With over six years of experience scaling modern web platforms, driving AI integrations, and empowering engineering teams, I am confident in my ability to make an immediate, transformative impact on your products.",
  bodyParagraphs: [
    "Throughout my tenure at Aether Cloud Systems, I architected distributed microservices and frontend architectures that served over 1.2 million daily active users with 99.99% reliability. My technical expertise spans React, TypeScript, Node.js, and cloud native architectures.",
    "Furthermore, I led key initiatives integrating generative AI workflows into customer-facing applications, resulting in a 34% increase in user retention. I thrive at the intersection of crisp design systems, high-speed engineering execution, and strategic product growth."
  ],
  callToAction:
    "I welcome the opportunity to discuss how my background in scalable web systems and product craftsmanship aligns with Acme Innovations' vision for the future. Thank you for your time and consideration.",
  signoff: "Sincerely,\nAlex Rivera"
};

export const CoverLetterGenerator: React.FC<Props> = ({ userId }) => {
  const [letterData, setLetterData] = useState<CoverLetterData>(DEFAULT_COVER_LETTER);
  const [template, setTemplate] = useState<"modern-executive" | "classic-corporate" | "minimalist-clean">("modern-executive");
  const [accentColor, setAccentColor] = useState("#2563eb");
  const [fontFamily, setFontFamily] = useState<"sans" | "serif" | "mono">("sans");
  const [activeTab, setActiveTab] = useState<"designer" | "editor">("designer");

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const documentRef = useRef<HTMLDivElement>(null);

  // AI Generator
  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setError(null);

    const promptText = `Generate a persuasive, tailored professional cover letter based on this information: "${aiPrompt}".
Return strictly valid JSON matching this schema:
{
  "senderName": "Name",
  "senderTitle": "Title",
  "senderEmail": "email@example.com",
  "senderPhone": "+1 555-0199",
  "senderLocation": "City, State",
  "date": "Date string",
  "recipientName": "Hiring Manager / Name",
  "recipientTitle": "Head of Engineering / Recruiter",
  "companyName": "Target Company",
  "companyAddress": "Company City, State",
  "jobTitle": "Target Job Title",
  "salutation": "Dear Hiring Manager,",
  "openingParagraph": "Strong opening hook paragraph",
  "bodyParagraphs": ["Key achievement 1 paragraph", "Technical fit paragraph"],
  "callToAction": "Closing CTA interview request paragraph",
  "signoff": "Sincerely,\\nName"
}`;

    try {
      const generated = await generateAIJson<CoverLetterData>({
        prompt: promptText,
        systemInstruction: "You are an executive career coach. Write engaging, impactful cover letters.",
        temperature: 0.6,
      });

      if (generated && generated.openingParagraph) {
        setLetterData(generated);
        if (userId) {
          logUserActivity(userId, "Generated Cover Letter", "cover-letter-generator", generated.jobTitle);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate cover letter.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!documentRef.current) return;
    const element = documentRef.current;
    const opt = {
      margin: 0,
      filename: `Cover_Letter_${letterData.senderName.replace(/\s+/g, "_")}.pdf`,
      image: { type: "jpeg" as const, quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: "pt", format: "a4", orientation: "portrait" as const },
    };
    html2pdf().set(opt).from(element).save();

    if (userId) {
      logUserActivity(userId, "Downloaded Cover Letter PDF", "cover-letter-generator", letterData.jobTitle);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = async () => {
    const fullText = `${letterData.senderName}\n${letterData.senderTitle}\n${letterData.senderEmail} | ${letterData.senderPhone}\n\n${letterData.date}\n\n${letterData.recipientName}\n${letterData.recipientTitle}\n${letterData.companyName}\n\n${letterData.salutation}\n\n${letterData.openingParagraph}\n\n${letterData.bodyParagraphs.join("\n\n")}\n\n${letterData.callToAction}\n\n${letterData.signoff}`;
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveDoc = async () => {
    if (!userId) return;
    const title = `Cover Letter - ${letterData.companyName} (${letterData.jobTitle})`;
    const content = JSON.stringify(letterData, null, 2);
    const docId = await saveUserDocument(userId, title, "cover-letter-generator", content);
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
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Executive Cover Letter Designer
            </h1>
            <p className="text-xs text-slate-400">
              Create executive-formatted cover letters with live document preview & PDF export.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-[#0c0c0e] p-1 border border-slate-800 rounded-lg flex items-center gap-1">
            <button
              onClick={() => setActiveTab("designer")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === "designer"
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Eye className="w-3.5 h-3.5" /> Visual Canvas
            </button>
            <button
              onClick={() => setActiveTab("editor")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === "editor"
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Fields
            </button>
          </div>

          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-lg transition inline-flex items-center gap-1.5 shadow-md shadow-blue-900/20 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Download PDF
          </button>

          <button
            onClick={handleCopyText}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied" : "Copy Text"}
          </button>

          <button
            onClick={handlePrint}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
        </div>
      </div>

      {/* AI Prompt Banner */}
      <div className="bg-gradient-to-r from-blue-950/40 via-slate-900 to-indigo-950/40 p-4 rounded-xl border border-blue-900/50 flex flex-col md:flex-row items-center gap-3">
        <div className="flex items-center gap-2 text-blue-400 font-medium text-xs shrink-0">
          <Sparkles className="w-4 h-4 text-blue-400" />
          <span>AI Cover Letter Generator:</span>
        </div>
        <input
          type="text"
          value={aiPrompt}
          onChange={(e) => setAiPrompt(e.target.value)}
          placeholder="e.g. Applying for Senior Engineering Lead at Stripe, highlighting 6 yrs scalability & AI..."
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

      {/* Styling Customization Bar */}
      <div className="bg-[#0c0c0e] p-3 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Layout className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-300">Style:</span>
          {(["modern-executive", "classic-corporate", "minimalist-clean"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTemplate(t)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md capitalize transition cursor-pointer ${
                template === t
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/40"
                  : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {t.replace("-", " ")}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-300">Accent:</span>
          {["#2563eb", "#0f172a", "#059669", "#7c3aed", "#e11d48", "#0d9488"].map((c) => (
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
                fontFamily === f
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/40"
                  : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* VIEW CANVAS */}
      {activeTab === "designer" ? (
        <div className="flex justify-center bg-slate-950 p-6 rounded-2xl border border-slate-800 overflow-x-auto min-h-[800px]">
          <div
            id="cover-letter-document"
            ref={documentRef}
            className={`w-[794px] min-h-[1123px] bg-white text-slate-900 p-12 shadow-2xl relative ${fontStyleClass} space-y-8`}
          >
            {/* Template Header */}
            {template === "modern-executive" && (
              <div
                className="p-6 rounded-xl text-white flex justify-between items-center"
                style={{ backgroundColor: accentColor }}
              >
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">{letterData.senderName}</h1>
                  <p className="text-xs text-white/90 font-medium mt-0.5">{letterData.senderTitle}</p>
                </div>
                <div className="text-right text-[11px] text-white/90 space-y-0.5">
                  <p>{letterData.senderEmail}</p>
                  <p>{letterData.senderPhone}</p>
                  <p>{letterData.senderLocation}</p>
                </div>
              </div>
            )}

            {template === "classic-corporate" && (
              <div className="border-b-2 pb-6 text-center" style={{ borderColor: accentColor }}>
                <h1 className="text-3xl font-bold font-serif text-slate-900">{letterData.senderName}</h1>
                <p className="text-xs uppercase tracking-widest text-slate-600 mt-1">{letterData.senderTitle}</p>
                <div className="flex justify-center gap-4 text-xs text-slate-600 mt-3">
                  <span>{letterData.senderEmail}</span> &bull; <span>{letterData.senderPhone}</span> &bull; <span>{letterData.senderLocation}</span>
                </div>
              </div>
            )}

            {template === "minimalist-clean" && (
              <div className="flex justify-between items-start border-b pb-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">{letterData.senderName}</h1>
                  <p className="text-xs font-medium text-slate-600">{letterData.senderTitle}</p>
                </div>
                <div className="text-right text-[11px] text-slate-600">
                  <p>{letterData.senderEmail}</p>
                  <p>{letterData.senderPhone}</p>
                </div>
              </div>
            )}

            {/* Recipient Block */}
            <div className="flex justify-between items-start text-xs text-slate-700">
              <div>
                <p className="font-bold text-slate-900">{letterData.recipientName}</p>
                <p className="text-slate-600">{letterData.recipientTitle}</p>
                <p className="font-semibold text-slate-900 mt-0.5">{letterData.companyName}</p>
                <p className="text-slate-500">{letterData.companyAddress}</p>
              </div>
              <div className="font-mono text-slate-500">{letterData.date}</div>
            </div>

            {/* Subject Line */}
            <div className="p-3 bg-slate-50 rounded-lg border-l-4" style={{ borderColor: accentColor }}>
              <p className="text-xs font-bold text-slate-900">
                RE: Application for {letterData.jobTitle}
              </p>
            </div>

            {/* Body */}
            <div className="space-y-4 text-xs text-slate-800 leading-relaxed">
              <p className="font-bold">{letterData.salutation}</p>
              <p>{letterData.openingParagraph}</p>
              {letterData.bodyParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
              <p>{letterData.callToAction}</p>
              <div className="pt-6">
                <p className="whitespace-pre-line font-medium text-slate-900">{letterData.signoff}</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* EDIT FIELDS VIEW */
        <div className="bg-[#0c0c0e] p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Your Full Name</label>
              <input
                type="text"
                value={letterData.senderName}
                onChange={(e) => setLetterData({ ...letterData, senderName: e.target.value })}
                className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Your Title</label>
              <input
                type="text"
                value={letterData.senderTitle}
                onChange={(e) => setLetterData({ ...letterData, senderTitle: e.target.value })}
                className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Recipient Name</label>
              <input
                type="text"
                value={letterData.recipientName}
                onChange={(e) => setLetterData({ ...letterData, recipientName: e.target.value })}
                className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Company Name</label>
              <input
                type="text"
                value={letterData.companyName}
                onChange={(e) => setLetterData({ ...letterData, companyName: e.target.value })}
                className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Opening Paragraph</label>
            <textarea
              rows={3}
              value={letterData.openingParagraph}
              onChange={(e) => setLetterData({ ...letterData, openingParagraph: e.target.value })}
              className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
            />
          </div>
        </div>
      )}
    </div>
  );
};

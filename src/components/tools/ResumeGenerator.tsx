import React, { useState, useEffect, useRef } from "react";
import {
  FileText,
  Sparkles,
  Download,
  Printer,
  Copy,
  BookmarkPlus,
  Check,
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  Layout,
  Palette,
  Type,
  Eye,
  Edit3,
  QrCode as QrIcon,
  UserCheck,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Briefcase,
  GraduationCap,
  Award,
  Globe,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Code
} from "lucide-react";
import QRCode from "qrcode";
import html2pdf from "html2pdf.js";
import { generateAIJson } from "../../lib/ai";
import { logUserActivity, saveUserDocument } from "../../lib/activity";

interface Props {
  userId?: string;
}

export interface ResumeData {
  personal: {
    fullName: string;
    jobTitle: string;
    email: string;
    phone: string;
    location: string;
    website: string;
    linkedin: string;
    summary: string;
    showAvatar: boolean;
    showQr: boolean;
  };
  experience: {
    id: string;
    company: string;
    role: string;
    period: string;
    location: string;
    highlights: string[];
  }[];
  education: {
    id: string;
    institution: string;
    degree: string;
    period: string;
    location: string;
  }[];
  skills: {
    id: string;
    name: string;
    level: number;
  }[];
  projects: {
    id: string;
    title: string;
    tech: string;
    link: string;
    description: string;
  }[];
  certifications: string[];
  languages: string[];
}

const DEFAULT_RESUME: ResumeData = {
  personal: {
    fullName: "Alex Rivera",
    jobTitle: "Senior Full-Stack Product Engineer",
    email: "alex.rivera@example.com",
    phone: "+1 (555) 382-9102",
    location: "San Francisco, CA",
    website: "https://alexrivera.dev",
    linkedin: "linkedin.com/in/alexrivera",
    summary:
      "Results-driven Product Engineer with 6+ years of experience building scalable web applications, microservices, and AI-powered interfaces. Passionate about crisp user experiences, clean code architecture, and high-performance engineering.",
    showAvatar: true,
    showQr: true,
  },
  experience: [
    {
      id: "exp-1",
      company: "Aether Cloud Systems",
      role: "Senior Full-Stack Engineer",
      period: "2023 - Present",
      location: "San Francisco, CA",
      highlights: [
        "Architected distributed backend APIs handling 1.2M+ daily active requests with 99.99% uptime.",
        "Led a team of 5 engineers to deliver AI integration workflows, increasing user retention by 34%.",
        "Optimized frontend bundle sizes by 45% using code splitting and modern build toolchains."
      ],
    },
    {
      id: "exp-2",
      company: "Nexus Labs Interactive",
      role: "Frontend Engineer",
      period: "2021 - 2023",
      location: "Austin, TX",
      highlights: [
        "Built responsive, accessible React/TypeScript design system used across 8 flagship web apps.",
        "Partnered with design leadership to streamline UX handoff and reduce sprint cycles by 25%."
      ],
    },
  ],
  education: [
    {
      id: "edu-1",
      institution: "University of California, Berkeley",
      degree: "B.S. in Computer Science",
      period: "2017 - 2021",
      location: "Berkeley, CA",
    },
  ],
  skills: [
    { id: "sk-1", name: "React & TypeScript", level: 95 },
    { id: "sk-2", name: "Node.js & Express", level: 90 },
    { id: "sk-3", name: "Gemini API & AI Pipelines", level: 88 },
    { id: "sk-4", name: "Tailwind CSS & Motion", level: 92 },
    { id: "sk-5", name: "PostgreSQL & GraphQL", level: 85 },
    { id: "sk-6", name: "System Architecture", level: 82 },
  ],
  projects: [
    {
      id: "proj-1",
      title: "AI Studio SaaS Platform",
      tech: "React, Node.js, Gemini API, Tailwind",
      link: "https://github.com/alexrivera/ai-studio",
      description: "Full-stack web application hosting 15+ automated document and productivity suites for enterprises."
    }
  ],
  certifications: ["AWS Certified Solutions Architect", "Google Cloud Professional Engineer"],
  languages: ["English (Native)", "Spanish (Professional)"],
};

export const ResumeGenerator: React.FC<Props> = ({ userId }) => {
  const [resume, setResume] = useState<ResumeData>(DEFAULT_RESUME);
  const [template, setTemplate] = useState<"modern-tech" | "executive-serif" | "minimalist-compact" | "creative-split">("modern-tech");
  const [accentColor, setAccentColor] = useState("#2563eb");
  const [fontFamily, setFontFamily] = useState<"sans" | "serif" | "mono">("sans");
  const [zoom, setZoom] = useState(100);
  const [activeTab, setActiveTab] = useState<"designer" | "editor">("designer");

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");

  const documentRef = useRef<HTMLDivElement>(null);

  // Generate QR code URL
  useEffect(() => {
    if (resume.personal.website || resume.personal.linkedin) {
      QRCode.toDataURL(resume.personal.website || resume.personal.linkedin, {
        width: 120,
        margin: 1,
        color: { dark: accentColor, light: "#FFFFFF" },
      })
        .then((url) => setQrCodeDataUrl(url))
        .catch(() => setQrCodeDataUrl(""));
    }
  }, [resume.personal.website, resume.personal.linkedin, accentColor]);

  // AI Auto-Generator
  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setError(null);

    const promptText = `Generate a complete, highly impressive professional resume in JSON format based on this user description: "${aiPrompt}".
Output strictly valid JSON matching this schema:
{
  "personal": {
    "fullName": "Name",
    "jobTitle": "Target Title",
    "email": "email@example.com",
    "phone": "+1 555-0199",
    "location": "City, State",
    "website": "https://portfolio.dev",
    "linkedin": "linkedin.com/in/user",
    "summary": "2-3 sentence executive profile summary",
    "showAvatar": true,
    "showQr": true
  },
  "experience": [
    {
      "id": "exp1",
      "company": "Company Name",
      "role": "Role Title",
      "period": "2022 - Present",
      "location": "City, State",
      "highlights": ["Key quantified accomplishment 1", "Accomplishment 2"]
    }
  ],
  "education": [
    {
      "id": "edu1",
      "institution": "University Name",
      "degree": "Degree Title",
      "period": "2018 - 2022",
      "location": "City, State"
    }
  ],
  "skills": [
    { "id": "sk1", "name": "Skill Name", "level": 90 }
  ],
  "projects": [
    {
      "id": "p1",
      "title": "Project Title",
      "tech": "Tech Stack",
      "link": "https://project.dev",
      "description": "Short description"
    }
  ],
  "certifications": ["Cert 1"],
  "languages": ["English (Native)"]
}`;

    try {
      const generated = await generateAIJson<ResumeData>({
        prompt: promptText,
        systemInstruction: "You are an elite career strategist and HR recruiter. Return rich structured JSON for resumes.",
        temperature: 0.5,
      });

      if (generated && generated.personal && generated.experience) {
        setResume(generated);
        if (userId) {
          logUserActivity(userId, "AI Generated Resume", "resume-generator", generated.personal.jobTitle);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate resume.");
    } finally {
      setAiLoading(false);
    }
  };

  // PDF Export
  const handleDownloadPDF = () => {
    if (!documentRef.current) return;
    const element = documentRef.current;
    const opt = {
      margin: 0,
      filename: `${resume.personal.fullName.replace(/\s+/g, "_")}_Resume.pdf`,
      image: { type: "jpeg" as const, quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: "pt", format: "a4", orientation: "portrait" as const },
    };
    html2pdf().set(opt).from(element).save();

    if (userId) {
      logUserActivity(userId, "Downloaded Resume PDF", "resume-generator", resume.personal.fullName);
    }
  };

  // Print
  const handlePrint = () => {
    window.print();
  };

  // Save to Dashboard
  const handleSaveDoc = async () => {
    if (!userId) return;
    const title = `${resume.personal.fullName} - ${resume.personal.jobTitle} Resume`;
    const content = JSON.stringify(resume, null, 2);
    const docId = await saveUserDocument(userId, title, "resume-generator", content);
    if (docId) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  // Helper field handlers
  const updatePersonal = (field: keyof ResumeData["personal"], value: any) => {
    setResume((prev) => ({
      ...prev,
      personal: { ...prev.personal, [field]: value },
    }));
  };

  const addExperience = () => {
    setResume((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          id: `exp-${Date.now()}`,
          company: "New Company",
          role: "Role Title",
          period: "2023 - Present",
          location: "Location",
          highlights: ["Added achievement bullet point."],
        },
      ],
    }));
  };

  const removeExperience = (id: string) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.filter((e) => e.id !== id),
    }));
  };

  const addSkill = () => {
    setResume((prev) => ({
      ...prev,
      skills: [...prev.skills, { id: `sk-${Date.now()}`, name: "New Skill", level: 85 }],
    }));
  };

  const removeSkill = (id: string) => {
    setResume((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.id !== id),
    }));
  };

  const fontStyleClass =
    fontFamily === "serif"
      ? "font-serif"
      : fontFamily === "mono"
      ? "font-mono"
      : "font-sans";

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              AI Visual Resume Studio
            </h1>
            <p className="text-xs text-slate-400">
              Canva & Resume.io grade document builder with ATS templates & instant PDF export.
            </p>
          </div>
        </div>

        {/* Toolbar Controls */}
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
              <Edit3 className="w-3.5 h-3.5" /> Form Editor
            </button>
          </div>

          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-lg transition inline-flex items-center gap-1.5 shadow-md shadow-blue-900/20 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Download PDF
          </button>

          <button
            onClick={handlePrint}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
            title="Print Document"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>

          {userId && (
            <button
              onClick={handleSaveDoc}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              {saved ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
              {saved ? "Saved" : "Save"}
            </button>
          )}
        </div>
      </div>

      {/* AI Prompt Generator Banner */}
      <div className="bg-gradient-to-r from-blue-950/40 via-slate-900 to-indigo-950/40 p-4 rounded-xl border border-blue-900/50 flex flex-col md:flex-row items-center gap-3">
        <div className="flex items-center gap-2 text-blue-400 font-medium text-xs shrink-0">
          <Sparkles className="w-4 h-4 text-blue-400" />
          <span>AI Resume Writer:</span>
        </div>
        <input
          type="text"
          value={aiPrompt}
          onChange={(e) => setAiPrompt(e.target.value)}
          placeholder="e.g. Senior Frontend Developer with 5 yrs React experience, leadership skills, AWS certs..."
          className="flex-1 w-full px-3.5 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
        />
        <button
          onClick={handleAiGenerate}
          disabled={aiLoading || !aiPrompt.trim()}
          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-lg cursor-pointer shrink-0 disabled:opacity-50 transition"
        >
          {aiLoading ? "Generating Resume..." : "Auto-Generate AI Resume"}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-rose-950/40 border border-rose-900 text-rose-300 rounded-lg text-xs">
          {error}
        </div>
      )}

      {/* Styling Customization Bar */}
      <div className="bg-[#0c0c0e] p-3 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        {/* Templates */}
        <div className="flex items-center gap-2">
          <Layout className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-300">Template:</span>
          {(["modern-tech", "executive-serif", "minimalist-compact", "creative-split"] as const).map(
            (t) => (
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
            )
          )}
        </div>

        {/* Accent Colors */}
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-300">Accent:</span>
          {[
            { color: "#2563eb", name: "Royal Blue" },
            { color: "#0f172a", name: "Charcoal" },
            { color: "#059669", name: "Emerald" },
            { color: "#7c3aed", name: "Violet" },
            { color: "#e11d48", name: "Ruby" },
            { color: "#0d9488", name: "Teal" },
          ].map((c) => (
            <button
              key={c.color}
              onClick={() => setAccentColor(c.color)}
              style={{ backgroundColor: c.color }}
              className={`w-5 h-5 rounded-full border transition cursor-pointer ${
                accentColor === c.color
                  ? "border-white scale-110"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
              title={c.name}
            />
          ))}
        </div>

        {/* Fonts */}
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

        {/* Zoom Controls */}
        <div className="flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setZoom(Math.max(50, zoom - 10))}
            className="p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono text-slate-300 min-w-[36px] text-center">
            {zoom}%
          </span>
          <button
            onClick={() => setZoom(Math.min(150, zoom + 10))}
            className="p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      {activeTab === "designer" ? (
        /* VISUAL CANVAS VIEW */
        <div className="flex justify-center bg-slate-950 p-6 rounded-2xl border border-slate-800 overflow-x-auto min-h-[800px]">
          <div
            style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center" }}
            className="transition-transform duration-150"
          >
            <div
              id="resume-document-canvas"
              ref={documentRef}
              className={`w-[794px] min-h-[1123px] bg-white text-slate-900 p-10 shadow-2xl relative ${fontStyleClass}`}
            >
              {/* TEMPLATE 1: MODERN TECH */}
              {template === "modern-tech" && (
                <div className="space-y-6">
                  {/* Header */}
                  <div
                    className="p-6 rounded-xl text-white flex items-center justify-between"
                    style={{ backgroundColor: accentColor }}
                  >
                    <div className="flex items-center gap-4">
                      {resume.personal.showAvatar && (
                        <div className="w-16 h-16 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-xl font-bold text-white shrink-0">
                          {resume.personal.fullName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                      )}
                      <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                          {resume.personal.fullName}
                        </h1>
                        <p className="text-sm font-medium text-white/90 mt-0.5">
                          {resume.personal.jobTitle}
                        </p>
                      </div>
                    </div>

                    {resume.personal.showQr && qrCodeDataUrl && (
                      <img
                        src={qrCodeDataUrl}
                        alt="QR Code"
                        className="w-14 h-14 bg-white p-1 rounded-lg shrink-0"
                      />
                    )}
                  </div>

                  {/* Contact Badges */}
                  <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 pb-3 border-b border-slate-200 gap-2">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" /> {resume.personal.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" /> {resume.personal.phone}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {resume.personal.location}
                    </span>
                    {resume.personal.website && (
                      <span className="flex items-center gap-1">
                        <Globe className="w-3.5 h-3.5" /> {resume.personal.website}
                      </span>
                    )}
                  </div>

                  {/* Two Column Grid */}
                  <div className="grid grid-cols-12 gap-6">
                    {/* Left main column */}
                    <div className="col-span-8 space-y-6">
                      {/* Executive Summary */}
                      {resume.personal.summary && (
                        <div>
                          <h2
                            className="text-xs font-bold uppercase tracking-wider pb-1 border-b-2 mb-2"
                            style={{ borderColor: accentColor, color: accentColor }}
                          >
                            Executive Summary
                          </h2>
                          <p className="text-xs leading-relaxed text-slate-700">
                            {resume.personal.summary}
                          </p>
                        </div>
                      )}

                      {/* Work Experience */}
                      <div>
                        <h2
                          className="text-xs font-bold uppercase tracking-wider pb-1 border-b-2 mb-3"
                          style={{ borderColor: accentColor, color: accentColor }}
                        >
                          Work Experience
                        </h2>
                        <div className="space-y-4">
                          {resume.experience.map((exp) => (
                            <div key={exp.id} className="relative pl-4 border-l-2 border-slate-200">
                              <div
                                className="absolute -left-[5px] top-1 w-2 h-2 rounded-full"
                                style={{ backgroundColor: accentColor }}
                              />
                              <div className="flex items-baseline justify-between">
                                <h3 className="text-xs font-bold text-slate-900">{exp.role}</h3>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  {exp.period}
                                </span>
                              </div>
                              <p className="text-[11px] font-semibold text-slate-600 mb-1.5">
                                {exp.company} &bull; {exp.location}
                              </p>
                              <ul className="list-disc list-inside text-[11px] text-slate-700 space-y-1">
                                {exp.highlights.map((h, i) => (
                                  <li key={i}>{h}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Featured Projects */}
                      {resume.projects.length > 0 && (
                        <div>
                          <h2
                            className="text-xs font-bold uppercase tracking-wider pb-1 border-b-2 mb-3"
                            style={{ borderColor: accentColor, color: accentColor }}
                          >
                            Featured Projects
                          </h2>
                          <div className="space-y-3">
                            {resume.projects.map((p) => (
                              <div key={p.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-slate-900">{p.title}</span>
                                  <span className="text-[10px] text-slate-500 font-mono">{p.tech}</span>
                                </div>
                                <p className="text-[11px] text-slate-600 mt-1">{p.description}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right sidebar column */}
                    <div className="col-span-4 space-y-6 border-l border-slate-100 pl-4">
                      {/* Skills & Progress Bars */}
                      <div>
                        <h2
                          className="text-xs font-bold uppercase tracking-wider pb-1 border-b-2 mb-3"
                          style={{ borderColor: accentColor, color: accentColor }}
                        >
                          Core Skills
                        </h2>
                        <div className="space-y-2.5">
                          {resume.skills.map((s) => (
                            <div key={s.id}>
                              <div className="flex justify-between text-[11px] font-medium text-slate-800 mb-1">
                                <span>{s.name}</span>
                                <span className="text-[10px] text-slate-500 font-mono">{s.level}%</span>
                              </div>
                              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{ width: `${s.level}%`, backgroundColor: accentColor }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Education */}
                      <div>
                        <h2
                          className="text-xs font-bold uppercase tracking-wider pb-1 border-b-2 mb-3"
                          style={{ borderColor: accentColor, color: accentColor }}
                        >
                          Education
                        </h2>
                        <div className="space-y-3">
                          {resume.education.map((edu) => (
                            <div key={edu.id}>
                              <p className="text-xs font-bold text-slate-900">{edu.degree}</p>
                              <p className="text-[11px] text-slate-600">{edu.institution}</p>
                              <p className="text-[10px] text-slate-400 font-mono">{edu.period}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Certifications */}
                      {resume.certifications.length > 0 && (
                        <div>
                          <h2
                            className="text-xs font-bold uppercase tracking-wider pb-1 border-b-2 mb-2"
                            style={{ borderColor: accentColor, color: accentColor }}
                          >
                            Certifications
                          </h2>
                          <div className="space-y-1 text-[11px] text-slate-700">
                            {resume.certifications.map((c, i) => (
                              <div key={i} className="flex items-center gap-1.5">
                                <Award className="w-3 h-3 text-slate-400 shrink-0" />
                                <span>{c}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Languages */}
                      {resume.languages.length > 0 && (
                        <div>
                          <h2
                            className="text-xs font-bold uppercase tracking-wider pb-1 border-b-2 mb-2"
                            style={{ borderColor: accentColor, color: accentColor }}
                          >
                            Languages
                          </h2>
                          <p className="text-[11px] text-slate-700 leading-relaxed">
                            {resume.languages.join(" &bull; ")}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TEMPLATE 2: EXECUTIVE SERIF */}
              {template === "executive-serif" && (
                <div className="space-y-6">
                  {/* Executive Header */}
                  <div className="text-center pb-4 border-b-2" style={{ borderColor: accentColor }}>
                    <h1 className="text-3xl font-serif font-bold text-slate-900 tracking-wide">
                      {resume.personal.fullName}
                    </h1>
                    <p className="text-sm uppercase tracking-widest text-slate-600 mt-1 font-sans">
                      {resume.personal.jobTitle}
                    </p>
                    <div className="flex justify-center items-center gap-4 text-xs text-slate-600 mt-3">
                      <span>{resume.personal.email}</span> &bull;
                      <span>{resume.personal.phone}</span> &bull;
                      <span>{resume.personal.location}</span>
                    </div>
                  </div>

                  {/* Summary */}
                  {resume.personal.summary && (
                    <div className="text-center max-w-2xl mx-auto">
                      <p className="text-xs text-slate-700 italic leading-relaxed">
                        "{resume.personal.summary}"
                      </p>
                    </div>
                  )}

                  {/* Experience */}
                  <div>
                    <h2
                      className="text-xs font-bold uppercase tracking-widest text-center border-b pb-1 mb-4 font-sans"
                      style={{ color: accentColor, borderColor: accentColor }}
                    >
                      Professional Experience
                    </h2>
                    <div className="space-y-4">
                      {resume.experience.map((exp) => (
                        <div key={exp.id}>
                          <div className="flex justify-between items-baseline">
                            <h3 className="text-xs font-bold text-slate-900">{exp.role}</h3>
                            <span className="text-[11px] text-slate-500 font-serif italic">
                              {exp.period}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 font-semibold mb-1">
                            {exp.company} | {exp.location}
                          </p>
                          <ul className="list-disc list-inside text-[11px] text-slate-700 space-y-1">
                            {exp.highlights.map((h, i) => (
                              <li key={i}>{h}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Education & Skills Grid */}
                  <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-200">
                    <div>
                      <h2
                        className="text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2 font-sans"
                        style={{ color: accentColor, borderColor: accentColor }}
                      >
                        Education
                      </h2>
                      {resume.education.map((edu) => (
                        <div key={edu.id}>
                          <p className="text-xs font-bold text-slate-900">{edu.degree}</p>
                          <p className="text-[11px] text-slate-600">{edu.institution}</p>
                        </div>
                      ))}
                    </div>

                    <div>
                      <h2
                        className="text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2 font-sans"
                        style={{ color: accentColor, borderColor: accentColor }}
                      >
                        Core Competencies
                      </h2>
                      <div className="flex flex-wrap gap-1.5">
                        {resume.skills.map((s) => (
                          <span
                            key={s.id}
                            className="px-2 py-0.5 bg-slate-100 text-[10px] text-slate-800 rounded font-medium"
                          >
                            {s.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TEMPLATE 3: MINIMALIST COMPACT */}
              {template === "minimalist-compact" && (
                <div className="space-y-5 text-slate-800">
                  <div className="border-b pb-4 flex justify-between items-start">
                    <div>
                      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        {resume.personal.fullName}
                      </h1>
                      <p className="text-xs font-semibold text-slate-600 mt-0.5">
                        {resume.personal.jobTitle}
                      </p>
                    </div>
                    <div className="text-right text-[11px] text-slate-600 leading-tight">
                      <p>{resume.personal.email}</p>
                      <p>{resume.personal.phone}</p>
                      <p>{resume.personal.location}</p>
                    </div>
                  </div>

                  {resume.personal.summary && (
                    <p className="text-xs text-slate-700 leading-normal">
                      {resume.personal.summary}
                    </p>
                  )}

                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b pb-1 mb-3">
                      Experience
                    </h2>
                    <div className="space-y-3">
                      {resume.experience.map((exp) => (
                        <div key={exp.id}>
                          <div className="flex justify-between text-xs font-bold">
                            <span>{exp.role} &bull; {exp.company}</span>
                            <span className="text-[10px] text-slate-500 font-mono">{exp.period}</span>
                          </div>
                          <ul className="list-disc list-inside text-[11px] text-slate-700 mt-1">
                            {exp.highlights.map((h, i) => (
                              <li key={i}>{h}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b pb-1 mb-2">
                        Education
                      </h2>
                      {resume.education.map((edu) => (
                        <div key={edu.id} className="text-[11px]">
                          <p className="font-bold">{edu.degree}</p>
                          <p className="text-slate-600">{edu.institution} ({edu.period})</p>
                        </div>
                      ))}
                    </div>

                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b pb-1 mb-2">
                        Skills
                      </h2>
                      <p className="text-[11px] text-slate-700">
                        {resume.skills.map((s) => s.name).join(", ")}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TEMPLATE 4: CREATIVE SPLIT */}
              {template === "creative-split" && (
                <div className="grid grid-cols-12 min-h-[1000px] -m-10">
                  {/* Left Sidebar Canvas */}
                  <div
                    className="col-span-4 text-white p-8 space-y-6"
                    style={{ backgroundColor: accentColor }}
                  >
                    <div className="text-center">
                      <div className="w-20 h-20 rounded-full bg-white/20 border-2 border-white/50 mx-auto flex items-center justify-center text-2xl font-bold mb-3">
                        {resume.personal.fullName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <h1 className="text-xl font-bold">{resume.personal.fullName}</h1>
                      <p className="text-xs text-white/80 mt-1 font-medium">
                        {resume.personal.jobTitle}
                      </p>
                    </div>

                    <div className="space-y-2 text-xs text-white/90 pt-4 border-t border-white/20">
                      <p className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5" /> {resume.personal.email}
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5" /> {resume.personal.phone}
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5" /> {resume.personal.location}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-widest text-white/70 border-b border-white/20 pb-1 mb-3">
                        Skills
                      </h3>
                      <div className="space-y-2">
                        {resume.skills.map((s) => (
                          <div key={s.id}>
                            <div className="flex justify-between text-[11px] font-medium mb-1">
                              <span>{s.name}</span>
                              <span>{s.level}%</span>
                            </div>
                            <div className="w-full bg-white/20 h-1 rounded-full overflow-hidden">
                              <div
                                className="bg-white h-full rounded-full"
                                style={{ width: `${s.level}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Main Content Canvas */}
                  <div className="col-span-8 p-8 space-y-6">
                    {resume.personal.summary && (
                      <div>
                        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                          Profile
                        </h2>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {resume.personal.summary}
                        </p>
                      </div>
                    )}

                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                        Experience
                      </h2>
                      <div className="space-y-4">
                        {resume.experience.map((exp) => (
                          <div key={exp.id}>
                            <div className="flex justify-between items-baseline">
                              <h3 className="text-xs font-bold text-slate-900">{exp.role}</h3>
                              <span className="text-[10px] text-slate-500 font-mono">{exp.period}</span>
                            </div>
                            <p className="text-[11px] font-semibold text-slate-600 mb-1">{exp.company}</p>
                            <ul className="list-disc list-inside text-[11px] text-slate-700 space-y-1">
                              {exp.highlights.map((h, i) => (
                                <li key={i}>{h}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* FORM EDITOR VIEW */
        <div className="bg-[#0c0c0e] p-6 rounded-2xl border border-slate-800 space-y-8">
          {/* Personal Details Form */}
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-blue-400" /> Personal Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  value={resume.personal.fullName}
                  onChange={(e) => updatePersonal("fullName", e.target.value)}
                  className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Target Job Title</label>
                <input
                  type="text"
                  value={resume.personal.jobTitle}
                  onChange={(e) => updatePersonal("jobTitle", e.target.value)}
                  className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Email</label>
                <input
                  type="email"
                  value={resume.personal.email}
                  onChange={(e) => updatePersonal("email", e.target.value)}
                  className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Phone</label>
                <input
                  type="text"
                  value={resume.personal.phone}
                  onChange={(e) => updatePersonal("phone", e.target.value)}
                  className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Location</label>
                <input
                  type="text"
                  value={resume.personal.location}
                  onChange={(e) => updatePersonal("location", e.target.value)}
                  className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Portfolio / Website</label>
                <input
                  type="text"
                  value={resume.personal.website}
                  onChange={(e) => updatePersonal("website", e.target.value)}
                  className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-400 mb-1">Executive Summary</label>
                <textarea
                  rows={3}
                  value={resume.personal.summary}
                  onChange={(e) => updatePersonal("summary", e.target.value)}
                  className="w-full px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
                />
              </div>
            </div>
          </div>

          {/* Work Experience Form */}
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-blue-400" /> Work Experience
              </h2>
              <button
                onClick={addExperience}
                className="px-3 py-1 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-lg text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Experience
              </button>
            </div>

            <div className="space-y-4">
              {resume.experience.map((exp, idx) => (
                <div key={exp.id} className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-blue-400">Position #{idx + 1}</span>
                    <button
                      onClick={() => removeExperience(exp.id)}
                      className="text-slate-500 hover:text-rose-400 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Role Title"
                      value={exp.role}
                      onChange={(e) => {
                        const val = e.target.value;
                        setResume((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id ? { ...item, role: val } : item
                          ),
                        }));
                      }}
                      className="px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Company Name"
                      value={exp.company}
                      onChange={(e) => {
                        const val = e.target.value;
                        setResume((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id ? { ...item, company: val } : item
                          ),
                        }));
                      }}
                      className="px-3 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Skills Form */}
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Code className="w-4 h-4 text-blue-400" /> Skills & Proficiency
              </h2>
              <button
                onClick={addSkill}
                className="px-3 py-1 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-lg text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Skill
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {resume.skills.map((s) => (
                <div key={s.id} className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center gap-3">
                  <input
                    type="text"
                    value={s.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setResume((prev) => ({
                        ...prev,
                        skills: prev.skills.map((item) =>
                          item.id === s.id ? { ...item, name: val } : item
                        ),
                      }));
                    }}
                    className="flex-1 px-3 py-1.5 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
                  />
                  <input
                    type="number"
                    min="10"
                    max="100"
                    value={s.level}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setResume((prev) => ({
                        ...prev,
                        skills: prev.skills.map((item) =>
                          item.id === s.id ? { ...item, level: val } : item
                        ),
                      }));
                    }}
                    className="w-16 px-2 py-1.5 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-center text-white"
                  />
                  <button
                    onClick={() => removeSkill(s.id)}
                    className="text-slate-500 hover:text-rose-400 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

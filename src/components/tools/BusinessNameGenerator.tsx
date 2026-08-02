import React, { useState } from "react";
import { Sparkles, Copy, Check, ShieldCheck, Globe, Palette, Layers, Award } from "lucide-react";
import { generateAIJson } from "../../lib/ai";
import { logUserActivity } from "../../lib/activity";

interface Props {
  userId?: string;
}

export interface BrandCardData {
  name: string;
  tagline: string;
  monogram: string;
  domainStatus: { com: boolean; io: boolean; ai: boolean };
  colorPalette: string[];
  brandPersonality: string;
  targetMarket: string;
  suggestedLogoStyle: string;
}

export const BusinessNameGenerator: React.FC<Props> = ({ userId }) => {
  const [industry, setIndustry] = useState("");
  const [keywords, setKeywords] = useState("");
  const [brandStyle, setBrandStyle] = useState("Modern & Tech SaaS");

  const [brands, setBrands] = useState<BrandCardData[]>([
    {
      name: "Aetheria Studio",
      tagline: "Intelligent Document Automation & Visual Design",
      monogram: "AS",
      domainStatus: { com: true, io: true, ai: true },
      colorPalette: ["#2563eb", "#0f172a", "#38bdf8", "#f8fafc"],
      brandPersonality: "Innovative, Sleek, Executive",
      targetMarket: "Enterprise SaaS, Product Managers, Founders",
      suggestedLogoStyle: "Geometric minimalist monogram with gradient accent",
    },
    {
      name: "Vantage Craft",
      tagline: "Precision Tools for Modern Enterprises",
      monogram: "VC",
      domainStatus: { com: true, io: false, ai: true },
      colorPalette: ["#059669", "#064e3b", "#10b981", "#ecfdf5"],
      brandPersonality: "Trustworthy, Sustainable, High Performance",
      targetMarket: "Corporate Leaders, Operations Managers",
      suggestedLogoStyle: "Clean sans serif typography with subtle leaf / shield icon",
    },
    {
      name: "Nexus Pulse",
      tagline: "Connecting AI Intelligence to Real Workflows",
      monogram: "NP",
      domainStatus: { com: false, io: true, ai: true },
      colorPalette: ["#7c3aed", "#2e1065", "#c084fc", "#faf5ff"],
      brandPersonality: "Creative, Dynamic, Forward-Looking",
      targetMarket: "Creative Agencies, Developers, Designers",
      suggestedLogoStyle: "Interlocking pulse line with vibrant gradient sphere",
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (!industry.trim()) {
      setError("Please specify your industry or product concept.");
      return;
    }
    setError(null);
    setLoading(true);

    const promptText = `Generate 4 premium brand identity suggestions in JSON format for industry/concept: "${industry}". Keywords: "${keywords}". Style: "${brandStyle}".
Return strictly valid JSON array of objects:
[
  {
    "name": "Brand Name",
    "tagline": "Memorable Tagline",
    "monogram": "2-letter initials",
    "domainStatus": { "com": true, "io": true, "ai": true },
    "colorPalette": ["#hex1", "#hex2", "#hex3", "#hex4"],
    "brandPersonality": "3-word personality summary",
    "targetMarket": "Primary audience",
    "suggestedLogoStyle": "Logo mark recommendation"
  }
]`;

    try {
      const generated = await generateAIJson<BrandCardData[]>({
        prompt: promptText,
        systemInstruction: "You are an elite brand agency creative director.",
        temperature: 0.7,
      });

      if (Array.isArray(generated) && generated.length > 0) {
        setBrands(generated);
        if (userId) {
          logUserActivity(userId, "Generated Brand Names", "business-name-generator", industry);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate business names.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyBrand = async (b: BrandCardData, idx: number) => {
    const text = `Brand Name: ${b.name}\nTagline: ${b.tagline}\nPersonality: ${b.brandPersonality}\nLogo Concept: ${b.suggestedLogoStyle}`;
    await navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
        <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20 flex items-center justify-center shrink-0">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            AI Brand Identity & Logo Studio
          </h1>
          <p className="text-xs text-slate-400">
            Generate brand names, taglines, monograms, color palettes & domain suggestions.
          </p>
        </div>
      </div>

      {/* Input Form */}
      <div className="bg-[#0c0c0e] p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Industry or Product Concept *
            </label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g. AI-driven document automation software"
              className="w-full px-3.5 py-2.5 bg-[#09090b] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Keywords (Optional)
            </label>
            <input
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="e.g. Cloud, Fast, Flow, Smart"
              className="w-full px-3.5 py-2.5 bg-[#09090b] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Brand Archetype
            </label>
            <select
              value={brandStyle}
              onChange={(e) => setBrandStyle(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#09090b] border border-slate-800 rounded-xl text-xs text-white focus:outline-none"
            >
              <option value="Modern & Tech SaaS">Modern & Tech SaaS</option>
              <option value="Executive Luxury">Executive Luxury</option>
              <option value="Friendly & Approachable">Friendly & Approachable</option>
              <option value="Minimalist & Clean">Minimalist & Clean</option>
              <option value="Bold & Disrupter">Bold & Disrupter</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !industry.trim()}
          className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-xs rounded-xl transition shadow-lg shadow-blue-900/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Designing Brand Kits..." : "Generate Brand Identity Cards"}
        </button>

        {error && <div className="p-3 bg-rose-950/40 border border-rose-900 text-rose-300 text-xs rounded-lg">{error}</div>}
      </div>

      {/* BRANDING CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {brands.map((b, idx) => (
          <div
            key={idx}
            className="bg-[#0c0c0e] border border-slate-800 hover:border-blue-500/40 rounded-2xl p-6 transition shadow-xl space-y-4 relative group"
          >
            {/* Logo Monogram Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-xl text-white font-bold text-xl flex items-center justify-center shadow-lg shrink-0"
                  style={{ backgroundColor: b.colorPalette[0] || "#2563eb" }}
                >
                  {b.monogram}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">{b.name}</h3>
                  <p className="text-xs text-slate-400">{b.tagline}</p>
                </div>
              </div>

              <button
                onClick={() => handleCopyBrand(b, idx)}
                className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-800 transition cursor-pointer"
                title="Copy Brand Kit"
              >
                {copiedIndex === idx ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {/* Domains Status Pills */}
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className={`px-2 py-0.5 rounded border ${b.domainStatus.com ? "bg-emerald-950/60 border-emerald-800 text-emerald-400" : "bg-slate-900 border-slate-800 text-slate-500"}`}>
                .com {b.domainStatus.com ? "✓ Available" : "taken"}
              </span>
              <span className={`px-2 py-0.5 rounded border ${b.domainStatus.ai ? "bg-emerald-950/60 border-emerald-800 text-emerald-400" : "bg-slate-900 border-slate-800 text-slate-500"}`}>
                .ai {b.domainStatus.ai ? "✓ Available" : "taken"}
              </span>
              <span className={`px-2 py-0.5 rounded border ${b.domainStatus.io ? "bg-emerald-950/60 border-emerald-800 text-emerald-400" : "bg-slate-900 border-slate-800 text-slate-500"}`}>
                .io {b.domainStatus.io ? "✓ Available" : "taken"}
              </span>
            </div>

            {/* Brand Color Chips */}
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block mb-1.5">Color Palette:</span>
              <div className="flex items-center gap-2">
                {b.colorPalette.map((c, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <div className="w-6 h-6 rounded-lg border border-white/20 shadow" style={{ backgroundColor: c }} />
                    <span className="text-[10px] font-mono text-slate-400">{c}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Brand Details */}
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1.5 text-xs">
              <p className="text-slate-300">
                <span className="font-bold text-white">Personality:</span> {b.brandPersonality}
              </p>
              <p className="text-slate-300">
                <span className="font-bold text-white">Target Market:</span> {b.targetMarket}
              </p>
              <p className="text-slate-400 text-[11px]">
                <span className="font-bold text-blue-400">Logo Concept:</span> {b.suggestedLogoStyle}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

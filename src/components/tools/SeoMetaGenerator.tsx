import React, { useState } from "react";
import { Search, Sparkles, Copy, Check, Globe, Share2, Eye, Tag } from "lucide-react";
import { generateAIJson } from "../../lib/ai";
import { logUserActivity } from "../../lib/activity";

interface Props {
  userId?: string;
}

export interface SeoData {
  metaTitle: string;
  metaDescription: string;
  urlSlug: string;
  focusKeywords: string[];
  openGraphTitle: string;
  openGraphDescription: string;
  canonicalUrl: string;
  seoScore: number;
}

export const SeoMetaGenerator: React.FC<Props> = ({ userId }) => {
  const [topic, setTopic] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [seoData, setSeoData] = useState<SeoData>({
    metaTitle: "AI Business Toolkit - Automated Document & Productive AI Suite",
    metaDescription: "Generate executive resumes, invoices, cover letters, and marketing copy in seconds with AI Business Toolkit.",
    urlSlug: "ai-business-toolkit",
    focusKeywords: ["AI document generator", "resume builder", "invoice generator", "SaaS AI"],
    openGraphTitle: "AI Business Toolkit - Elevate Your Workflow with AI",
    openGraphDescription: "Professional document suites, automated resumes, and branding generators powered by AI.",
    canonicalUrl: "https://example.com/ai-business-toolkit",
    seoScore: 94,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedTag, setCopiedTag] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("Please describe your website or page topic.");
      return;
    }
    setError(null);
    setLoading(true);

    const promptText = `Generate complete SEO meta data in JSON for a website/page: "${topic}". Target Audience: "${targetAudience || 'General Professionals'}".
Return strictly valid JSON:
{
  "metaTitle": "Catchy Title (50-60 chars max)",
  "metaDescription": "Compelling meta description (140-160 chars max)",
  "urlSlug": "seo-friendly-slug",
  "focusKeywords": ["keyword1", "keyword2", "keyword3"],
  "openGraphTitle": "Social Share Title",
  "openGraphDescription": "Social Share Description",
  "canonicalUrl": "https://example.com/slug",
  "seoScore": 95
}`;

    try {
      const generated = await generateAIJson<SeoData>({
        prompt: promptText,
        systemInstruction: "You are an expert SEO strategist and web copywriter.",
        temperature: 0.5,
      });

      if (generated && generated.metaTitle) {
        setSeoData(generated);
        if (userId) {
          logUserActivity(userId, "Generated SEO Meta", "seo-meta-generator", generated.metaTitle);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate SEO meta tags.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedTag(label);
    setTimeout(() => setCopiedTag(null), 2000);
  };

  const generateCodeSnippet = () => {
    return `<title>${seoData.metaTitle}</title>
<meta name="description" content="${seoData.metaDescription}" />
<link rel="canonical" href="${seoData.canonicalUrl}" />

<!-- Open Graph / Facebook -->
<meta property="og:type" content="website" />
<meta property="og:title" content="${seoData.openGraphTitle}" />
<meta property="og:description" content="${seoData.openGraphDescription}" />

<!-- Twitter -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${seoData.metaTitle}" />
<meta name="twitter:description" content="${seoData.metaDescription}" />`;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
        <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20 flex items-center justify-center shrink-0">
          <Search className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            SEO & Social Meta Card Studio
          </h1>
          <p className="text-xs text-slate-400">
            Preview live Google SERP cards, OpenGraph social snippets & export clean meta tags.
          </p>
        </div>
      </div>

      {/* Input */}
      <div className="bg-[#0c0c0e] p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Page / Website Topic & Content *
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. AI-powered document creation platform for modern freelancers & enterprise teams"
              className="w-full px-3.5 py-2.5 bg-[#09090b] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Target Audience (Optional)
            </label>
            <input
              type="text"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="e.g. Founders, Recruiters, Designers, Marketers"
              className="w-full px-3.5 py-2.5 bg-[#09090b] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !topic.trim()}
          className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-xs rounded-xl transition shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Optimizing SEO..." : "Generate SEO Cards & Meta Tags"}
        </button>

        {error && <div className="p-3 bg-rose-950/40 border border-rose-900 text-rose-300 text-xs rounded-lg">{error}</div>}
      </div>

      {/* VISUAL CARDS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Google SERP Live Preview Card */}
        <div className="bg-[#0c0c0e] p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
              <Globe className="w-4 h-4" /> Google SERP Live Mockup
            </span>
            <span className="text-xs bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-full font-mono">
              SEO Score: {seoData.seoScore}/100
            </span>
          </div>

          {/* Google Result Container */}
          <div className="p-4 bg-white rounded-xl shadow-md space-y-1 font-sans">
            <div className="flex items-center gap-2 text-xs text-slate-600 truncate">
              <div className="w-4 h-4 rounded-full bg-blue-600 text-white text-[9px] flex items-center justify-center font-bold">
                G
              </div>
              <span className="text-slate-800 font-medium">https://example.com</span>
              <span className="text-slate-400">&gt; {seoData.urlSlug}</span>
            </div>
            <h3 className="text-lg text-[#1a0dab] font-normal hover:underline cursor-pointer truncate">
              {seoData.metaTitle}
            </h3>
            <p className="text-xs text-[#4d5156] leading-relaxed line-clamp-2">
              {seoData.metaDescription}
            </p>
          </div>

          {/* Length meters */}
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-400">
            <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
              <div className="flex justify-between mb-1">
                <span>Title Length:</span>
                <span className="font-mono text-white">{seoData.metaTitle.length}/60 chars</span>
              </div>
              <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                <div
                  className={`h-full ${seoData.metaTitle.length <= 60 ? "bg-emerald-500" : "bg-amber-500"}`}
                  style={{ width: `${Math.min(100, (seoData.metaTitle.length / 60) * 100)}%` }}
                />
              </div>
            </div>

            <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
              <div className="flex justify-between mb-1">
                <span>Description:</span>
                <span className="font-mono text-white">{seoData.metaDescription.length}/160 chars</span>
              </div>
              <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                <div
                  className={`h-full ${seoData.metaDescription.length <= 160 ? "bg-emerald-500" : "bg-amber-500"}`}
                  style={{ width: `${Math.min(100, (seoData.metaDescription.length / 160) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Social Share OpenGraph Card */}
        <div className="bg-[#0c0c0e] p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
              <Share2 className="w-4 h-4" /> OpenGraph Social Preview
            </span>
          </div>

          <div className="border border-slate-700 rounded-xl overflow-hidden bg-slate-900">
            <div className="h-36 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg p-4 text-center">
              {seoData.openGraphTitle}
            </div>
            <div className="p-3 bg-slate-900 border-t border-slate-800 space-y-1">
              <span className="text-[10px] uppercase font-mono text-slate-400">EXAMPLE.COM</span>
              <h4 className="text-xs font-bold text-white truncate">{seoData.openGraphTitle}</h4>
              <p className="text-[11px] text-slate-400 line-clamp-2">{seoData.openGraphDescription}</p>
            </div>
          </div>

          {/* Keywords Badge Cloud */}
          <div>
            <span className="text-xs font-semibold text-slate-300 block mb-2">Focus Keywords:</span>
            <div className="flex flex-wrap gap-1.5">
              {seoData.focusKeywords.map((kw, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 bg-blue-600/10 border border-blue-500/30 text-blue-400 text-xs font-medium rounded-lg flex items-center gap-1"
                >
                  <Tag className="w-3 h-3" /> {kw}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* HTML Meta Tag Code Block */}
      <div className="bg-[#0c0c0e] p-6 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            Copy Production HTML Meta Tags
          </h3>
          <button
            onClick={() => handleCopy(generateCodeSnippet(), "html")}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-lg transition inline-flex items-center gap-1 cursor-pointer"
          >
            {copiedTag === "html" ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedTag === "html" ? "Copied HTML!" : "Copy HTML Code"}
          </button>
        </div>

        <pre className="p-4 bg-[#09090b] border border-slate-800 rounded-xl text-xs font-mono text-emerald-400 overflow-x-auto whitespace-pre">
          {generateCodeSnippet()}
        </pre>
      </div>
    </div>
  );
};

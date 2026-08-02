import React, { useState } from "react";
import { Sparkles, Copy, Check, Tag, Award, Layers } from "lucide-react";
import { generateAIJson } from "../../lib/ai";
import { logUserActivity } from "../../lib/activity";

interface Props {
  userId?: string;
}

export interface SloganCardData {
  slogan: string;
  category: "Hero Tagline" | "Ad Campaign" | "Brand Mission" | "Short Punchy";
  recommendedPlacement: string;
  toneRating: string;
}

export const SloganGenerator: React.FC<Props> = ({ userId }) => {
  const [product, setProduct] = useState("");
  const [tone, setTone] = useState("Inspiring & Visionary");

  const [slogans, setSlogans] = useState<SloganCardData[]>([
    {
      slogan: "Craft Board-Ready Documents at the Speed of Thought.",
      category: "Hero Tagline",
      recommendedPlacement: "Website Hero Banner & Pitch Decks",
      toneRating: "High-Impact Executive",
    },
    {
      slogan: "From Raw Ideas to Polished Documents in Seconds.",
      category: "Brand Mission",
      recommendedPlacement: "About Us & Product Landing Page",
      toneRating: "Clear & Value-Focused",
    },
    {
      slogan: "Intelligence in Every Layout.",
      category: "Short Punchy",
      recommendedPlacement: "Social Bio & App Splash Screen",
      toneRating: "Modern Minimalist",
    },
    {
      slogan: "Automate the Mundane. Master the Craft.",
      category: "Ad Campaign",
      recommendedPlacement: "LinkedIn Ads & Social Campaigns",
      toneRating: "Empowering",
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (!product.trim()) {
      setError("Please describe your business or product.");
      return;
    }
    setError(null);
    setLoading(true);

    const promptText = `Generate 4 memorable slogans and taglines for product: "${product}". Tone: "${tone}".
Return strictly valid JSON array of objects:
[
  {
    "slogan": "Slogan text",
    "category": "Hero Tagline",
    "recommendedPlacement": "Best placement location",
    "toneRating": "Tone description"
  }
]`;

    try {
      const generated = await generateAIJson<SloganCardData[]>({
        prompt: promptText,
        systemInstruction: "You are a world-class copywriter and advertising creative director.",
        temperature: 0.7,
      });

      if (Array.isArray(generated) && generated.length > 0) {
        setSlogans(generated);
        if (userId) {
          logUserActivity(userId, "Generated Slogans", "slogan-generator", product);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate slogans.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (sloganText: string, idx: number) => {
    await navigator.clipboard.writeText(sloganText);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
        <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20 flex items-center justify-center shrink-0">
          <Award className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Premium Slogan & Tagline Studio
          </h1>
          <p className="text-xs text-slate-400">
            Generate high-impact taglines for website headers, ad campaigns, and brand positionings.
          </p>
        </div>
      </div>

      {/* Input */}
      <div className="bg-[#0c0c0e] p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-8">
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Business or Product Description *
            </label>
            <input
              type="text"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              placeholder="e.g. AI-powered document generator for resumes, invoices, and business proposals"
              className="w-full px-3.5 py-2.5 bg-[#09090b] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Brand Tone
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#09090b] border border-slate-800 rounded-xl text-xs text-white focus:outline-none"
            >
              <option value="Inspiring & Visionary">Inspiring & Visionary</option>
              <option value="Short & Punchy">Short & Punchy</option>
              <option value="Executive & Premium">Executive & Premium</option>
              <option value="Clever & Witty">Clever & Witty</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !product.trim()}
          className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-xs rounded-xl transition shadow-lg shadow-blue-900/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Crafting Taglines..." : "Generate Premium Slogan Cards"}
        </button>

        {error && <div className="p-3 bg-rose-950/40 border border-rose-900 text-rose-300 text-xs rounded-lg">{error}</div>}
      </div>

      {/* SLOGAN CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {slogans.map((s, idx) => (
          <div
            key={idx}
            className="bg-[#0c0c0e] border border-slate-800 hover:border-blue-500/40 rounded-2xl p-6 transition shadow-xl space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 bg-blue-600/10 text-blue-400 border border-blue-500/30 text-[10px] uppercase font-bold rounded-lg tracking-wider">
                  {s.category}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">{s.toneRating}</span>
              </div>

              <h3 className="text-xl font-bold text-white leading-snug tracking-tight">
                "{s.slogan}"
              </h3>
            </div>

            <div className="pt-3 border-t border-slate-900 flex items-center justify-between text-xs">
              <span className="text-slate-400 text-[11px]">
                <span className="font-semibold text-slate-300">Best for:</span> {s.recommendedPlacement}
              </span>

              <button
                onClick={() => handleCopy(s.slogan, idx)}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-medium rounded-lg transition inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                {copiedIndex === idx ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedIndex === idx ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

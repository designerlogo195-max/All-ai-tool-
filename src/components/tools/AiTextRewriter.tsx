import React, { useState } from "react";
import { RefreshCw, Sparkles, Copy, Check, ArrowRight, FileText, BarChart3, Wand2 } from "lucide-react";
import { generateAIText } from "../../lib/ai";
import { logUserActivity } from "../../lib/activity";

interface Props {
  userId?: string;
}

export const AiTextRewriter: React.FC<Props> = ({ userId }) => {
  const [inputText, setInputText] = useState(
    "Our product is good and it helps businesses make documents faster. You can use it to write resumes and invoices. It saves a lot of time for people who are busy."
  );
  const [rewrittenText, setRewrittenText] = useState(
    "Empower your organization with our high-throughput AI document engine. Effortlessly craft recruiter-approved executive resumes, client-ready invoices, and corporate proposals in seconds—saving valuable engineering and operational hours every week."
  );
  const [selectedTone, setSelectedTone] = useState("Executive & Professional");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const tones = [
    "Executive & Professional",
    "Persuasive & High-Converting",
    "Concise & Direct",
    "Engaging & Creative",
    "Academic & Authoritative",
  ];

  const handleRewrite = async () => {
    if (!inputText.trim()) {
      setError("Please paste or type text to rewrite.");
      return;
    }
    setError(null);
    setLoading(true);

    const promptText = `Rewrite and elevate the following text. Tone: "${selectedTone}".
Original Text:
${inputText}

Provide only the polished, elevated rewritten text without introductory conversational meta-commentary.`;

    try {
      const result = await generateAIText({
        prompt: promptText,
        systemInstruction: "You are a master editor, executive communications consultant, and copywriter.",
        temperature: 0.6,
      });

      if (result) {
        setRewrittenText(result.trim());
        if (userId) {
          logUserActivity(userId, "Rewrote Text with AI", "ai-text-rewriter", selectedTone);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to rewrite text.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(rewrittenText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const inputWordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const outputWordCount = rewrittenText.trim() ? rewrittenText.trim().split(/\s+/).length : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
        <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20 flex items-center justify-center shrink-0">
          <RefreshCw className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            AI Document Rewriter & Text Enhancer
          </h1>
          <p className="text-xs text-slate-400">
            Elevate draft prose, simplify complex jargon, or transform tone with instant side-by-side diff comparison.
          </p>
        </div>
      </div>

      {/* Tone Switcher Toolbar */}
      <div className="bg-[#0c0c0e] p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Wand2 className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-semibold text-slate-300">Target Tone:</span>
          <div className="flex flex-wrap gap-1.5">
            {tones.map((t) => (
              <button
                key={t}
                onClick={() => setSelectedTone(t)}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition cursor-pointer ${
                  selectedTone === t
                    ? "bg-blue-600 text-white shadow-md shadow-blue-900/30"
                    : "bg-[#09090b] text-slate-400 hover:text-white border border-slate-800"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleRewrite}
          disabled={loading || !inputText.trim()}
          className="px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-xs rounded-xl transition shadow-lg shadow-blue-900/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Rewriting Text..." : "Transform Text"}
        </button>
      </div>

      {error && <div className="p-3 bg-rose-950/40 border border-rose-900 text-rose-300 text-xs rounded-lg">{error}</div>}

      {/* SIDE-BY-SIDE RICH WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Original Draft Input */}
        <div className="bg-[#0c0c0e] p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FileText className="w-4 h-4" /> Original Draft Text
              </span>
              <span className="text-[11px] font-mono text-slate-500">{inputWordCount} words</span>
            </div>

            <textarea
              rows={10}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste text or document paragraph here..."
              className="w-full bg-[#09090b] p-4 border border-slate-800 rounded-xl text-xs text-white leading-relaxed placeholder-slate-600 focus:outline-none focus:border-blue-500 font-sans resize-none"
            />
          </div>

          <p className="text-[11px] text-slate-500 italic">
            Tip: Select a target tone above and click Transform Text to reframe your message.
          </p>
        </div>

        {/* AI Elevated Output Canvas */}
        <div className="bg-[#0c0c0e] p-5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Polished & Rewritten Result
              </span>
              <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
                <span>{outputWordCount} words</span>
                <span className="text-emerald-400">+{Math.max(0, outputWordCount - inputWordCount)} delta</span>
              </div>
            </div>

            {/* Content Display Area */}
            <div className="w-full min-h-[240px] bg-slate-950 p-4 border border-slate-800 rounded-xl text-xs text-white leading-relaxed font-sans relative">
              <p className="whitespace-pre-line text-slate-200">{rewrittenText}</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] text-emerald-400 font-medium">
              ✓ Tone: {selectedTone}
            </span>

            <button
              onClick={handleCopy}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-xl transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied Text" : "Copy Polished Text"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

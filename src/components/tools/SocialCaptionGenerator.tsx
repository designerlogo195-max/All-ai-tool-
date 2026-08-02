import React, { useState } from "react";
import {
  Share2,
  Sparkles,
  Copy,
  Check,
  Heart,
  MessageCircle,
  Repeat,
  Send,
  Bookmark,
  Instagram,
  Linkedin,
  Twitter,
  Tag
} from "lucide-react";
import { generateAIJson } from "../../lib/ai";
import { logUserActivity } from "../../lib/activity";

interface Props {
  userId?: string;
}

export interface SocialPostData {
  platform: "instagram" | "linkedin" | "twitter";
  caption: string;
  hashtags: string[];
  callToAction: string;
  suggestedVisual: string;
  authorName: string;
  authorHandle: string;
}

const DEFAULT_POST: SocialPostData = {
  platform: "linkedin",
  caption:
    "🚀 Scaling modern SaaS applications requires more than just clean code — it requires automated document workflows and intelligent document engines.\n\nToday, we are thrilled to unveil our new visual AI document builder. Create ATS-friendly resumes, automated client invoices, and corporate letterheads in seconds.\n\nWhat document workflow takes your team the longest every week? Let's discuss in the comments below! 👇",
  hashtags: ["#SaaS", "#Productivity", "#ArtificialIntelligence", "#WebDevelopment", "#TechInnovation"],
  callToAction: "Try AI Studio Free → Link in Bio",
  suggestedVisual: "High-contrast screenshot or animated GIF demonstrating the live resume builder interface.",
  authorName: "Alex Rivera",
  authorHandle: "@alexrivera_dev",
};

export const SocialCaptionGenerator: React.FC<Props> = ({ userId }) => {
  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState<"instagram" | "linkedin" | "twitter">("linkedin");
  const [postData, setPostData] = useState<SocialPostData>(DEFAULT_POST);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("Please specify the post topic or product focus.");
      return;
    }
    setError(null);
    setLoading(true);

    const promptText = `Generate a high-engagement social media post for ${platform.toUpperCase()} in JSON format. Topic: "${topic}".
Return strictly valid JSON:
{
  "platform": "${platform}",
  "caption": "Full post text with line breaks and emojis",
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4"],
  "callToAction": "Link in bio / Comment below",
  "suggestedVisual": "Description of recommended photo or graphic",
  "authorName": "Brand / Author Name",
  "authorHandle": "@handle"
}`;

    try {
      const generated = await generateAIJson<SocialPostData>({
        prompt: promptText,
        systemInstruction: "You are a top viral social media manager and content creator.",
        temperature: 0.7,
      });

      if (generated && generated.caption) {
        setPostData(generated);
        if (userId) {
          logUserActivity(userId, "Generated Social Post", "social-caption-generator", platform);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate social media caption.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    const fullText = `${postData.caption}\n\n${postData.callToAction}\n\n${postData.hashtags.join(" ")}`;
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
        <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20 flex items-center justify-center shrink-0">
          <Share2 className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Social Media Post & Graphic Studio
          </h1>
          <p className="text-xs text-slate-400">
            Generate viral LinkedIn, Instagram, and Twitter/X posts rendered in authentic platform preview cards.
          </p>
        </div>
      </div>

      {/* Input */}
      <div className="bg-[#0c0c0e] p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-8">
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Post Topic or Announcement *
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Launching AI Resume & Invoice Generator with 1-click PDF download..."
              className="w-full px-3.5 py-2.5 bg-[#09090b] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Target Platform
            </label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPlatform("linkedin")}
                className={`flex-1 py-2 text-xs font-medium rounded-xl border flex items-center justify-center gap-1 cursor-pointer transition ${
                  platform === "linkedin"
                    ? "bg-blue-600 text-white border-blue-500"
                    : "bg-[#09090b] text-slate-400 border-slate-800 hover:text-white"
                }`}
              >
                <Linkedin className="w-3.5 h-3.5" /> LinkedIn
              </button>
              <button
                onClick={() => setPlatform("instagram")}
                className={`flex-1 py-2 text-xs font-medium rounded-xl border flex items-center justify-center gap-1 cursor-pointer transition ${
                  platform === "instagram"
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white border-pink-500"
                    : "bg-[#09090b] text-slate-400 border-slate-800 hover:text-white"
                }`}
              >
                <Instagram className="w-3.5 h-3.5" /> Instagram
              </button>
              <button
                onClick={() => setPlatform("twitter")}
                className={`flex-1 py-2 text-xs font-medium rounded-xl border flex items-center justify-center gap-1 cursor-pointer transition ${
                  platform === "twitter"
                    ? "bg-slate-700 text-white border-slate-600"
                    : "bg-[#09090b] text-slate-400 border-slate-800 hover:text-white"
                }`}
              >
                <Twitter className="w-3.5 h-3.5" /> Twitter/X
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={handleGenerate}
            disabled={loading || !topic.trim()}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-xs rounded-xl transition shadow-lg shadow-blue-900/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "Generating Post..." : "Generate Post & Card"}
          </button>

          <button
            onClick={handleCopy}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied Post!" : "Copy Post & Hashtags"}
          </button>
        </div>

        {error && <div className="p-3 bg-rose-950/40 border border-rose-900 text-rose-300 text-xs rounded-lg">{error}</div>}
      </div>

      {/* PLATFORM CARDS PREVIEW CANVAS */}
      <div className="flex justify-center bg-slate-950 p-6 rounded-2xl border border-slate-800">
        {/* LINKEDIN MOCKUP CARD */}
        {platform === "linkedin" && (
          <div className="w-full max-w-xl bg-white text-slate-900 rounded-xl border border-slate-200 shadow-xl overflow-hidden font-sans space-y-3 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-700 text-white flex items-center justify-center font-bold shrink-0">
                {postData.authorName.charAt(0)}
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900">{postData.authorName}</h3>
                <p className="text-[10px] text-slate-500">Product Engineering & Leadership &bull; 1h &bull; 🌐</p>
              </div>
            </div>

            <div className="text-xs text-slate-800 space-y-2 leading-relaxed whitespace-pre-line">
              {postData.caption}
            </div>

            <div className="flex flex-wrap gap-1 pt-1">
              {postData.hashtags.map((h, i) => (
                <span key={i} className="text-xs text-blue-700 font-semibold hover:underline">
                  {h}
                </span>
              ))}
            </div>

            {/* Visual Graphic Container */}
            <div className="h-48 rounded-lg bg-gradient-to-br from-blue-900 to-indigo-950 text-white p-4 flex flex-col justify-between relative overflow-hidden">
              <span className="text-[10px] uppercase tracking-widest text-blue-300 font-mono">
                SUGGESTED VISUAL ASSET
              </span>
              <p className="text-xs font-semibold text-slate-200">{postData.suggestedVisual}</p>
              <div className="text-right text-[10px] text-blue-400 font-bold">AI Studio Post Visual</div>
            </div>

            {/* Engagement Stats Bar */}
            <div className="pt-2 border-t border-slate-100 flex justify-between text-xs text-slate-500">
              <button className="flex items-center gap-1 hover:text-blue-600">
                <Heart className="w-4 h-4" /> 142 Likes
              </button>
              <button className="flex items-center gap-1 hover:text-blue-600">
                <MessageCircle className="w-4 h-4" /> 28 Comments
              </button>
              <button className="flex items-center gap-1 hover:text-blue-600">
                <Repeat className="w-4 h-4" /> 19 Reposts
              </button>
              <button className="flex items-center gap-1 hover:text-blue-600">
                <Send className="w-4 h-4" /> Send
              </button>
            </div>
          </div>
        )}

        {/* INSTAGRAM MOCKUP CARD */}
        {platform === "instagram" && (
          <div className="w-full max-w-md bg-white text-slate-900 rounded-xl border border-slate-200 shadow-xl overflow-hidden font-sans space-y-3 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center font-bold text-xs">
                  {postData.authorName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900">{postData.authorHandle}</h3>
                  <p className="text-[10px] text-slate-400">Original Audio</p>
                </div>
              </div>
            </div>

            {/* Image Placeholder */}
            <div className="aspect-square rounded-lg bg-gradient-to-br from-purple-900 via-indigo-900 to-slate-900 text-white p-6 flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase text-pink-400">INSTAGRAM IMAGE MOCKUP</span>
              <p className="text-sm font-bold text-slate-100 leading-snug">{postData.suggestedVisual}</p>
              <div className="text-[10px] text-slate-400 font-mono">1080 x 1080 px</div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between items-center text-slate-800">
              <div className="flex items-center gap-3">
                <Heart className="w-5 h-5 hover:text-rose-500 cursor-pointer" />
                <MessageCircle className="w-5 h-5 cursor-pointer" />
                <Send className="w-5 h-5 cursor-pointer" />
              </div>
              <Bookmark className="w-5 h-5 cursor-pointer" />
            </div>

            <div className="text-xs text-slate-900 space-y-1">
              <p className="font-bold">482 likes</p>
              <p className="whitespace-pre-line text-slate-800">
                <span className="font-bold mr-1">{postData.authorHandle}</span>
                {postData.caption}
              </p>
              <div className="text-blue-600 font-medium">{postData.hashtags.join(" ")}</div>
            </div>
          </div>
        )}

        {/* TWITTER / X CARD */}
        {platform === "twitter" && (
          <div className="w-full max-w-md bg-[#09090b] text-white rounded-xl border border-slate-800 shadow-xl p-4 font-sans space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold shrink-0">
                {postData.authorName.charAt(0)}
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">{postData.authorName}</h3>
                <p className="text-[11px] text-slate-400">{postData.authorHandle}</p>
              </div>
            </div>

            <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">
              {postData.caption}
            </p>

            <div className="text-blue-400 text-xs font-medium">{postData.hashtags.join(" ")}</div>

            <div className="pt-2 border-t border-slate-800 flex justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" /> 14</span>
              <span className="flex items-center gap-1"><Repeat className="w-3.5 h-3.5" /> 32</span>
              <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> 189</span>
              <span className="flex items-center gap-1"><Bookmark className="w-3.5 h-3.5" /> 45</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

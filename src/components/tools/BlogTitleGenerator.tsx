import React, { useState } from "react";
import { Heading } from "lucide-react";
import { ToolWrapper } from "../ToolWrapper";
import { generateAIText } from "../../lib/ai";
import { logUserActivity } from "../../lib/activity";

interface Props {
  userId?: string;
}

export const BlogTitleGenerator: React.FC<Props> = ({ userId }) => {
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [style, setStyle] = useState("High-CTR Listicles & How-To");

  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!topic) {
      setError("Please specify the Blog Topic.");
      return;
    }
    setError(null);
    setLoading(true);

    const prompt = `Generate 10 magnetic, click-worthy blog title ideas.
Topic: ${topic}
Target Audience: ${audience || "General Business & Tech Readers"}
Style Preference: ${style}

For each title option, provide:
- The Headline
- Target Hook (e.g. Curiosity, How-To, Data-backed)
- Predicted CTR Score (e.g. 94/100) and brief rationale why it works.`;

    try {
      const res = await generateAIText({
        prompt,
        systemInstruction: "You are a viral content strategist and SEO editor.",
        temperature: 0.8,
      });
      setOutput(res);
      if (userId) {
        logUserActivity(userId, "Generated Blog Titles", "blog-title-generator", topic);
      }
    } catch (err: any) {
      setError(err.message || "Failed to generate blog titles.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setTopic("");
    setAudience("");
    setOutput("");
    setError(null);
  };

  return (
    <ToolWrapper
      title="Blog Title Generator"
      description="Generate 10 high-CTR blog headline ideas optimized for search engines and social sharing."
      icon={<Heading className="w-6 h-6" />}
      userId={userId}
      toolId="blog-title-generator"
      output={output}
      loading={loading}
      error={error}
      onGenerate={handleGenerate}
      onClear={handleClear}
      generateLabel="Generate Headline Ideas"
      downloadFileName="Blog_Titles.pdf"
    >
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">
          Blog Topic / Subject *
        </label>
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. How artificial intelligence is transforming small business accounting"
          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">
          Target Readers / Audience
        </label>
        <input
          type="text"
          value={audience}
          onChange={(e) => setAudience(e.target.value)}
          placeholder="e.g. Startup founders, CPA accountants, agency owners"
          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">
          Headline Style
        </label>
        <select
          value={style}
          onChange={(e) => setStyle(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
        >
          <option value="High-CTR Listicles & How-To">High-CTR Listicles & How-To Guides</option>
          <option value="Curiosity & Thought Leadership">Curiosity & Thought Leadership</option>
          <option value="Data-Driven & Case Study">Data-Driven & Case Study</option>
          <option value="Contrarian & Mistakes to Avoid">Contrarian & Mistakes to Avoid</option>
        </select>
      </div>
    </ToolWrapper>
  );
};

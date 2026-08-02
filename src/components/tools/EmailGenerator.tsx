import React, { useState } from "react";
import { Mail, Sparkles, Copy, Check, Send, User, Paperclip, Star, Archive, MoreVertical } from "lucide-react";
import { generateAIJson } from "../../lib/ai";
import { logUserActivity } from "../../lib/activity";

interface Props {
  userId?: string;
}

export interface EmailData {
  subject: string;
  preheader: string;
  senderName: string;
  senderEmail: string;
  recipientName: string;
  emailCategory: string;
  bodyParagraphs: string[];
  callToActionText: string;
  callToActionButton: string;
  signoff: string;
}

const DEFAULT_EMAIL: EmailData = {
  subject: "Exclusive Preview: Accelerate Your Product Workflow with AI Studio",
  preheader: "Unlock automated document generators, executive resumes, and branding tools...",
  senderName: "Sarah Jenkins",
  senderEmail: "sarah.jenkins@enterprise-ai.io",
  recipientName: "Alex Rivera",
  emailCategory: "Product Announcement & Onboarding",
  bodyParagraphs: [
    "Hi Alex,",
    "Thank you for being one of our valued early adopters! Over the past few months, our engineering team has been building a comprehensive suite of AI business tools designed to streamline document generation, executive resumes, and branding campaigns.",
    "We are thrilled to give you priority access to our new visual document studio. With real-time PDF exports, Canva-grade editing, and ATS resume templates, your team can produce board-ready documents in a fraction of the time."
  ],
  callToActionText: "Ready to test the new features on your upcoming project?",
  callToActionButton: "Explore AI Studio Features →",
  signoff: "Best regards,\nSarah Jenkins\nHead of Product Communications | AI Studio"
};

export const EmailGenerator: React.FC<Props> = ({ userId }) => {
  const [purpose, setPurpose] = useState("");
  const [tone, setTone] = useState("Professional & Warm");
  const [emailData, setEmailData] = useState<EmailData>(DEFAULT_EMAIL);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedSubject, setCopiedSubject] = useState(false);
  const [copiedBody, setCopiedBody] = useState(false);
  const [simulatedSend, setSimulatedSend] = useState(false);

  const handleGenerate = async () => {
    if (!purpose.trim()) {
      setError("Please describe the purpose or topic of the email.");
      return;
    }
    setError(null);
    setLoading(true);

    const promptText = `Generate a high-converting, professional email in JSON format based on: "${purpose}". Desired Tone: "${tone}".
Return strictly valid JSON:
{
  "subject": "Catchy Subject Line",
  "preheader": "Engaging 1-line preheader snippet",
  "senderName": "Sender Name",
  "senderEmail": "sender@company.com",
  "recipientName": "Recipient Name",
  "emailCategory": "Email Category",
  "bodyParagraphs": ["Greeting line", "Core message paragraph 1", "Value proposition paragraph 2"],
  "callToActionText": "Closing prompt",
  "callToActionButton": "Call To Action Button Text",
  "signoff": "Best regards,\\nSender Name\\nTitle"
}`;

    try {
      const generated = await generateAIJson<EmailData>({
        prompt: promptText,
        systemInstruction: "You are a master email copywriter and marketing director.",
        temperature: 0.6,
      });

      if (generated && generated.subject) {
        setEmailData(generated);
        if (userId) {
          logUserActivity(userId, "Generated Email", "email-generator", generated.subject);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate email.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopySubject = async () => {
    await navigator.clipboard.writeText(emailData.subject);
    setCopiedSubject(true);
    setTimeout(() => setCopiedSubject(false), 2000);
  };

  const handleCopyBody = async () => {
    const fullText = `Subject: ${emailData.subject}\n\n${emailData.bodyParagraphs.join("\n\n")}\n\n[${emailData.callToActionButton}]\n\n${emailData.signoff}`;
    await navigator.clipboard.writeText(fullText);
    setCopiedBody(true);
    setTimeout(() => setCopiedBody(false), 2000);
  };

  const handleSendSimulated = () => {
    setSimulatedSend(true);
    setTimeout(() => setSimulatedSend(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
        <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20 flex items-center justify-center shrink-0">
          <Mail className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            AI Email Client & Copy Studio
          </h1>
          <p className="text-xs text-slate-400">
            Generate high-converting sales, onboarding, and executive email copy rendered inside an authentic email client.
          </p>
        </div>
      </div>

      {/* Generator Prompt Box */}
      <div className="bg-[#0c0c0e] p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-8">
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Email Purpose & Goal *
            </label>
            <input
              type="text"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g. Cold outreach to VP of Sales proposing AI document automation tool..."
              className="w-full px-3.5 py-2.5 bg-[#09090b] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Tone & Style
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#09090b] border border-slate-800 rounded-xl text-xs text-white focus:outline-none"
            >
              <option value="Professional & Warm">Professional & Warm</option>
              <option value="Executive & Direct">Executive & Direct</option>
              <option value="Persuasive Sales">Persuasive Sales</option>
              <option value="Casual & Friendly">Casual & Friendly</option>
              <option value="Urgent / Follow-up">Urgent / Follow-up</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !purpose.trim()}
          className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-xs rounded-xl transition shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Writing Email..." : "Generate AI Email Copy"}
        </button>

        {error && <div className="p-3 bg-rose-950/40 border border-rose-900 text-rose-300 text-xs rounded-lg">{error}</div>}
      </div>

      {/* EMAIL CLIENT MOCKUP WINDOW */}
      <div className="bg-[#0c0c0e] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl space-y-0">
        {/* Email Client Top Window Bar */}
        <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-rose-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <span className="text-xs text-slate-400 font-medium ml-2">Inbox &bull; AI Email Client</span>
          </div>

          <div className="flex items-center gap-2 text-slate-400">
            <Archive className="w-4 h-4 hover:text-white cursor-pointer" />
            <Star className="w-4 h-4 hover:text-amber-400 cursor-pointer" />
            <MoreVertical className="w-4 h-4 hover:text-white cursor-pointer" />
          </div>
        </div>

        {/* Action Controls Bar */}
        <div className="p-4 bg-[#09090b] border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopySubject}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedSubject ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedSubject ? "Copied Subject" : "Copy Subject Line"}
            </button>

            <button
              onClick={handleCopyBody}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedBody ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedBody ? "Copied Body Text" : "Copy Complete Email"}
            </button>
          </div>

          <button
            onClick={handleSendSimulated}
            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" /> {simulatedSend ? "Test Email Sent!" : "Send Test Dispatch"}
          </button>
        </div>

        {/* Email Header Info */}
        <div className="p-6 bg-[#0c0c0e] space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400">
              {emailData.emailCategory}
            </span>
            <h2 className="text-xl font-bold text-white tracking-tight">{emailData.subject}</h2>
            <p className="text-xs text-slate-400">{emailData.preheader}</p>
          </div>

          {/* Sender & Recipient Header */}
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                {emailData.senderName.charAt(0)}
              </div>
              <div>
                <p className="text-xs font-bold text-white">{emailData.senderName}</p>
                <p className="text-[11px] text-slate-400">{emailData.senderEmail}</p>
              </div>
            </div>

            <div className="text-right text-[11px] text-slate-400">
              <p>To: <span className="text-slate-200 font-medium">{emailData.recipientName}</span></p>
              <p className="font-mono text-[10px] text-slate-500">Today, 9:42 AM</p>
            </div>
          </div>

          {/* Email Body Canvas */}
          <div className="p-6 bg-white rounded-xl text-slate-900 space-y-4 text-xs leading-relaxed font-sans shadow-inner">
            {emailData.bodyParagraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}

            {emailData.callToActionText && (
              <div className="pt-2">
                <p className="font-semibold text-slate-800 mb-3">{emailData.callToActionText}</p>
                <a
                  href="#cta"
                  onClick={(e) => e.preventDefault()}
                  className="inline-block px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition shadow-md"
                >
                  {emailData.callToActionButton}
                </a>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200">
              <p className="whitespace-pre-line text-slate-700 font-medium">{emailData.signoff}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

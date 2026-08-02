import React, { useEffect, useState } from "react";
import { UserProfile, UserActivity, SavedDocument } from "../types";
import { getUserActivities, getUserSavedDocuments, deleteUserDocument } from "../lib/activity";
import {
  User,
  Mail,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Bookmark,
  Sparkles,
  ArrowRight,
  Trash2,
  Copy,
  Check,
  FileText,
  Calendar,
  Layers,
  Crown,
  Zap,
  CreditCard,
  Lock,
} from "lucide-react";

interface DashboardProps {
  user: UserProfile;
  onSelectTool: (toolId: string) => void;
  onNavigateToTools: () => void;
  onOpenUpgradeModal: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  user,
  onSelectTool,
  onNavigateToTools,
  onOpenUpgradeModal,
}) => {
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [savedDocs, setSavedDocs] = useState<SavedDocument[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [loadingDocs, setLoadingDocs] = useState(true);

  const [selectedDoc, setSelectedDoc] = useState<SavedDocument | null>(null);
  const [copied, setCopied] = useState(false);

  const isPremium = user.plan === "premium" || user.plan === "Premium Plan";
  const genCount = user.generationCount || 0;

  useEffect(() => {
    if (user.uid) {
      loadUserData();
    }
  }, [user.uid]);

  const loadUserData = async () => {
    setLoadingActivities(true);
    setLoadingDocs(true);

    const [acts, docs] = await Promise.all([
      getUserActivities(user.uid),
      getUserSavedDocuments(user.uid),
    ]);

    setActivities(acts);
    setSavedDocs(docs);
    setLoadingActivities(false);
    setLoadingDocs(false);
  };

  const handleDeleteDoc = async (docId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const success = await deleteUserDocument(user.uid, docId);
    if (success) {
      setSavedDocs((prev) => prev.filter((d) => d.id !== docId));
      if (selectedDoc?.id === docId) {
        setSelectedDoc(null);
      }
    }
  };

  const handleCopyDocContent = async () => {
    if (!selectedDoc) return;
    await navigator.clipboard.writeText(selectedDoc.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16">
      {/* Welcome Banner & Profile Overview */}
      <div className="bg-gradient-to-r from-[#0c0c0e] via-slate-900 to-[#0c0c0e] border border-slate-800 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <img
              src={
                user.photoURL ||
                `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                  user.displayName || user.email || "User"
                )}`
              }
              alt="Avatar"
              className="w-16 h-16 rounded-xl object-cover border-2 border-blue-500/30 bg-slate-800 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight">{user.displayName || "Subscriber"}</h1>
                <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold border ${
                  isPremium
                    ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                    : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                }`}>
                  {isPremium ? "⭐ Premium Member" : "Free Plan"}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-500" /> {user.email}
              </p>
              <div className="mt-2 flex items-center gap-2">
                {user.emailVerified ? (
                  <span className="text-[11px] text-emerald-400 bg-emerald-950/60 border border-emerald-900/80 px-2 py-0.5 rounded-md flex items-center gap-1 font-medium">
                    <ShieldCheck className="w-3 h-3" /> Verified Account
                  </span>
                ) : (
                  <span className="text-[11px] text-amber-400 bg-amber-950/60 border border-amber-900/80 px-2 py-0.5 rounded-md flex items-center gap-1 font-medium">
                    <ShieldAlert className="w-3 h-3" /> Unverified Email
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!isPremium && (
              <button
                onClick={onOpenUpgradeModal}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-sm rounded-xl transition shadow-lg shadow-amber-500/20 inline-flex items-center gap-2 cursor-pointer"
              >
                <Crown className="w-4 h-4 fill-slate-950" /> Upgrade to Premium
              </button>
            )}

            <button
              onClick={onNavigateToTools}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-sm rounded-xl transition shadow-lg shadow-blue-900/20 inline-flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Launch AI Tools <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Subscription & Usage Status Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-bold text-white">AI Usage & Free Limit Status</h2>
            </div>
            <span className="text-xs text-slate-400">
              {isPremium ? "Unlimited Access" : `${genCount}/2 Free Used`}
            </span>
          </div>

          <div className="mt-4">
            {isPremium ? (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs space-y-1">
                <p className="font-bold text-sm flex items-center gap-1.5">
                  <Crown className="w-4 h-4 text-amber-400" /> Unlimited Premium Membership Active
                </p>
                <p className="text-slate-300">
                  You have unlimited AI generations, PDF downloads, DOCX exports, and priority processing.
                </p>
                {user.premiumExpiresAt && (
                  <p className="text-[11px] text-amber-400/80 font-mono mt-1">
                    Valid until: {new Date(user.premiumExpiresAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-300">Free AI Generations Used</span>
                  <span className={genCount >= 2 ? "text-red-400 font-bold" : "text-blue-400"}>
                    {genCount} of 2 Used
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`h-full transition-all duration-300 ${
                      genCount >= 2 ? "bg-red-500" : "bg-blue-500"
                    }`}
                    style={{ width: `${Math.min(100, (genCount / 2) * 100)}%` }}
                  />
                </div>
                {genCount >= 2 ? (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center justify-between">
                    <span>Free generation limit reached. Upgrade to Premium for unlimited access.</span>
                    <button
                      onClick={onOpenUpgradeModal}
                      className="px-3 py-1 bg-red-500 text-white rounded-lg font-bold text-xs shrink-0 hover:bg-red-600 transition"
                    >
                      Upgrade (PKR 2,000)
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    You have <strong>{2 - genCount} free generation{2 - genCount === 1 ? "" : "s"}</strong> remaining.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Upgrade Banner Card */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-950/40 via-indigo-950/30 to-slate-900 border border-blue-500/30 flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">UPGRADE TO PREMIUM</span>
            <h3 className="text-lg font-bold text-white mt-1">PKR 2,000 / month</h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Unlock unlimited AI generations, PDF & DOCX exports, and premium templates for 30 days.
            </p>
          </div>

          <button
            onClick={onOpenUpgradeModal}
            className="mt-4 w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-600/30 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Crown className="w-4 h-4 text-amber-300" /> Unlock Unlimited Access
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Saved Documents Section */}
        <div className="lg:col-span-7 bg-[#0c0c0e] p-6 rounded-2xl border border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-blue-400" />
                <h2 className="text-base font-bold text-white">Saved Documents</h2>
              </div>
              <span className="text-xs text-slate-400">{savedDocs.length} items</span>
            </div>

            {loadingDocs ? (
              <div className="py-12 text-center text-xs text-slate-400">Loading saved documents...</div>
            ) : savedDocs.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-sm font-medium">
                No saved documents yet.
              </div>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {savedDocs.map((docItem) => (
                  <div
                    key={docItem.id}
                    onClick={() => setSelectedDoc(docItem)}
                    className={`p-4 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                      selectedDoc?.id === docItem.id
                        ? "bg-blue-950/40 border-blue-500/50"
                        : "bg-slate-900 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-slate-200 truncate">
                          {docItem.title}
                        </h3>
                        <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3" />
                          {new Date(docItem.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={(e) => handleDeleteDoc(docItem.id!, e)}
                      className="p-2 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-rose-950/40 transition shrink-0 cursor-pointer"
                      title="Delete document"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="lg:col-span-5 bg-[#0c0c0e] p-6 rounded-2xl border border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-400" />
                <h2 className="text-base font-bold text-white">Recent Activity</h2>
              </div>
            </div>

            {loadingActivities ? (
              <div className="py-12 text-center text-xs text-slate-400">Loading activity...</div>
            ) : activities.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-sm font-medium">
                No activity recorded.
              </div>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {activities.map((act) => (
                  <div
                    key={act.id}
                    className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex items-start gap-3 text-xs"
                  >
                    <div className="p-2 bg-slate-800 text-slate-300 rounded-lg mt-0.5 shrink-0">
                      <Layers className="w-3.5 h-3.5 text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-200 truncate">{act.action}</p>
                      {act.details && <p className="text-slate-400 truncate">{act.details}</p>}
                      <span className="text-[10px] text-slate-500 mt-1 block">
                        {new Date(act.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Selected Document Viewer Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0c0c0e] border border-slate-800 rounded-2xl p-6 w-full max-w-2xl max-h-[85vh] flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-lg font-bold text-white truncate">{selectedDoc.title}</h3>
                <button
                  onClick={() => setSelectedDoc(null)}
                  className="text-slate-400 hover:text-white text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-800 cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="mt-4 p-4 bg-[#09090b] rounded-xl border border-slate-800 text-xs font-sans text-slate-200 whitespace-pre-wrap max-h-[45vh] overflow-y-auto leading-relaxed">
                {selectedDoc.content}
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-3 border-t border-slate-800 mt-4">
              <button
                onClick={handleCopyDocContent}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy Document Text"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from "react";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { auth, db } from "./lib/firebase";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { UserProfile, ToolCategory } from "./types";

import { AuthView } from "./components/AuthView";
import { Navbar } from "./components/Navbar";
import { Dashboard } from "./components/Dashboard";
import { ToolCatalog } from "./components/ToolCatalog";
import { UpgradeModal } from "./components/UpgradeModal";
import { AdminPaymentsView } from "./components/AdminPaymentsView";

// 15 Tool Imports
import { ResumeGenerator } from "./components/tools/ResumeGenerator";
import { CoverLetterGenerator } from "./components/tools/CoverLetterGenerator";
import { BusinessLetterGenerator } from "./components/tools/BusinessLetterGenerator";
import { InvoiceGenerator } from "./components/tools/InvoiceGenerator";
import { QrCodeGenerator } from "./components/tools/QrCodeGenerator";
import { PdfTools } from "./components/tools/PdfTools";
import { BackgroundRemover } from "./components/tools/BackgroundRemover";
import { SeoMetaGenerator } from "./components/tools/SeoMetaGenerator";
import { BlogTitleGenerator } from "./components/tools/BlogTitleGenerator";
import { BusinessNameGenerator } from "./components/tools/BusinessNameGenerator";
import { SloganGenerator } from "./components/tools/SloganGenerator";
import { ProductDescriptionGenerator } from "./components/tools/ProductDescriptionGenerator";
import { EmailGenerator } from "./components/tools/EmailGenerator";
import { SocialCaptionGenerator } from "./components/tools/SocialCaptionGenerator";
import { AiTextRewriter } from "./components/tools/AiTextRewriter";

import { ArrowLeft, Loader2 } from "lucide-react";

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Navigation & Upgrade Modal State
  const [currentView, setCurrentView] = useState<string>("dashboard");
  const [activeCategory, setActiveCategory] = useState<ToolCategory>("all");
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [paymentSuccessToast, setPaymentSuccessToast] = useState(false);

  // Handle URL payment success query param
  useEffect(() => {
    if (window.location.search.includes("payment=success")) {
      setPaymentSuccessToast(true);
      window.history.replaceState({}, document.title, window.location.pathname);
      const timer = setTimeout(() => setPaymentSuccessToast(false), 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  // Listen to Global Error Events to catch FREE_LIMIT_REACHED and show Upgrade Modal
  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const err = event.reason;
      if (err && (err.code === "FREE_LIMIT_REACHED" || String(err.message).includes("FREE_LIMIT_REACHED"))) {
        setUpgradeModalOpen(true);
      }
    };

    window.addEventListener("unhandledrejection", handleUnhandledRejection);
    return () => window.removeEventListener("unhandledrejection", handleUnhandledRejection);
  }, []);

  // Fetch / Sync User Profile from Firestore Real-time
  useEffect(() => {
    let docUnsub: (() => void) | null = null;

    const authUnsub = onAuthStateChanged(auth, async (user: FirebaseUser | null) => {
      if (user) {
        // Fallback user state immediately set if network is slow
        setCurrentUser((prev) => prev || {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || user.email?.split("@")[0] || "Subscriber",
          photoURL: user.photoURL,
          emailVerified: user.emailVerified,
          plan: "free",
          generationCount: 0,
        });

        const docRef = doc(db, "users", user.uid);
        docUnsub = onSnapshot(docRef, (docSnap) => {
          let plan = "free";
          let generationCount = 0;
          let premiumActivatedAt: string | undefined = undefined;
          let premiumExpiresAt: string | undefined = undefined;

          if (docSnap.exists()) {
            const data = docSnap.data();
            plan = data.plan || "free";
            generationCount = data.generationCount || 0;
            premiumActivatedAt = data.premiumActivatedAt;
            premiumExpiresAt = data.premiumExpiresAt;

            // Auto-check 30-day Premium Expiry on client
            if ((plan === "premium" || plan === "Premium Plan") && premiumExpiresAt) {
              if (new Date() > new Date(premiumExpiresAt)) {
                plan = "free";
              }
            }
          }

          setCurrentUser({
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || user.email?.split("@")[0] || "Subscriber",
            photoURL: user.photoURL,
            emailVerified: user.emailVerified,
            plan: plan,
            generationCount: generationCount,
            premiumActivatedAt: premiumActivatedAt,
            premiumExpiresAt: premiumExpiresAt,
          });
          setAuthLoading(false);
        }, (err) => {
          console.warn("User doc snapshot error:", err);
          setCurrentUser({
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || user.email?.split("@")[0] || "Subscriber",
            photoURL: user.photoURL,
            emailVerified: user.emailVerified,
            plan: "free",
            generationCount: 0,
          });
          setAuthLoading(false);
        });

        // Safety fallback timer if Firestore takes > 1 font load interval
        setTimeout(() => {
          setAuthLoading(false);
        }, 1200);
      } else {
        if (docUnsub) docUnsub();
        setCurrentUser(null);
        setAuthLoading(false);
      }
    });

    return () => {
      authUnsub();
      if (docUnsub) docUnsub();
    };
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          <p className="text-xs font-mono">Loading authentication session...</p>
        </div>
      </div>
    );
  }

  // Guard: Redirect unauthenticated users to Login/AuthView
  if (!currentUser) {
    return <AuthView />;
  }

  const handleSelectTool = (toolId: string) => {
    // Check if free user reached generation limit (2 uses)
    const isPremium = currentUser.plan === "premium" || currentUser.plan === "Premium Plan";
    if (!isPremium && (currentUser.generationCount || 0) >= 2) {
      setUpgradeModalOpen(true);
      return;
    }
    setSelectedToolId(toolId);
    setCurrentView("activeTool");
  };

  const renderActiveTool = () => {
    switch (selectedToolId) {
      case "resume-generator":
        return <ResumeGenerator userId={currentUser.uid} />;
      case "cover-letter-generator":
        return <CoverLetterGenerator userId={currentUser.uid} />;
      case "business-letter-generator":
        return <BusinessLetterGenerator userId={currentUser.uid} />;
      case "invoice-generator":
        return <InvoiceGenerator userId={currentUser.uid} />;
      case "qr-code-generator":
        return <QrCodeGenerator userId={currentUser.uid} />;
      case "pdf-tools":
        return <PdfTools userId={currentUser.uid} />;
      case "background-remover":
        return <BackgroundRemover userId={currentUser.uid} />;
      case "seo-meta-generator":
        return <SeoMetaGenerator userId={currentUser.uid} />;
      case "blog-title-generator":
        return <BlogTitleGenerator userId={currentUser.uid} />;
      case "business-name-generator":
        return <BusinessNameGenerator userId={currentUser.uid} />;
      case "slogan-generator":
        return <SloganGenerator userId={currentUser.uid} />;
      case "product-description-generator":
        return <ProductDescriptionGenerator userId={currentUser.uid} />;
      case "email-generator":
        return <EmailGenerator userId={currentUser.uid} />;
      case "social-caption-generator":
        return <SocialCaptionGenerator userId={currentUser.uid} />;
      case "ai-text-rewriter":
        return <AiTextRewriter userId={currentUser.uid} />;
      default:
        return <ToolCatalog activeCategory={activeCategory} onSelectCategory={setActiveCategory} onSelectTool={handleSelectTool} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-slate-200 font-sans selection:bg-blue-600 selection:text-white">
      <Navbar
        user={currentUser}
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          if (view !== "activeTool") setSelectedToolId(null);
        }}
        activeCategory={activeCategory}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          setCurrentView("tools");
          setSelectedToolId(null);
        }}
        onOpenUpgradeModal={() => setUpgradeModalOpen(true)}
      />

      {paymentSuccessToast && (
        <div className="bg-emerald-500/10 border-b border-emerald-500/20 text-emerald-400 py-3 px-4 text-center text-xs font-semibold flex items-center justify-center gap-2">
          <span>⭐ Payment Verified! Premium subscription activated for 30 days.</span>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
        {currentView === "activeTool" && (
          <button
            onClick={() => {
              setCurrentView("tools");
              setSelectedToolId(null);
            }}
            className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-blue-400 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Tools Directory
          </button>
        )}

        {currentView === "dashboard" && (
          <Dashboard
            user={currentUser}
            onSelectTool={handleSelectTool}
            onNavigateToTools={() => {
              setCurrentView("tools");
              setSelectedToolId(null);
            }}
            onOpenUpgradeModal={() => setUpgradeModalOpen(true)}
          />
        )}

        {currentView === "tools" && (
          <ToolCatalog
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            onSelectTool={handleSelectTool}
          />
        )}

        {currentView === "admin-payments" && (
          <AdminPaymentsView
            currentUser={currentUser}
            onBack={() => setCurrentView("dashboard")}
          />
        )}

        {currentView === "activeTool" && renderActiveTool()}
      </main>

      {/* Freemium Upgrade Dialog */}
      <UpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        userId={currentUser.uid}
        userEmail={currentUser.email || undefined}
        userName={currentUser.displayName || undefined}
      />
    </div>
  );
}

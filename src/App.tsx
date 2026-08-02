import React, { useState, useEffect } from "react";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { auth, db } from "./lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { UserProfile, ToolCategory } from "./types";

import { AuthView } from "./components/AuthView";
import { Navbar } from "./components/Navbar";
import { Dashboard } from "./components/Dashboard";
import { ToolCatalog } from "./components/ToolCatalog";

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

  // Navigation State
  const [currentView, setCurrentView] = useState<string>("dashboard");
  const [activeCategory, setActiveCategory] = useState<ToolCategory>("all");
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user: FirebaseUser | null) => {
      if (user) {
        // Fetch user document from Firestore if available
        let plan = "Free Plan";
        try {
          const docRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            plan = docSnap.data().plan || "Free Plan";
          }
        } catch (err) {
          console.warn("User doc fetch warning:", err);
        }

        setCurrentUser({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || user.email?.split("@")[0] || "User",
          photoURL: user.photoURL,
          emailVerified: user.emailVerified,
          plan: plan,
        });
      } else {
        setCurrentUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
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
      />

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
          />
        )}

        {currentView === "tools" && (
          <ToolCatalog
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            onSelectTool={handleSelectTool}
          />
        )}

        {currentView === "activeTool" && renderActiveTool()}
      </main>
    </div>
  );
}

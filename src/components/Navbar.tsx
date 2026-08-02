import React, { useState } from "react";
import { UserProfile, ToolCategory } from "../types";
import { auth } from "../lib/firebase";
import { sendEmailVerification } from "firebase/auth";
import {
  Sparkles,
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  ShieldAlert,
  ChevronDown,
  Layers,
  Crown,
  CreditCard,
  CheckCircle,
  Zap,
} from "lucide-react";

interface NavbarProps {
  user: UserProfile | null;
  currentView: string;
  onNavigate: (view: string) => void;
  activeCategory: ToolCategory;
  onSelectCategory: (cat: ToolCategory) => void;
  onOpenUpgradeModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  currentView,
  onNavigate,
  activeCategory,
  onSelectCategory,
  onOpenUpgradeModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleLogout = () => {
    auth.signOut();
  };

  const handleSendVerification = async () => {
    if (auth.currentUser) {
      try {
        await sendEmailVerification(auth.currentUser);
        setVerificationSent(true);
        setTimeout(() => setVerificationSent(false), 4000);
      } catch (err) {
        console.error("Verification email send error:", err);
      }
    }
  };

  const isPremium = user?.plan === "premium" || user?.plan === "Premium Plan";
  const genCount = user?.generationCount || 0;
  const userEmail = user?.email || "";

  return (
    <header className="sticky top-0 z-50 bg-[#09090b]/95 backdrop-blur-md border-b border-slate-800 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate("dashboard")}>
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-600/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white block leading-none">
              AI Business Toolkit
            </span>
            <span className="text-[10px] text-blue-500 font-medium uppercase tracking-widest">SaaS Enterprise</span>
          </div>
        </div>

        {/* Desktop Category Navigation */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#0c0c0e] p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => {
              onNavigate("tools");
              onSelectCategory("all");
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition cursor-pointer ${
              currentView === "tools" && activeCategory === "all"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            All Tools
          </button>
          <button
            onClick={() => {
              onNavigate("tools");
              onSelectCategory("content");
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition cursor-pointer ${
              currentView === "tools" && activeCategory === "content"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Content
          </button>
          <button
            onClick={() => {
              onNavigate("tools");
              onSelectCategory("business");
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition cursor-pointer ${
              currentView === "tools" && activeCategory === "business"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Business & Invoices
          </button>
          <button
            onClick={() => {
              onNavigate("tools");
              onSelectCategory("design");
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition cursor-pointer ${
              currentView === "tools" && activeCategory === "design"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Design
          </button>
          <button
            onClick={() => {
              onNavigate("tools");
              onSelectCategory("marketing");
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition cursor-pointer ${
              currentView === "tools" && activeCategory === "marketing"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            SEO
          </button>
        </nav>

        {/* User Profile Controls & Actions */}
        <div className="hidden md:flex items-center gap-3">
          {/* Generation Limit / Premium Badge Status */}
          {isPremium ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold">
              <Crown className="w-3.5 h-3.5" /> ⭐ PREMIUM
            </div>
          ) : (
            <div
              onClick={onOpenUpgradeModal}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300 hover:border-blue-500/50 cursor-pointer transition"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Free: <strong className="text-white">{genCount}/2</strong> used</span>
            </div>
          )}

          {/* Upgrade Button */}
          {!isPremium && (
            <button
              onClick={onOpenUpgradeModal}
              className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-md shadow-blue-600/20 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5 text-amber-300" /> Upgrade Now
            </button>
          )}

          {/* Admin Panel Button */}
          <button
            onClick={() => onNavigate("admin-payments")}
            className={`px-3 py-1.5 text-xs font-medium rounded-xl border transition flex items-center gap-1.5 cursor-pointer ${
              currentView === "admin-payments"
                ? "bg-purple-600/10 text-purple-400 border-purple-500/30 font-bold"
                : "bg-[#0c0c0e] text-slate-300 border-slate-800 hover:bg-slate-800"
            }`}
            title="Admin Control Panel"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
            Admin Panel
          </button>

          <button
            onClick={() => onNavigate("dashboard")}
            className={`px-3 py-1.5 text-xs font-medium rounded-xl border transition flex items-center gap-1.5 cursor-pointer ${
              currentView === "dashboard"
                ? "bg-blue-600/10 text-blue-400 border-blue-500/30"
                : "bg-[#0c0c0e] text-slate-300 border-slate-800 hover:bg-slate-800"
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-blue-400" />
            Dashboard
          </button>

          {/* User Profile Dropdown */}
          {user && (
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2.5 p-1.5 pr-3 bg-[#0c0c0e] hover:bg-slate-800 rounded-xl border border-slate-800 transition cursor-pointer"
              >
                <img
                  src={
                    user.photoURL ||
                    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                      user.displayName || user.email || "User"
                    )}`
                  }
                  alt="Profile"
                  className="w-8 h-8 rounded-lg object-cover border border-slate-700 bg-slate-800"
                />
                <div className="text-left">
                  <span className="text-xs font-semibold text-white block max-w-[110px] truncate leading-tight">
                    {user.displayName || "Subscriber"}
                  </span>
                  <span className="text-[10px] text-slate-400 block max-w-[110px] truncate">
                    {user.email}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
              </button>

            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-[#0c0c0e] border border-slate-800 rounded-2xl shadow-2xl p-3 z-50 space-y-2">
                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800/80">
                  <p className="text-xs font-bold text-white truncate">{user.displayName}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                  <div className="mt-2 flex items-center justify-between pt-2 border-t border-slate-800">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                      isPremium
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                        : "bg-blue-950/80 text-blue-400 border-blue-900/60"
                    }`}>
                      {isPremium ? "⭐ Premium Plan" : "Free Plan (2 Limit)"}
                    </span>
                    {user.emailVerified ? (
                      <span className="text-[10px] font-semibold text-emerald-400 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> Verified
                      </span>
                    ) : (
                      <button
                        onClick={handleSendVerification}
                        className="text-[10px] text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <ShieldAlert className="w-3 h-3" /> Verify Email
                      </button>
                    )}
                  </div>
                </div>

                {!isPremium && (
                  <button
                    onClick={() => {
                      onOpenUpgradeModal();
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left text-xs font-bold text-amber-400 hover:bg-amber-500/10 rounded-lg transition flex items-center gap-2 cursor-pointer"
                  >
                    <Crown className="w-4 h-4 text-amber-400" />
                    Upgrade to Premium
                  </button>
                )}

                <button
                  onClick={() => {
                    onNavigate("admin-payments");
                    setProfileDropdownOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-purple-300 hover:bg-purple-950/30 rounded-lg transition flex items-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-purple-400" />
                  Admin Panel
                </button>

                <button
                  onClick={handleLogout}
                  className="w-full px-3 py-2 text-left text-xs text-rose-400 hover:bg-rose-950/40 rounded-lg transition flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Log Out
                </button>
              </div>
            )}
          </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="md:hidden flex items-center gap-2">
          {!isPremium && (
            <button
              onClick={onOpenUpgradeModal}
              className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-blue-600 text-white cursor-pointer"
            >
              Upgrade
            </button>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800/60 border border-slate-800 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 pt-3 pb-6 space-y-4">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center gap-3">
            <img
              src={
                user.photoURL ||
                `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                  user.displayName || user.email || "User"
                )}`
              }
              alt="Profile"
              className="w-10 h-10 rounded-lg object-cover border border-slate-700"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">{user.displayName || "Subscriber"}</p>
              <p className="text-xs text-slate-400 truncate">{user.email}</p>
              <span className="inline-block text-[10px] font-semibold text-amber-400 mt-0.5">
                {isPremium ? "⭐ Premium Member" : `Free Plan (${genCount}/2 used)`}
              </span>
            </div>
          </div>

          {!isPremium && (
            <button
              onClick={() => {
                onOpenUpgradeModal();
                setMobileMenuOpen(false);
              }}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
            >
              <Crown className="w-4 h-4 text-amber-300" /> Upgrade to Premium (PKR 2,000/mo)
            </button>
          )}

          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase text-slate-500 px-2 tracking-wider">Navigation</p>
            <button
              onClick={() => {
                onNavigate("dashboard");
                setMobileMenuOpen(false);
              }}
              className="w-full px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-slate-800 rounded-xl flex items-center gap-2"
            >
              <LayoutDashboard className="w-4 h-4 text-blue-400" /> Dashboard
            </button>
            <button
              onClick={() => {
                onNavigate("tools");
                onSelectCategory("all");
                setMobileMenuOpen(false);
              }}
              className="w-full px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-slate-800 rounded-xl flex items-center gap-2"
            >
              <Layers className="w-4 h-4 text-blue-400" /> Browse All Tools
            </button>
            <button
              onClick={() => {
                onNavigate("admin-payments");
                setMobileMenuOpen(false);
              }}
              className="w-full px-3 py-2.5 text-left text-sm font-medium text-purple-300 hover:bg-purple-950/40 rounded-xl flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-purple-400" /> Admin Control Panel
            </button>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <button
              onClick={handleLogout}
              className="w-full py-2.5 bg-rose-950/40 border border-rose-900/60 text-rose-300 font-medium text-xs rounded-xl flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Log Out
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

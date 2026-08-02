import React, { useState, useEffect } from "react";
import { X, Check, Sparkles, Shield, AlertCircle, ArrowRight, Loader2, Lock } from "lucide-react";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userEmail?: string;
  userName?: string;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  onClose,
  userId,
  userEmail = "",
  userName = "Valued Customer",
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Prevent background body scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUpgradeNow = async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/payments/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          userEmail,
          userName,
          paymentMethod: "JazzCash",
        }),
      });

      const text = await res.text();
      let data: any = {};
      if (text) {
        try {
          data = JSON.parse(text);
        } catch (parseErr) {
          console.error("JSON parse error:", parseErr, text);
          throw new Error("Received invalid server response. Please try again.");
        }
      }

      if (!res.ok) {
        setErrorMessage(data.message || data.error || "Payment checkout failed. Please try again.");
        setLoading(false);
        return;
      }

      // Handle Redirection based on checkout type
      if (data.type === "redirect" && data.url) {
        window.location.href = data.url;
      } else if (data.type === "form_redirect" && data.postUrl && data.params) {
        // Create dynamic HTML form and auto-submit to JazzCash Payment Gateway
        const form = document.createElement("form");
        form.method = "POST";
        form.action = data.postUrl;

        Object.entries(data.params).forEach(([key, val]) => {
          const hiddenInput = document.createElement("input");
          hiddenInput.type = "hidden";
          hiddenInput.name = key;
          hiddenInput.value = val as string;
          form.appendChild(hiddenInput);
        });

        document.body.appendChild(form);
        form.submit();
      } else {
        // Direct Verification fallback
        window.location.href = `/api/payments/verify?userId=${encodeURIComponent(userId)}&tx=${data.transactionId || "TXN_JC_" + Date.now()}&method=JazzCash`;
      }
    } catch (err: any) {
      console.error("Upgrade checkout error:", err);
      setErrorMessage(err.message || "Failed to initiate payment gateway connection.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-[90%] sm:w-full max-w-[600px] max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-200">
        
        {/* Top Glow Accent Header */}
        <div className="h-2 bg-gradient-to-r from-red-600 via-amber-500 to-yellow-400 shrink-0" />
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition z-10 cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Scrollable Content Container */}
        <div className="p-6 sm:p-8 overflow-y-auto max-h-[calc(90vh-16px)]">
          {/* Header Title & Badge */}
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Sparkles className="w-3.5 h-3.5" /> FREE GENERATION LIMIT REACHED
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
            You have used your 2 free AI generations.
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Upgrade to Premium for unlimited access to all AI tools, PDF downloads, and cloud history.
          </p>

          {/* Pricing Banner */}
          <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-blue-950/60 to-indigo-950/60 border border-blue-500/30 flex items-center justify-between">
            <div>
              <span className="text-xs uppercase font-semibold text-blue-400 tracking-wider">PREMIUM PLAN</span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-2xl sm:text-3xl font-extrabold text-white">PKR 2,000</span>
                <span className="text-xs text-slate-400 font-medium">/ month</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">Renews monthly • Valid for 30 Days</p>
            </div>

            <div className="hidden sm:block">
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
                <Shield className="w-3.5 h-3.5" /> Instant Activation
              </span>
            </div>
          </div>

          {/* Premium Included Features Grid */}
          <div className="mt-6">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Everything Included in Premium:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-300">
              {[
                "Unlimited AI generations",
                "Unlimited PDF downloads",
                "Unlimited DOCX downloads",
                "Unlimited access to every AI tool",
                "No advertisements",
                "Priority processing",
                "Cloud history",
                "Premium badge",
              ].map((feature, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-slate-950/50 border border-slate-800/80">
                  <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </div>
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Centered JazzCash Payment Gateway Card */}
          <div className="mt-6">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 text-center">
              Payment Gateway
            </label>
            <div className="p-4 rounded-xl border border-red-500/30 bg-gradient-to-r from-red-950/30 via-slate-900 to-slate-900 text-slate-200 relative flex flex-col items-center justify-center text-center shadow-lg">
              <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold flex items-center gap-1">
                <Check className="w-3 h-3" /> Selected
              </div>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-red-600 via-amber-500 to-yellow-400 flex items-center justify-center shadow-md font-black text-white text-base tracking-wider mb-2">
                JC
              </div>
              <div className="flex items-center gap-1.5 font-bold text-white text-base">
                <span>JazzCash Mobile Wallet</span>
                <span className="text-sm">🇵🇰</span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Instant activation via JazzCash Mobile Account or Debit Card.
              </p>
            </div>
          </div>

          {/* Error Notice */}
          {errorMessage && (
            <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Payment Notice</span>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          {/* Action Button */}
          <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={handleUpgradeNow}
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-red-600 via-amber-600 to-yellow-600 hover:from-red-500 hover:to-yellow-500 text-white font-bold text-sm shadow-lg shadow-red-600/20 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Redirecting to JazzCash...
                </>
              ) : (
                <>
                  Pay with JazzCash <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          <div className="mt-4 text-center">
            <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
              <Lock className="w-3 h-3 text-slate-400" /> Secure Encrypted JazzCash Payment Verification
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

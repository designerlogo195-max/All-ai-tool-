import React, { useState } from "react";
import { X, Check, Sparkles, Shield, Zap, CreditCard, Lock, AlertCircle, ArrowRight, Loader2 } from "lucide-react";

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
  const [selectedGateway, setSelectedGateway] = useState<"JazzCash" | "Easypaisa" | "Stripe" | "PayPal">("JazzCash");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
          paymentMethod: selectedGateway,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error === "MISSING_CREDENTIALS") {
          setErrorMessage(data.message || `Please configure your ${selectedGateway} credentials in environment settings.`);
        } else {
          setErrorMessage(data.error || "Payment checkout failed. Please try again.");
        }
        setLoading(false);
        return;
      }

      // Handle Redirection based on checkout type
      if (data.type === "redirect" && data.url) {
        window.location.href = data.url;
      } else if (data.type === "form_redirect" && data.postUrl && data.params) {
        // Create dynamic HTML form and auto-submit to Payment Gateway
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
        window.location.href = `/api/payments/verify?userId=${userId}&tx=${data.transactionId || "TXN_" + Date.now()}&method=${selectedGateway}`;
      }
    } catch (err: any) {
      console.error("Upgrade checkout error:", err);
      setErrorMessage(err.message || "Failed to initiate payment gateway connection.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-200">
        
        {/* Top Glow Accent Header */}
        <div className="h-2 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600" />
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-8">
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

          {/* Payment Gateway Selection */}
          <div className="mt-6">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Select Payment Gateway:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: "JazzCash", label: "JazzCash", region: "Pakistan", icon: "🇵🇰" },
                { id: "Easypaisa", label: "Easypaisa", region: "Pakistan", icon: "🇵🇰" },
                { id: "Stripe", label: "Stripe", region: "International", icon: "💳" },
                { id: "PayPal", label: "PayPal", region: "Global", icon: "🌐" },
              ].map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setSelectedGateway(method.id as any)}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition cursor-pointer ${
                    selectedGateway === method.id
                      ? "border-blue-500 bg-blue-600/15 text-white shadow-sm shadow-blue-500/20"
                      : "border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                  }`}
                >
                  <span className="text-base mb-1">{method.icon}</span>
                  <span className="font-bold">{method.label}</span>
                  <span className="text-[10px] text-slate-500">{method.region}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Error Notice */}
          {errorMessage && (
            <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Payment Gateway Notice</span>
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
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Redirecting to {selectedGateway}...
                </>
              ) : (
                <>
                  Upgrade Now <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          <div className="mt-4 text-center">
            <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
              <Lock className="w-3 h-3 text-slate-400" /> Secure 256-Bit Encrypted Payment Verification
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

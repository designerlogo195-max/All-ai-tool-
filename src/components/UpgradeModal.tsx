import React, { useState, useEffect } from "react";
import {
  X,
  Check,
  Sparkles,
  Shield,
  AlertCircle,
  ArrowRight,
  Loader2,
  Lock,
  Copy,
  QrCode,
  Smartphone,
  Upload,
  MessageSquare,
  Image as ImageIcon,
  CheckCircle2,
} from "lucide-react";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userEmail?: string;
  userName?: string;
}

const TILL_ID = "983511604";
const WHATSAPP_NUMBER = "03702389854";
const ACCOUNT_NAME = "GHULAM Shop";
const PAYMENT_AMOUNT = "2,000";

const JazzCashQRCode: React.FC = () => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="relative flex flex-col items-center justify-center p-3 bg-white rounded-2xl shadow-xl border-4 border-slate-800 max-w-[340px] w-full mx-auto select-none">
      {/* Top JazzCash Brand Tag */}
      <div className="w-full bg-gradient-to-r from-red-600 via-amber-500 to-yellow-500 text-white font-black text-[11px] py-1 px-3 rounded-lg flex items-center justify-between mb-2 shadow-sm">
        <span className="tracking-wider">JazzCash Business</span>
        <span className="text-[9px] font-mono tracking-tight bg-black/20 px-1.5 py-0.5 rounded">GHULAM SHOP</span>
      </div>

      {/* Real High Quality JazzCash Business QR Image */}
      <div className="relative bg-white w-[250px] h-[250px] sm:w-[300px] sm:h-[300px] flex items-center justify-center overflow-hidden">
        {!imgError ? (
          <img
            src="/images/jazzcash-qr.png"
            alt="GHULAM Shop JazzCash Business QR Code"
            onError={() => setImgError(true)}
            decoding="sync"
            loading="eager"
            style={{ objectFit: "contain", imageRendering: "auto" }}
            className="w-[250px] h-[250px] sm:w-[300px] sm:h-[300px] object-contain"
          />
        ) : (
          <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center p-3 text-center border border-dashed border-slate-300">
            <QrCode className="w-12 h-12 text-slate-400 mb-1" />
            <span className="text-xs font-bold text-slate-700">GHULAM Shop QR</span>
            <span className="text-[10px] text-slate-500 font-mono mt-0.5">Till ID: {TILL_ID}</span>
          </div>
        )}
      </div>

      {/* Footer Till ID Pill */}
      <div className="mt-2 text-center">
        <span className="text-xs font-black text-slate-800 tracking-tight block font-mono">TILL ID: {TILL_ID}</span>
        <span className="text-[11px] text-slate-600 font-bold">GHULAM Shop • PKR {PAYMENT_AMOUNT}</span>
      </div>
    </div>
  );
};

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  onClose,
  userId,
  userEmail = "",
  userName = "Valued Customer",
}) => {
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Reset modal state when opened/closed
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setScreenshotFile(null);
      setScreenshotPreview(null);
      setErrorMessage(null);
      setLoading(false);
      setCopied(false);
      setSubmitted(false);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopyTillId = () => {
    navigator.clipboard.writeText(TILL_ID);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        setErrorMessage("File size exceeds 8MB. Please select a smaller screenshot.");
        return;
      }
      setScreenshotFile(file);
      setErrorMessage(null);

      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!screenshotPreview) {
      setErrorMessage("Please select a payment screenshot image to upload.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/payments/submit-proof", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          userEmail,
          userName,
          screenshotUrl: screenshotPreview,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMessage(data.error || "Failed to submit screenshot. Please try again.");
        setLoading(false);
        return;
      }

      setSubmitted(true);
      setLoading(false);
    } catch (err: any) {
      console.error("Payment proof submission error:", err);
      setErrorMessage(err.message || "Failed to submit payment screenshot. Please try again.");
      setLoading(false);
    }
  };

  const whatsappLink = `https://wa.me/923702389854?text=${encodeURIComponent(
    `Hi GHULAM Shop, I have made a JazzCash payment of PKR 2,000 for AI Business Toolkit Premium access.\n\nName: ${userName}\nEmail: ${userEmail}\nTill ID: ${TILL_ID}`
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-[720px] max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-200">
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
          {!submitted ? (
            <div>
              {/* Header Title & Badge */}
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Sparkles className="w-3.5 h-3.5" /> JAZZCASH BUSINESS QR PAYMENT
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                Scan to Pay & Activate Premium
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Upgrade to Premium for unlimited AI tool generations, PDF downloads, and cloud persistence.
              </p>

              {/* Grid Layout: QR Code + Merchant Details */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-slate-950/70 p-5 rounded-xl border border-slate-800">
                {/* QR Code Column */}
                <div className="md:col-span-6 flex flex-col items-center">
                  <JazzCashQRCode />
                </div>

                {/* Account Details & WhatsApp Column */}
                <div className="md:col-span-6 flex flex-col gap-3">
                  <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Merchant Name
                    </span>
                    <span className="text-sm font-extrabold text-white block mt-0.5">{ACCOUNT_NAME}</span>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Till ID
                      </span>
                      <span className="text-base font-black text-amber-400 block mt-0.5 tracking-wider font-mono">
                        {TILL_ID}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyTillId}
                      className="px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                          <span>Copy Till ID</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block">
                        WhatsApp Number
                      </span>
                      <span className="text-sm font-black text-white block mt-0.5 font-mono">
                        {WHATSAPP_NUMBER}
                      </span>
                    </div>
                    <a
                      href={whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Send Chat
                    </a>
                  </div>

                  <div className="p-3 rounded-lg bg-gradient-to-r from-red-950/40 to-slate-900 border border-red-500/30 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Amount to Pay
                      </span>
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span className="text-xl font-black text-white">PKR {PAYMENT_AMOUNT}</span>
                        <span className="text-[10px] text-slate-400">/ month</span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px] font-bold">
                      30 Days Access
                    </span>
                  </div>
                </div>
              </div>

              {/* Instructions Banner */}
              <div className="mt-5 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200">
                <p className="font-bold flex items-center gap-2 text-sm text-amber-300">
                  <Smartphone className="w-4 h-4 shrink-0" /> Payment Verification Instruction:
                </p>
                <p className="mt-1 text-slate-300 leading-relaxed">
                  After making the payment, please send your payment screenshot to WhatsApp (<strong className="text-white">{WHATSAPP_NUMBER}</strong>) or upload it here for verification.
                </p>
              </div>

              {/* Payment Screenshot Upload Form */}
              <form onSubmit={handleSubmitProof} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                    Upload Payment Screenshot <span className="text-red-400">*</span>
                  </label>

                  <div className="relative border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-xl p-4 bg-slate-950/50 flex flex-col items-center justify-center text-center transition cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />

                    {screenshotPreview ? (
                      <div className="relative w-full max-h-48 flex flex-col items-center justify-center">
                        <img
                          src={screenshotPreview}
                          alt="Payment Screenshot Preview"
                          className="max-h-44 object-contain rounded-lg border border-slate-700 shadow-md"
                        />
                        <span className="mt-2 text-[11px] font-medium text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {screenshotFile?.name || "Screenshot Selected"}
                        </span>
                      </div>
                    ) : (
                      <div className="py-4 flex flex-col items-center gap-2 text-slate-400">
                        <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-blue-400">
                          <Upload className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-200">
                            Click or Drag payment screenshot here
                          </p>
                          <p className="text-[10px] text-slate-500 mt-0.5">Supports PNG, JPG, JPEG (Max 8MB)</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={loading || !screenshotPreview}
                    className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Uploading Screenshot...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" /> Submit Screenshot for Verification
                      </>
                    )}
                  </button>

                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto py-3.5 px-5 rounded-xl bg-emerald-700/80 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 whitespace-nowrap transition"
                  >
                    <MessageSquare className="w-4 h-4" /> Send on WhatsApp
                  </a>
                </div>
              </form>

              <div className="mt-4 text-center">
                <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-slate-400" /> Secure Manual Verification by GHULAM Shop Admin
                </p>
              </div>
            </div>
          ) : (
            /* SUBMITTED CONFIRMATION VIEW */
            <div className="py-8 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/10">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>

              <h2 className="text-2xl font-black text-white tracking-tight">Screenshot Submitted!</h2>
              <p className="mt-2 text-sm text-slate-300 max-w-md">
                Your payment screenshot has been sent for verification. Admin will review your payment and activate your 30-day Premium subscription shortly.
              </p>

              <div className="mt-5 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>You can also notify on WhatsApp: <strong className="text-white font-mono">{WHATSAPP_NUMBER}</strong></span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition cursor-pointer"
              >
                Close Window
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

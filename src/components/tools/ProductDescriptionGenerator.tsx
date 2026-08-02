import React, { useState } from "react";
import { ShoppingBag, Sparkles, Copy, Check, Star, CheckCircle2, Tag, ShieldCheck, Heart } from "lucide-react";
import { generateAIJson } from "../../lib/ai";
import { logUserActivity } from "../../lib/activity";

interface Props {
  userId?: string;
}

export interface ProductPageData {
  title: string;
  tagline: string;
  price: string;
  rating: number;
  reviewCount: number;
  shortDescription: string;
  keyFeatures: string[];
  benefits: { title: string; desc: string }[];
  targetAudience: string[];
  seoMetaDescription: string;
  callToActionText: string;
}

const DEFAULT_PRODUCT: ProductPageData = {
  title: "Aether Pro Wireless Noise-Canceling Studio Headphones",
  tagline: "Studio-Grade Acoustic Precision. Zero Distractions.",
  price: "$299.00",
  rating: 4.9,
  reviewCount: 328,
  shortDescription:
    "Engineered with high-fidelity 45mm neodymium drivers and active noise cancellation, the Aether Pro delivers immersive acoustic detail whether you're mixing tracks or tuning in during long transcontinental flights.",
  keyFeatures: [
    "40-Hour Battery Life with USB-C Quick Charge (10 min charge = 4 hrs playback)",
    "Hybrid Active Noise Cancellation with Transparency Mode",
    "Ultra-soft Memory Foam Ear Cushions & Lightweight Magnesium Frame",
    "Bluetooth 5.3 Multi-Point Connectivity & High-Res Audio Codec Support"
  ],
  benefits: [
    { title: "Pure Sonic Clarity", desc: "Tuned for balanced highs, lush mids, and impactful sub-bass response." },
    { title: "All-Day Comfort", desc: "Ergonomic pressure-relieving headband designed for 8+ hour continuous sessions." },
    { title: "Crystal-Clear Calls", desc: "Quad beamforming microphones suppress environmental background noise." }
  ],
  targetAudience: ["Audio Engineers", "Remote Professionals", "Frequent Travelers"],
  seoMetaDescription: "Shop Aether Pro Wireless Studio Headphones. Features 40-hour battery, active noise cancellation, and high-fidelity sound. Free shipping & 30-day trial.",
  callToActionText: "Add to Cart — $299.00"
};

export const ProductDescriptionGenerator: React.FC<Props> = ({ userId }) => {
  const [productName, setProductName] = useState("");
  const [featuresInput, setFeaturesInput] = useState("");
  const [productData, setProductData] = useState<ProductPageData>(DEFAULT_PRODUCT);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!productName.trim()) {
      setError("Please specify the product name or category.");
      return;
    }
    setError(null);
    setLoading(true);

    const promptText = `Generate a high-converting eCommerce product page in JSON format for product: "${productName}". Key Specs: "${featuresInput}".
Return strictly valid JSON:
{
  "title": "Full Catchy Product Name",
  "tagline": "Short Subtitle Tagline",
  "price": "$XXX.XX",
  "rating": 4.9,
  "reviewCount": 150,
  "shortDescription": "Compelling 2-3 sentence paragraph",
  "keyFeatures": ["Feature bullet 1", "Feature bullet 2", "Feature bullet 3", "Feature bullet 4"],
  "benefits": [
    { "title": "Benefit 1", "desc": "Short explanation" },
    { "title": "Benefit 2", "desc": "Short explanation" }
  ],
  "targetAudience": ["Audience 1", "Audience 2"],
  "seoMetaDescription": "eCommerce SEO description",
  "callToActionText": "Add to Cart Button Text"
}`;

    try {
      const generated = await generateAIJson<ProductPageData>({
        prompt: promptText,
        systemInstruction: "You are a top eCommerce conversion copywriter and product manager.",
        temperature: 0.6,
      });

      if (generated && generated.title) {
        setProductData(generated);
        if (userId) {
          logUserActivity(userId, "Generated Product Page", "product-description-generator", generated.title);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate product description.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    const text = `${productData.title}\n${productData.tagline}\nPrice: ${productData.price}\n\n${productData.shortDescription}\n\nKey Features:\n${productData.keyFeatures.map((f) => `• ${f}`).join("\n")}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
        <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20 flex items-center justify-center shrink-0">
          <ShoppingBag className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            eCommerce Product Page Studio
          </h1>
          <p className="text-xs text-slate-400">
            Generate conversion-focused eCommerce product pages with live UI previews & feature callouts.
          </p>
        </div>
      </div>

      {/* Input */}
      <div className="bg-[#0c0c0e] p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Product Name & Category *
            </label>
            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="e.g. Ergonomic Standing Desk, Organic Roast Coffee, Smart Watch..."
              className="w-full px-3.5 py-2.5 bg-[#09090b] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
              Key Specs / Highlights (Optional)
            </label>
            <input
              type="text"
              value={featuresInput}
              onChange={(e) => setFeaturesInput(e.target.value)}
              placeholder="e.g. Electric dual-motor, solid oak top, 10-year warranty"
              className="w-full px-3.5 py-2.5 bg-[#09090b] border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={handleGenerate}
            disabled={loading || !productName.trim()}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-xs rounded-xl transition shadow-lg shadow-blue-900/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "Designing Page..." : "Generate Product Page"}
          </button>

          <button
            onClick={handleCopy}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied Copy!" : "Copy Product Copy"}
          </button>
        </div>

        {error && <div className="p-3 bg-rose-950/40 border border-rose-900 text-rose-300 text-xs rounded-lg">{error}</div>}
      </div>

      {/* ECOMMERCE PRODUCT PAGE PREVIEW CANVAS */}
      <div className="bg-[#0c0c0e] border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Product Mockup Image */}
          <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 rounded-2xl p-8 border border-slate-800 flex flex-col justify-between aspect-square relative overflow-hidden group">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="px-2.5 py-1 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-full">
                BESTSELLER
              </span>
              <Heart className="w-5 h-5 text-slate-400 hover:text-rose-500 cursor-pointer" />
            </div>

            <div className="my-auto text-center space-y-2">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 mx-auto flex items-center justify-center text-white text-3xl font-bold shadow-2xl">
                <ShoppingBag className="w-12 h-12 text-white" />
              </div>
              <p className="text-xs text-slate-400 font-mono">3D / HD Mockup Container</p>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-3">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> 2-Year Warranty
              </span>
              <span>Free Express Shipping</span>
            </div>
          </div>

          {/* Right Column: Title, Price, Buy Box & Details */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex items-center text-amber-400 text-xs gap-1">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span className="font-bold">{productData.rating}</span>
                </div>
                <span className="text-xs text-slate-400">({productData.reviewCount} customer reviews)</span>
              </div>

              <h2 className="text-2xl font-bold text-white tracking-tight">{productData.title}</h2>
              <p className="text-xs font-medium text-blue-400">{productData.tagline}</p>

              <div className="text-3xl font-bold text-white font-mono pt-2">{productData.price}</div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed border-t border-slate-800/80 pt-4">
              {productData.shortDescription}
            </p>

            {/* Feature Bullets */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider block">
                Key Features & Specs:
              </span>
              <div className="space-y-1.5 text-xs text-slate-300">
                {productData.keyFeatures.map((feat, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Target Audience Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-xs font-medium text-slate-400">Ideal for:</span>
              {productData.targetAudience.map((aud, i) => (
                <span key={i} className="px-2.5 py-0.5 bg-slate-900 border border-slate-800 text-slate-300 text-xs rounded-full">
                  {aud}
                </span>
              ))}
            </div>

            {/* Add to Cart CTA Button */}
            <div className="pt-4 border-t border-slate-800">
              <button
                onClick={() => alert("Simulated Add to Cart action!")}
                className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-900/30 transition cursor-pointer"
              >
                {productData.callToActionText}
              </button>
            </div>
          </div>
        </div>

        {/* Benefits Grid */}
        <div className="pt-6 border-t border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Why Customers Love This Product
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {productData.benefits.map((ben, i) => (
              <div key={i} className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <h4 className="text-xs font-bold text-white">{ben.title}</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">{ben.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

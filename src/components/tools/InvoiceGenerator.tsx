import React, { useState, useEffect, useRef } from "react";
import {
  Receipt,
  Sparkles,
  Download,
  Printer,
  Copy,
  BookmarkPlus,
  Check,
  Plus,
  Trash2,
  Building,
  DollarSign,
  QrCode as QrIcon
} from "lucide-react";
import QRCode from "qrcode";
import html2pdf from "html2pdf.js";
import { generateAIJson } from "../../lib/ai";
import { logUserActivity, saveUserDocument } from "../../lib/activity";

interface Props {
  userId?: string;
}

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  companyName: string;
  companyAddress: string;
  companyEmail: string;
  clientName: string;
  clientAddress: string;
  clientEmail: string;
  items: InvoiceItem[];
  taxRate: number;
  discountAmount: number;
  paymentTerms: string;
  paymentDetails: string;
}

const DEFAULT_INVOICE: InvoiceData = {
  invoiceNumber: `INV-2026-9042`,
  invoiceDate: new Date().toISOString().split("T")[0],
  dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  companyName: "Acme Creative Studio LLC",
  companyAddress: "750 Innovation Way, Suite 300, Austin, TX 78701",
  companyEmail: "billing@acmestudio.com",
  clientName: "Apex Global Enterprises",
  clientAddress: "1200 Market Street, Suite 500, San Francisco, CA 94103",
  clientEmail: "accounts@apexglobal.com",
  items: [
    { id: "1", description: "UI/UX Product Design & Design System Integration", quantity: 1, unitPrice: 2400 },
    { id: "2", description: "Frontend React & Tailwind TypeScript Development (Hours)", quantity: 40, unitPrice: 85 },
    { id: "3", description: "Gemini AI Automation Pipeline & Backend API", quantity: 1, unitPrice: 1500 }
  ],
  taxRate: 8.5,
  discountAmount: 200,
  paymentTerms: "Payment due within 14 calendar days. Wire transfer or QR quick-pay accepted.",
  paymentDetails: "Bank: Silicon Valley Commerce | Account: XXXX-8891 | Routing: 121000358"
};

export const InvoiceGenerator: React.FC<Props> = ({ userId }) => {
  const [invoice, setInvoice] = useState<InvoiceData>(DEFAULT_INVOICE);
  const [accentColor, setAccentColor] = useState("#2563eb");
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const documentRef = useRef<HTMLDivElement>(null);

  // Generate Payment QR code
  useEffect(() => {
    QRCode.toDataURL(`PAY-INV:${invoice.invoiceNumber}`, {
      width: 120,
      margin: 1,
      color: { dark: accentColor, light: "#FFFFFF" },
    })
      .then((url) => setQrCodeUrl(url))
      .catch(() => setQrCodeUrl(""));
  }, [invoice.invoiceNumber, accentColor]);

  // Calculations
  const subtotal = invoice.items.reduce((acc, item) => acc + (item.quantity || 0) * (item.unitPrice || 0), 0);
  const taxAmount = (subtotal * (invoice.taxRate || 0)) / 100;
  const grandTotal = Math.max(0, subtotal + taxAmount - (invoice.discountAmount || 0));

  const handleAiAutoFill = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    try {
      const promptText = `Generate structured invoice line items based on this project description: "${aiPrompt}".
Return strictly valid JSON matching:
{
  "clientName": "Client Name",
  "clientAddress": "Address",
  "items": [
    { "id": "1", "description": "Service Description", "quantity": 1, "unitPrice": 500 }
  ]
}`;
      const res = await generateAIJson<Partial<InvoiceData>>({
        prompt: promptText,
        systemInstruction: "You are an accountant AI.",
        temperature: 0.3,
      });

      if (res && res.items) {
        setInvoice((prev) => ({
          ...prev,
          clientName: res.clientName || prev.clientName,
          clientAddress: res.clientAddress || prev.clientAddress,
          items: res.items!.map((it, idx) => ({
            id: `item-${Date.now()}-${idx}`,
            description: it.description || "Service Item",
            quantity: Number(it.quantity) || 1,
            unitPrice: Number(it.unitPrice) || 100,
          })),
        }));
      }
    } catch (err) {
      console.error("AI Invoice Error:", err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddItem = () => {
    setInvoice((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { id: `item-${Date.now()}`, description: "New Service Item", quantity: 1, unitPrice: 150 },
      ],
    }));
  };

  const handleRemoveItem = (id: string) => {
    if (invoice.items.length <= 1) return;
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  const handleUpdateItem = (id: string, field: keyof InvoiceItem, val: any) => {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, [field]: val } : item)),
    }));
  };

  const handleDownloadPDF = () => {
    if (!documentRef.current) return;
    const element = documentRef.current;
    const opt = {
      margin: 0,
      filename: `Invoice_${invoice.invoiceNumber}.pdf`,
      image: { type: "jpeg" as const, quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: "pt", format: "a4", orientation: "portrait" as const },
    };
    html2pdf().set(opt).from(element).save();

    if (userId) {
      logUserActivity(userId, "Downloaded Invoice PDF", "invoice-generator", invoice.invoiceNumber);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSaveDoc = async () => {
    if (!userId) return;
    const title = `Invoice ${invoice.invoiceNumber} - ${invoice.clientName}`;
    const docId = await saveUserDocument(userId, title, "invoice-generator", JSON.stringify(invoice, null, 2));
    if (docId) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20 flex items-center justify-center shrink-0">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Visual Invoice Designer
            </h1>
            <p className="text-xs text-slate-400">
              Professional calculations, QR QuickPay badge, company logo header & high-res PDF export.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-lg transition inline-flex items-center gap-1.5 shadow-md shadow-blue-900/20 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Download PDF
          </button>

          <button
            onClick={handlePrint}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>

          {userId && (
            <button
              onClick={handleSaveDoc}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              {saved ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
              {saved ? "Saved" : "Save Invoice"}
            </button>
          )}
        </div>
      </div>

      {/* AI Assistant Banner */}
      <div className="bg-gradient-to-r from-blue-950/40 via-slate-900 to-indigo-950/40 p-4 rounded-xl border border-blue-900/50 flex flex-col md:flex-row items-center gap-3">
        <div className="flex items-center gap-2 text-blue-400 font-medium text-xs shrink-0">
          <Sparkles className="w-4 h-4 text-blue-400" />
          <span>AI Auto-Populate Invoice:</span>
        </div>
        <input
          type="text"
          value={aiPrompt}
          onChange={(e) => setAiPrompt(e.target.value)}
          placeholder="e.g. Website redesign for Apex Global including UI wireframing ($2400) and React dev 40 hrs..."
          className="flex-1 w-full px-3.5 py-2 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
        />
        <button
          onClick={handleAiAutoFill}
          disabled={aiLoading || !aiPrompt.trim()}
          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-lg cursor-pointer shrink-0 disabled:opacity-50 transition"
        >
          {aiLoading ? "Generating..." : "Auto-Fill Items"}
        </button>
      </div>

      {/* TWO COLUMN WORKSPACE: Editor Left, Canvas Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form Controls */}
        <div className="lg:col-span-5 bg-[#0c0c0e] p-5 rounded-2xl border border-slate-800 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-800">
            Invoice Parameters
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Invoice #</label>
              <input
                type="text"
                value={invoice.invoiceNumber}
                onChange={(e) => setInvoice({ ...invoice, invoiceNumber: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Due Date</label>
              <input
                type="date"
                value={invoice.dueDate}
                onChange={(e) => setInvoice({ ...invoice, dueDate: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1">Billed To (Client)</label>
            <input
              type="text"
              value={invoice.clientName}
              onChange={(e) => setInvoice({ ...invoice, clientName: e.target.value })}
              className="w-full px-2.5 py-1.5 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white mb-2"
            />
            <textarea
              rows={2}
              value={invoice.clientAddress}
              onChange={(e) => setInvoice({ ...invoice, clientAddress: e.target.value })}
              className="w-full px-2.5 py-1.5 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
            />
          </div>

          {/* Line items editor */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[11px] font-medium text-slate-400">Line Items</label>
              <button
                onClick={handleAddItem}
                className="text-xs text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Row
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {invoice.items.map((it) => (
                <div key={it.id} className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={it.description}
                      onChange={(e) => handleUpdateItem(it.id, "description", e.target.value)}
                      className="flex-1 px-2 py-1 bg-[#09090b] border border-slate-800 rounded text-xs text-white"
                    />
                    <button
                      onClick={() => handleRemoveItem(it.id)}
                      className="text-slate-500 hover:text-rose-400 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min="1"
                      placeholder="Qty"
                      value={it.quantity}
                      onChange={(e) => handleUpdateItem(it.id, "quantity", Number(e.target.value))}
                      className="px-2 py-1 bg-[#09090b] border border-slate-800 rounded text-xs text-white text-center"
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Rate ($)"
                      value={it.unitPrice}
                      onChange={(e) => handleUpdateItem(it.id, "unitPrice", Number(e.target.value))}
                      className="px-2 py-1 bg-[#09090b] border border-slate-800 rounded text-xs text-white text-right font-mono"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Tax Rate (%)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={invoice.taxRate}
                onChange={(e) => setInvoice({ ...invoice, taxRate: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Discount ($)</label>
              <input
                type="number"
                min="0"
                value={invoice.discountAmount}
                onChange={(e) => setInvoice({ ...invoice, discountAmount: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 bg-[#09090b] border border-slate-800 rounded-lg text-xs text-white"
              />
            </div>
          </div>
        </div>

        {/* Right Live Document Preview Canvas */}
        <div className="lg:col-span-7 bg-slate-950 p-6 rounded-2xl border border-slate-800 flex justify-center overflow-x-auto">
          <div
            id="invoice-document-canvas"
            ref={documentRef}
            className="w-[650px] min-h-[920px] bg-white text-slate-900 p-8 shadow-2xl relative font-sans space-y-6"
          >
            {/* Header / Logo / Invoice info */}
            <div className="flex justify-between items-start pb-6 border-b-2 border-slate-900">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-xl text-white flex items-center justify-center font-bold text-xl shrink-0"
                  style={{ backgroundColor: accentColor }}
                >
                  <Building className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900 tracking-tight">{invoice.companyName}</h1>
                  <p className="text-[11px] text-slate-500">{invoice.companyAddress}</p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold uppercase tracking-widest text-blue-600 block mb-1">
                  INVOICE
                </span>
                <p className="text-lg font-mono font-bold text-slate-900">{invoice.invoiceNumber}</p>
                <p className="text-[11px] text-slate-500 font-mono">Date: {invoice.invoiceDate}</p>
                <p className="text-[11px] text-rose-600 font-bold font-mono">Due Date: {invoice.dueDate}</p>
              </div>
            </div>

            {/* Billed To */}
            <div className="grid grid-cols-2 gap-4 text-xs text-slate-700">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Billed To:</p>
                <p className="font-bold text-slate-900">{invoice.clientName}</p>
                <p className="text-slate-600 whitespace-pre-line">{invoice.clientAddress}</p>
              </div>

              {qrCodeUrl && (
                <div className="flex justify-end items-center gap-2">
                  <div className="text-right text-[10px] text-slate-500">
                    <p className="font-bold text-slate-900">Scan & Pay</p>
                    <p>Instant Mobile QR</p>
                  </div>
                  <img src={qrCodeUrl} alt="Payment QR" className="w-14 h-14 border p-1 rounded-lg" />
                </div>
              )}
            </div>

            {/* Table */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="p-3">Description</th>
                    <th className="p-3 text-center">Qty</th>
                    <th className="p-3 text-right">Rate</th>
                    <th className="p-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {invoice.items.map((it) => (
                    <tr key={it.id}>
                      <td className="p-3 font-medium">{it.description}</td>
                      <td className="p-3 text-center font-mono">{it.quantity}</td>
                      <td className="p-3 text-right font-mono">${(it.unitPrice || 0).toFixed(2)}</td>
                      <td className="p-3 text-right font-mono font-bold">
                        ${((it.quantity || 0) * (it.unitPrice || 0)).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Summary */}
            <div className="flex justify-end pt-2">
              <div className="w-64 space-y-2 text-xs text-slate-700 font-mono">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Tax ({invoice.taxRate}%):</span>
                  <span>+${taxAmount.toFixed(2)}</span>
                </div>
                {invoice.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount:</span>
                    <span>-${invoice.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="pt-2 border-t-2 border-slate-900 flex justify-between text-sm font-bold text-slate-900">
                  <span>Total Due:</span>
                  <span>${grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Payment Terms & Footer */}
            <div className="pt-6 border-t border-slate-200 space-y-2 text-[11px] text-slate-600">
              <p className="font-bold text-slate-900">Payment Terms & Instructions:</p>
              <p>{invoice.paymentTerms}</p>
              <p className="font-mono text-slate-500">{invoice.paymentDetails}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

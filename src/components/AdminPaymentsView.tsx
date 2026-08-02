import React, { useState, useEffect } from "react";
import { UserProfile, PaymentRecord } from "../types";
import {
  Users,
  ShieldCheck,
  Search,
  RefreshCw,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Check,
  X,
  Lock,
  Eye,
  ImageIcon,
  UserPlus,
  UserMinus,
  Clock,
  Sparkles,
  Crown,
  PlusCircle,
  MinusCircle,
} from "lucide-react";

interface AdminPaymentsViewProps {
  currentUser: UserProfile | null;
}

interface AdminUserRecord {
  uid: string;
  email?: string;
  displayName?: string;
  plan?: string;
  premiumActivatedAt?: string;
  premiumExpiresAt?: string;
  generationCount?: number;
  isExpired?: boolean;
}

export const AdminPaymentsView: React.FC<AdminPaymentsViewProps> = ({ currentUser }) => {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"users" | "payments">("users");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Screenshot Lightbox
  const [selectedScreenshot, setSelectedScreenshot] = useState<{ url: string; user: string } | null>(null);

  // Auto-authenticate if current user is admin designerlogo195@gmail.com
  useEffect(() => {
    if (currentUser && currentUser.email === "designerlogo195@gmail.com") {
      setIsAdminAuthenticated(true);
    }
  }, [currentUser]);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = adminEmail.trim().toLowerCase();
    if (
      (cleanEmail === "designerlogo195@gmail.com" || cleanEmail === "admin@toolkit.com") &&
      adminPassword === "admin123"
    ) {
      setIsAdminAuthenticated(true);
      setLoginError("");
    } else if (currentUser && currentUser.email?.toLowerCase() === cleanEmail && adminPassword === "admin123") {
      setIsAdminAuthenticated(true);
      setLoginError("");
    } else {
      setLoginError("Invalid Admin Email or Password. Access Denied.");
    }
  };

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [usersRes, paymentsRes] = await Promise.all([
        fetch("/api/admin/users"),
        fetch("/api/payments/admin/all"),
      ]);

      if (usersRes.ok) {
        const uData = await usersRes.json();
        setUsers(uData.users || []);
      }
      if (paymentsRes.ok) {
        const pData = await paymentsRes.json();
        setPayments(pData.payments || []);
      }
    } catch (err) {
      console.error("Failed to load admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdminAuthenticated) {
      fetchAdminData();
    }
  }, [isAdminAuthenticated]);

  // Enable 30-day Premium for a user
  const handleEnablePremium = async (userId: string) => {
    setActionLoadingId(`enable-${userId}`);
    try {
      const res = await fetch("/api/admin/user/enable-premium", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, days: 30 }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAdminData();
      } else {
        alert(data.error || "Failed to enable Premium");
      }
    } catch (err: any) {
      alert(err.message || "Action failed");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Extend Premium by 30 days
  const handleExtendPremium = async (userId: string) => {
    setActionLoadingId(`extend-${userId}`);
    try {
      const res = await fetch("/api/admin/user/extend-premium", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, days: 30 }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAdminData();
      } else {
        alert(data.error || "Failed to extend Premium");
      }
    } catch (err: any) {
      alert(err.message || "Action failed");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Remove Premium (Revert to Free)
  const handleRemovePremium = async (userId: string) => {
    if (!confirm("Are you sure you want to revert this user to the Free plan?")) return;
    setActionLoadingId(`remove-${userId}`);
    try {
      const res = await fetch("/api/admin/user/remove-premium", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAdminData();
      } else {
        alert(data.error || "Failed to remove Premium");
      }
    } catch (err: any) {
      alert(err.message || "Action failed");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Approve Payment Screenshot & Enable Premium
  const handleApprovePayment = async (paymentId: string, userId: string) => {
    setActionLoadingId(paymentId);
    try {
      const res = await fetch("/api/payments/admin/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId, userId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAdminData();
      } else {
        alert(data.error || "Failed to approve payment");
      }
    } catch (err: any) {
      alert(err.message || "Approval failed");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Reject Payment Screenshot
  const handleRejectPayment = async (paymentId: string, userId: string) => {
    if (!confirm("Reject this payment submission?")) return;
    setActionLoadingId(paymentId);
    try {
      const res = await fetch("/api/payments/admin/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId, userId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAdminData();
      } else {
        alert(data.error || "Failed to reject payment");
      }
    } catch (err: any) {
      alert(err.message || "Rejection failed");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Delete Record
  const handleDeletePayment = async (paymentId: string, userId: string) => {
    if (!confirm("Delete this record permanently?")) return;
    setActionLoadingId(paymentId);
    try {
      const res = await fetch("/api/payments/admin/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId, userId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAdminData();
      } else {
        alert(data.error || "Failed to delete record");
      }
    } catch (err: any) {
      alert(err.message || "Deletion failed");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Admin Login Screen if not logged in as Admin
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 mx-auto flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Admin Portal Access</h2>
            <p className="text-xs text-slate-400">
              Only authorized administrators can manage Premium subscriptions and approve payments.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="designerlogo195@gmail.com"
                className="w-full px-4 py-2.5 text-xs rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 text-xs rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-600/20 transition cursor-pointer"
            >
              Log In as Administrator
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Filter Users
  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      (u.email || "").toLowerCase().includes(q) ||
      (u.displayName || "").toLowerCase().includes(q) ||
      (u.uid || "").toLowerCase().includes(q);

    const isExpired = Boolean(u.premiumExpiresAt && new Date(u.premiumExpiresAt) <= new Date());
    const isPremiumActive = (u.plan === "premium" || u.plan === "Premium Plan") && !isExpired;

    if (statusFilter === "active") return matchesQuery && isPremiumActive;
    if (statusFilter === "expired") return matchesQuery && isExpired;
    if (statusFilter === "free") return matchesQuery && !isPremiumActive && !isExpired;

    return matchesQuery;
  });

  // Stats
  const activeCount = users.filter(
    (u) =>
      (u.plan === "premium" || u.plan === "Premium Plan") &&
      u.premiumExpiresAt &&
      new Date(u.premiumExpiresAt) > new Date()
  ).length;

  const expiredCount = users.filter(
    (u) => u.premiumExpiresAt && new Date(u.premiumExpiresAt) <= new Date()
  ).length;

  const pendingPaymentsCount = payments.filter((p) => p.status === "pending" || !p.status).length;

  return (
    <div className="space-y-6">
      {/* Admin Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20 uppercase tracking-wider">
              ADMINISTRATOR CONTROL PANEL
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white mt-1">User & Subscription Management</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Search registered users, grant 30-day Premium, extend/remove subscriptions, and manage screenshot proofs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchAdminData}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh Data
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Total Registered</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{users.length}</p>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20">
          <div className="flex items-center justify-between text-emerald-400 text-xs font-semibold">
            <span>Active Premium</span>
            <Crown className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{activeCount}</p>
        </div>

        <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/20">
          <div className="flex items-center justify-between text-rose-400 text-xs font-semibold">
            <span>Expired Members</span>
            <AlertCircle className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{expiredCount}</p>
        </div>

        <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20">
          <div className="flex items-center justify-between text-amber-400 text-xs font-semibold">
            <span>Pending Screenshots</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">{pendingPaymentsCount}</p>
        </div>
      </div>

      {/* Tabs & Search Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/40 border border-slate-800">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === "users"
                ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
                : "bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800"
            }`}
          >
            Registered Users ({users.length})
          </button>

          <button
            onClick={() => setActiveTab("payments")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "payments"
                ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
                : "bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800"
            }`}
          >
            Payment Proofs ({payments.length})
            {pendingPaymentsCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            )}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user email or name..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          {activeTab === "users" && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-purple-500"
            >
              <option value="all">All Users</option>
              <option value="active">Active Premium</option>
              <option value="expired">Expired Users (Highlighted Red)</option>
              <option value="free">Free Accounts</option>
            </select>
          )}
        </div>
      </div>

      {/* REGISTERED USERS TAB */}
      {activeTab === "users" && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">User Details</th>
                  <th className="py-3.5 px-4">Current Plan</th>
                  <th className="py-3.5 px-4">Premium Expiry Date</th>
                  <th className="py-3.5 px-4">AI Generations</th>
                  <th className="py-3.5 px-4 text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-500">
                      {loading ? "Loading users..." : "No users found matching your search."}
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const isExpired = Boolean(
                      u.premiumExpiresAt && new Date(u.premiumExpiresAt) <= new Date()
                    );
                    const isPremiumActive =
                      (u.plan === "premium" || u.plan === "Premium Plan") && !isExpired;

                    return (
                      <tr
                        key={u.uid}
                        className={`transition ${
                          isExpired
                            ? "bg-rose-950/30 text-rose-200 font-semibold hover:bg-rose-950/40 border-l-4 border-l-rose-500"
                            : isPremiumActive
                            ? "hover:bg-slate-800/30 border-l-4 border-l-emerald-500"
                            : "hover:bg-slate-800/30"
                        }`}
                      >
                        {/* User Email & Name */}
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white text-sm">{u.displayName || "Subscriber"}</div>
                          <div className="text-slate-400 text-xs font-mono mt-0.5">{u.email || "No Email"}</div>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">UID: {u.uid}</div>
                        </td>

                        {/* Plan Status */}
                        <td className="py-3.5 px-4">
                          {isPremiumActive && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                              <Crown className="w-3.5 h-3.5 text-amber-400" /> ⭐ Premium
                            </span>
                          )}
                          {isExpired && (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-500/30 text-rose-300 border border-rose-500/50 text-xs font-black uppercase tracking-wider">
                              <AlertCircle className="w-3.5 h-3.5" /> EXPIRED (Reverted to Free)
                            </span>
                          )}
                          {!isPremiumActive && !isExpired && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 text-slate-400 border border-slate-700 text-xs font-medium">
                              Free Plan
                            </span>
                          )}
                        </td>

                        {/* Premium Expiry Date */}
                        <td className="py-3.5 px-4">
                          {u.premiumExpiresAt ? (
                            <div>
                              <span
                                className={`text-xs font-mono font-bold block ${
                                  isExpired ? "text-rose-400" : "text-emerald-400"
                                }`}
                              >
                                {new Date(u.premiumExpiresAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </span>
                              <span className="text-[10px] text-slate-500 font-mono">
                                {new Date(u.premiumExpiresAt).toLocaleTimeString()}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-500 italic text-xs">No Expiry Date</span>
                          )}
                        </td>

                        {/* Generations Count */}
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-300">
                          {u.generationCount || 0} uses
                        </td>

                        {/* Admin Action Buttons */}
                        <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                          {!isPremiumActive && (
                            <button
                              onClick={() => handleEnablePremium(u.uid)}
                              disabled={actionLoadingId === `enable-${u.uid}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-sm cursor-pointer disabled:opacity-50"
                              title="Enable Premium for 30 days"
                            >
                              <UserPlus className="w-3.5 h-3.5" /> Enable 30-Day Premium
                            </button>
                          )}

                          {isPremiumActive && (
                            <button
                              onClick={() => handleExtendPremium(u.uid)}
                              disabled={actionLoadingId === `extend-${u.uid}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition shadow-sm cursor-pointer disabled:opacity-50"
                              title="Add 30 more days"
                            >
                              <PlusCircle className="w-3.5 h-3.5" /> Extend (+30 Days)
                            </button>
                          )}

                          {(isPremiumActive || isExpired) && (
                            <button
                              onClick={() => handleRemovePremium(u.uid)}
                              disabled={actionLoadingId === `remove-${u.uid}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-rose-400 border border-rose-900/50 font-semibold text-xs transition cursor-pointer disabled:opacity-50"
                              title="Revert to Free"
                            >
                              <UserMinus className="w-3.5 h-3.5" /> Remove Premium
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PAYMENT PROOFS TAB */}
      {activeTab === "payments" && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Screenshot Proof</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500">
                      No payment screenshot records found.
                    </td>
                  </tr>
                ) : (
                  payments.map((p, idx) => {
                    const paymentId = p.id || p.paymentId || `pay-${idx}`;
                    const isPending = p.status === "pending" || !p.status;
                    const isApproved = p.status === "completed";
                    const isExpired = Boolean(p.expiryDate && new Date(p.expiryDate) <= new Date());
                    const isActive = isApproved && !isExpired;

                    return (
                      <tr
                        key={paymentId}
                        className={`transition ${
                          isExpired
                            ? "bg-rose-950/20 text-rose-200"
                            : isPending
                            ? "bg-amber-950/10"
                            : "hover:bg-slate-800/30"
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white text-sm">{p.userName || "Customer"}</div>
                          <div className="text-slate-400 text-xs font-mono">{p.userEmail || "N/A"}</div>
                        </td>

                        <td className="py-3.5 px-4">
                          {p.screenshotUrl ? (
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedScreenshot({
                                  url: p.screenshotUrl!,
                                  user: p.userName || p.userEmail,
                                })
                              }
                              className="relative group w-12 h-12 rounded-lg overflow-hidden border border-slate-700 bg-slate-950 hover:border-purple-500 transition cursor-pointer"
                            >
                              <img
                                src={p.screenshotUrl}
                                alt="Payment Proof"
                                className="w-full h-full object-cover group-hover:scale-105 transition"
                              />
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-500 italic">No Screenshot</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 font-bold text-emerald-400">
                          PKR {(p.amount || 2000).toLocaleString()}
                        </td>

                        <td className="py-3.5 px-4 text-slate-400 text-xs">
                          {p.purchaseDate
                            ? new Date(p.purchaseDate).toLocaleDateString()
                            : "N/A"}
                        </td>

                        <td className="py-3.5 px-4">
                          {isPending && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold animate-pulse">
                              Pending Review
                            </span>
                          )}
                          {isActive && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                              Approved
                            </span>
                          )}
                          {isExpired && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40 text-xs font-bold">
                              Expired
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-right space-x-2">
                          {isPending && (
                            <button
                              onClick={() => handleApprovePayment(paymentId, p.userId)}
                              disabled={actionLoadingId === paymentId}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition cursor-pointer"
                            >
                              Approve
                            </button>
                          )}

                          {isPending && (
                            <button
                              onClick={() => handleRejectPayment(paymentId, p.userId)}
                              disabled={actionLoadingId === paymentId}
                              className="px-3 py-1.5 rounded-lg bg-slate-800 text-rose-400 border border-rose-900/40 text-xs transition cursor-pointer"
                            >
                              Reject
                            </button>
                          )}

                          <button
                            onClick={() => handleDeletePayment(paymentId, p.userId)}
                            disabled={actionLoadingId === paymentId}
                            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Screenshot Lightbox Modal */}
      {selectedScreenshot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="relative max-w-3xl w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col items-center">
            <button
              onClick={() => setSelectedScreenshot(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-white mb-3">
              Payment Proof: <span className="text-purple-400">{selectedScreenshot.user}</span>
            </h3>
            <img
              src={selectedScreenshot.url}
              alt="Payment Proof"
              className="max-h-[70vh] w-auto object-contain rounded-lg border border-slate-800"
            />
          </div>
        </div>
      )}
    </div>
  );
};

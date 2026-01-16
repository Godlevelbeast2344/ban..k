"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Banknote,
  Activity,
  Search,
  ArrowUpRight,
  ArrowDownLeft,
  Check,
  X,
  ShieldAlert,
  MoreVertical,
  ChevronRight,
  Plus,
  Minus,
  Settings,
  CreditCard
} from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // For the balance adjustment modal
  const [selectedAccount, setSelectedAccount] = useState<any>(null);
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustType, setAdjustType] = useState("CREDIT");
  const [adjustDesc, setAdjustDesc] = useState("");

  const fetchAdminData = async () => {
    try {
      const res = await fetch("/api/admin/overview");
      const data = await res.json();
      setStats(data.stats);
      setUsers(data.users);
      setWithdrawals(data.pendingWithdrawals);
      setLoading(false);
    } catch (err) {
      // Silent fail
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleWithdrawal = async (id: string, status: string) => {
    try {
      await fetch("/api/admin/withdrawals/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ withdrawalId: id, status }),
      });
      fetchAdminData();
    } catch (err) {
      console.error("Error updating withdrawal:", err);
    }
  };

  const handleAdjustBalance = async () => {
    try {
      const res = await fetch("/api/admin/adjust-balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: selectedAccount.id,
          amount: parseFloat(adjustAmount),
          type: adjustType,
          description: adjustDesc,
        }),
      });
      if (res.ok) {
        setSelectedAccount(null);
        setAdjustAmount("");
        setAdjustDesc("");
        fetchAdminData();
      }
    } catch (err) {
      console.error("Error adjusting balance:", err);
    }
  };

  if (loading) return <div className="p-10 text-center">Loading Mission Control...</div>;

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-light text-white tracking-tight uppercase tracking-widest">Mission Control</h1>
          <p className="text-slate-400 text-sm">Central Banking System Authority</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold uppercase tracking-widest animate-pulse">
            <Activity className="w-3 h-3 mr-2" />
            Live System Monitoring
          </div>
        </div>
      </div>

      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass p-6 rounded-3xl border border-white/5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">Total Clients</p>
            <Users className="w-4 h-4 text-amber-500" />
          </div>
          <h3 className="text-2xl font-bold text-white">{stats?.totalUsers || 0}</h3>
          <p className="text-[10px] text-emerald-500 mt-1 font-medium">+12% growth</p>
        </div>
        <div className="glass p-6 rounded-3xl border border-white/5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">Funds Under Mgmt</p>
            <Banknote className="w-4 h-4 text-amber-500" />
          </div>
          <h3 className="text-2xl font-bold text-white">{formatCurrency(stats?.totalFunds || 0)}</h3>
          <p className="text-[10px] text-slate-500 mt-1 font-medium">Authoritative Ledger Total</p>
        </div>
        <div className="glass p-6 rounded-3xl border border-white/5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">Pending Actions</p>
            <Activity className="w-4 h-4 text-amber-500" />
          </div>
          <h3 className="text-2xl font-bold text-white">{withdrawals.length}</h3>
          <p className="text-[10px] text-amber-500 mt-1 font-medium font-bold uppercase">Attention Required</p>
        </div>
        <div className="glass p-6 rounded-3xl border border-white/5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">System Status</p>
            <ShieldAlert className="w-4 h-4 text-emerald-500" />
          </div>
          <h3 className="text-2xl font-bold text-emerald-500 uppercase tracking-tighter">Secure</h3>
          <p className="text-[10px] text-slate-500 mt-1 font-medium uppercase tracking-widest">All protocols active</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* User Management */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-xl font-medium text-white flex items-center">
              <Users className="w-5 h-5 mr-3 text-amber-500" />
              Client Directory
            </h4>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search clients..."
                className="bg-white/5 border border-white/10 rounded-full py-1.5 pl-10 pr-4 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50 w-64"
              />
            </div>
          </div>

          <div className="glass rounded-3xl border border-white/5 overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/5 border-b border-white/5">
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400 font-bold">Client</th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400 font-bold">Account</th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400 font-bold">Balance</th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400 font-bold">Status</th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.filter((u: any) => u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase())).map((user: any) => (
                  <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{user.name}</p>
                          <p className="text-[10px] text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs font-mono text-slate-400">{user.accounts[0]?.accountNumber || "N/A"}</p>
                      <p className="text-[10px] text-amber-500 uppercase font-bold tracking-widest">{user.tier}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-white">{formatCurrency(user.accounts[0]?.balance || 0)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-widest border",
                        user.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"
                      )}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedAccount(user.accounts[0])}
                        className="p-2 hover:bg-amber-500/10 rounded-lg text-slate-400 hover:text-amber-500 transition-all"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pending Withdrawals */}
        <div className="space-y-6">
          <h4 className="text-xl font-medium text-white flex items-center">
            <ArrowDownLeft className="w-5 h-5 mr-3 text-amber-500" />
            Pending Transfers
          </h4>

          <div className="space-y-4">
            {withdrawals.length > 0 ? (
              withdrawals.map((w: any) => (
                <div key={w.id} className="glass p-5 rounded-2xl border border-white/5 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-medium text-white">{w.account.user.name}</p>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest">{w.bankName}</p>
                    </div>
                    <p className="text-sm font-bold text-white">{formatCurrency(w.amount)}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleWithdrawal(w.id, "COMPLETED")}
                      className="flex-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 text-[10px] font-bold uppercase tracking-widest py-2 rounded-lg transition-all flex items-center justify-center"
                    >
                      <Check className="w-3 h-3 mr-1" /> Approve
                    </button>
                    <button
                      onClick={() => handleWithdrawal(w.id, "REJECTED")}
                      className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-bold uppercase tracking-widest py-2 rounded-lg transition-all flex items-center justify-center"
                    >
                      <X className="w-3 h-3 mr-1" /> Reject
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="glass p-10 rounded-3xl border border-white/5 text-center text-slate-500 text-sm">
                No pending withdrawals.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Adjustment Modal (Simple implementation) */}
      {selectedAccount && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-lg glass p-8 rounded-3xl border border-white/10 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-medium text-white uppercase tracking-widest">Financial Authority</h3>
              <button onClick={() => setSelectedAccount(null)} className="text-slate-500 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                <p className="text-xs text-slate-500 uppercase tracking-widest mb-1">Target Account</p>
                <p className="text-lg font-medium text-white">{selectedAccount.user.name}</p>
                <p className="text-xs font-mono text-slate-400">{selectedAccount.accountNumber}</p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                   <button
                    onClick={() => setAdjustType("CREDIT")}
                    className={cn(
                      "py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest border transition-all",
                      adjustType === "CREDIT" ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500" : "bg-white/5 border-white/10 text-slate-500"
                    )}
                  >
                    <Plus className="w-3 h-3 inline mr-1" /> Credit Funds
                  </button>
                  <button
                    onClick={() => setAdjustType("DEBIT")}
                    className={cn(
                      "py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest border transition-all",
                      adjustType === "DEBIT" ? "bg-red-500/10 border-red-500/30 text-red-500" : "bg-white/5 border-white/10 text-slate-500"
                    )}
                  >
                    <Minus className="w-3 h-3 inline mr-1" /> Debit Funds
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider text-slate-400">Amount (USD)</label>
                  <input
                    type="number"
                    value={adjustAmount}
                    onChange={(e) => setAdjustAmount(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50"
                    placeholder="0.00"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider text-slate-400">Ledger Entry Description</label>
                  <input
                    type="text"
                    value={adjustDesc}
                    onChange={(e) => setAdjustDesc(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50"
                    placeholder="e.g. Monthly Interest Credit"
                  />
                </div>
              </div>

              <button
                onClick={handleAdjustBalance}
                className="w-full gold-gradient py-4 rounded-xl text-black font-bold uppercase tracking-widest text-sm"
              >
                Execute Ledger Change
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

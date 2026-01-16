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
import { apiRequest } from "@/lib/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  const [selectedAccount, setSelectedAccount] = useState<any>(null);
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustType, setAdjustType] = useState("DEPOSIT");
  const [adjustDesc, setAdjustDesc] = useState("");

  const fetchAdminData = async () => {
    try {
      const data = await apiRequest("/api/admin/overview");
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
      await apiRequest("/api/admin/withdrawals/update", {
        method: "POST",
        body: JSON.stringify({ withdrawalId: id, status }),
      });
      fetchAdminData();
    } catch (err) {
      // Silent fail
    }
  };

  const handleAdjustBalance = async () => {
    try {
      await apiRequest("/api/admin/adjust-balance", {
        method: "POST",
        body: JSON.stringify({
          accountId: selectedAccount.id,
          amount: parseFloat(adjustAmount),
          type: adjustType,
          description: adjustDesc,
        }),
      });
      setSelectedAccount(null);
      setAdjustAmount("");
      setAdjustDesc("");
      fetchAdminData();
    } catch (err) {
      // Silent fail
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

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass p-6 rounded-3xl border border-white/5">
          <p className="text-slate-400 text-xs uppercase tracking-widest font-bold mb-4">Total Clients</p>
          <h3 className="text-2xl font-bold text-white">{stats?.totalUsers || 0}</h3>
        </div>
        <div className="glass p-6 rounded-3xl border border-white/5">
          <p className="text-slate-400 text-xs uppercase tracking-widest font-bold mb-4">Funds Under Mgmt</p>
          <h3 className="text-2xl font-bold text-white">{formatCurrency(stats?.totalFunds || 0)}</h3>
        </div>
        <div className="glass p-6 rounded-3xl border border-white/5">
          <p className="text-slate-400 text-xs uppercase tracking-widest font-bold mb-4">Pending Actions</p>
          <h3 className="text-2xl font-bold text-white">{withdrawals.length}</h3>
        </div>
        <div className="glass p-6 rounded-3xl border border-white/5">
          <p className="text-slate-400 text-xs uppercase tracking-widest font-bold mb-4">System Status</p>
          <h3 className="text-2xl font-bold text-emerald-500 uppercase">Secure</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-xl font-medium text-white">Client Directory</h4>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search..."
              className="bg-white/5 border border-white/10 rounded-full py-1.5 px-4 text-xs text-white"
            />
          </div>

          <div className="glass rounded-3xl border border-white/5 overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/5 border-b border-white/5">
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400">Client</th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400">Account</th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400">Balance</th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400">Status</th>
                  <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((user: any) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-white">{user.name}</p>
                      <p className="text-[10px] text-slate-500">{user.email}</p>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-400">
                      {user.accounts[0]?.accountNumber}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-white">
                      {formatCurrency(user.accounts[0]?.balance || 0)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded-full text-[8px] font-bold uppercase bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => setSelectedAccount(user.accounts[0])} className="text-slate-400 hover:text-amber-500 transition-all">
                        <Settings className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <h4 className="text-xl font-medium text-white">Pending Transfers</h4>
          <div className="space-y-4">
            {withdrawals.map((w: any) => (
              <div key={w.id} className="glass p-5 rounded-2xl border border-white/5 space-y-4">
                <div className="flex justify-between">
                  <p className="text-xs font-medium text-white">{w.account.user.name}</p>
                  <p className="text-sm font-bold text-white">{formatCurrency(w.amount)}</p>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => handleWithdrawal(w.id, "COMPLETED")} className="flex-1 bg-emerald-500/10 text-emerald-500 text-[10px] font-bold py-2 rounded-lg">Approve</button>
                  <button onClick={() => handleWithdrawal(w.id, "REJECTED")} className="flex-1 bg-red-500/10 text-red-500 text-[10px] font-bold py-2 rounded-lg">Reject</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedAccount && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass p-8 rounded-3xl border border-white/10">
            <h3 className="text-xl font-medium text-white mb-6 uppercase tracking-widest">Financial Authority</h3>
            <div className="space-y-4">
               <input type="number" value={adjustAmount} onChange={(e) => setAdjustAmount(e.target.value)} placeholder="Amount" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white" />
               <input type="text" value={adjustDesc} onChange={(e) => setAdjustDesc(e.target.value)} placeholder="Description" className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white" />
               <button onClick={handleAdjustBalance} className="w-full gold-gradient py-4 rounded-xl text-black font-bold uppercase tracking-widest">Execute</button>
               <button onClick={() => setSelectedAccount(null)} className="w-full py-2 text-slate-500">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

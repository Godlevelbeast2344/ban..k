"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowDownLeft,
  Building2,
  User,
  CreditCard,
  Send,
  History,
  Loader2,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle
} from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";

export default function WithdrawalsPage() {
  const [amount, setAmount] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [routingNumber, setRoutingNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [withdrawals, setWithdrawals] = useState([]);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [account, setAccount] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [wRes, aRes] = await Promise.all([
        fetch("/api/withdrawals/history"),
        fetch("/api/account/details")
      ]);
      const wData = await wRes.json();
      const aData = await aRes.json();
      setWithdrawals(wData);
      setAccount(aData);
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await fetch("/api/withdrawals/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: account.id,
          amount: parseFloat(amount),
          bankName,
          accountName,
          accountNumber,
          routingNumber,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Withdrawal failed" });
      } else {
        setMessage({ type: "success", text: "Withdrawal request submitted for approval" });
        setAmount("");
        setBankName("");
        setAccountName("");
        setAccountNumber("");
        setRoutingNumber("");
        fetchData();
      }
    } catch (err) {
      setMessage({ type: "error", text: "An unexpected error occurred" });
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED": return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case "REJECTED": return <XCircle className="w-4 h-4 text-red-500" />;
      case "PENDING":
      case "REQUESTED": return <Clock className="w-4 h-4 text-amber-500" />;
      default: return <AlertCircle className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center space-x-4 mb-2">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center">
          <ArrowDownLeft className="w-6 h-6 text-amber-500" />
        </div>
        <div>
          <h1 className="text-3xl font-light text-white tracking-tight">Funds Transfer</h1>
          <p className="text-slate-400 text-sm">Securely transfer funds to external accounts worldwide.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Request Form */}
        <div className="glass p-8 rounded-3xl border border-white/5 space-y-6 h-fit">
          <h2 className="text-xl font-medium text-white mb-2">Initiate External Withdrawal</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {message.text && (
              <div className={cn(
                "p-4 rounded-xl text-sm border",
                message.type === "success" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-red-500/10 border-red-500/20 text-red-500"
              )}>
                {message.text}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-wider text-slate-400 font-medium">Withdrawal Amount (USD)</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">$</div>
                <input
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-8 pr-4 text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50 transition-all text-lg font-medium"
                  placeholder="0.00"
                  required
                />
              </div>
              {account && (
                <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">
                  Available for withdrawal: <span className="text-white">{formatCurrency(Number(account.availableBalance))}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wider text-slate-400 font-medium">Bank Name</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50 transition-all text-sm"
                    placeholder="e.g. Goldman Sachs"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wider text-slate-400 font-medium">Account Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50 transition-all text-sm"
                    placeholder="Beneficiary Name"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wider text-slate-400 font-medium">Account Number</label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50 transition-all text-sm"
                    placeholder="External Account #"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wider text-slate-400 font-medium">Routing / SWIFT</label>
                <div className="relative">
                  <Send className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={routingNumber}
                    onChange={(e) => setRoutingNumber(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50 transition-all text-sm"
                    placeholder="ABA or SWIFT BIC"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !account || Number(account.availableBalance) < Number(amount)}
              className="w-full gold-gradient py-4 rounded-xl text-black font-bold uppercase tracking-widest text-sm hover:opacity-90 transition-all flex items-center justify-center disabled:opacity-50 mt-4 shadow-xl shadow-amber-500/10"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Authorize Transfer"}
            </button>

            <p className="text-[10px] text-center text-slate-500 uppercase tracking-widest">
              Subject to multi-layer institutional verification & audit.
            </p>
          </form>
        </div>

        {/* Transfer History */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-medium text-white flex items-center">
              <History className="w-5 h-5 mr-3 text-amber-500" />
              Transfer Status
            </h2>
          </div>

          <div className="glass rounded-3xl border border-white/5 overflow-hidden divide-y divide-white/5">
            {withdrawals.length > 0 ? (
              withdrawals.map((w: any) => (
                <div key={w.id} className="p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-white">{w.bankName}</p>
                    <p className="text-xs text-slate-500">Account: ••••{w.accountNumber.slice(-4)}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{w.id}</p>
                  </div>
                  <div className="text-right space-y-2">
                    <p className="text-base font-bold text-white">{formatCurrency(Number(w.amount))}</p>
                    <div className={cn(
                      "inline-flex items-center px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      w.status === "COMPLETED" ? "bg-emerald-500/10 text-emerald-500" :
                      w.status === "REJECTED" ? "bg-red-500/10 text-red-500" :
                      "bg-amber-500/10 text-amber-500"
                    )}>
                      {getStatusIcon(w.status)}
                      <span className="ml-1.5">{w.status}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-20 text-center text-slate-500 space-y-4">
                <Clock className="w-10 h-10 mx-auto opacity-20" />
                <p>No transfer requests found.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

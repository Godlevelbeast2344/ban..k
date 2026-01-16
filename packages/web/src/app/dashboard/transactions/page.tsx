"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { apiRequest } from "@/lib/api";
import { formatCurrency, cn } from "@/lib/utils";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Search,
  Download,
  History
} from "lucide-react";
import { useState, useEffect } from "react";

export default function TransactionsPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      apiRequest("/api/account/details")
        .then(data => setEntries(data.ledgerEntries || []))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user]);

  return (
    <div className="space-y-10">
      <h1 className="text-3xl font-light text-white tracking-tight">Financial Ledger</h1>

      <div className="glass rounded-[2.5rem] border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/[0.02] text-[10px] uppercase tracking-[0.2em] text-slate-500 font-black">
                <th className="px-8 py-5">Date & Time</th>
                <th className="px-8 py-5">Description</th>
                <th className="px-8 py-5">Type</th>
                <th className="px-8 py-5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {entries.map((entry: any) => (
                <tr key={entry.id}>
                  <td className="px-8 py-6">
                    <p className="text-sm text-white">{new Date(entry.createdAt).toLocaleDateString()}</p>
                  </td>
                  <td className="px-8 py-6 text-sm text-slate-200">{entry.description}</td>
                  <td className="px-8 py-6">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{entry.type}</span>
                  </td>
                  <td className="px-8 py-6 text-right font-bold text-white">
                    {formatCurrency(Number(entry.amount))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

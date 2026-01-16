import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency, cn } from "@/lib/utils";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Search,
  Download,
  Filter,
  History
} from "lucide-react";
import { EntryType } from "@prisma/client";

export default async function TransactionsPage() {
  const session = await getServerSession(authOptions);

  const account = await prisma.account.findFirst({
    where: { userId: (session?.user as any).id },
    include: {
      ledgerEntries: {
        orderBy: { createdAt: "desc" },
      },
    }
  });

  if (!account) return <div>No account found.</div>;

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-light text-white mb-2 tracking-tight">Financial Ledger</h1>
          <p className="text-slate-400 text-sm">Comprehensive audit trail of all institutional activities.</p>
        </div>
        <div className="flex items-center space-x-4">
          <button className="glass px-4 py-2.5 rounded-xl text-slate-300 hover:text-white transition-all text-xs font-bold uppercase tracking-widest flex items-center border border-white/5">
            <Download className="w-4 h-4 mr-2" /> Export
          </button>
        </div>
      </div>

      <div className="glass rounded-[2.5rem] border border-white/5 overflow-hidden">
        <div className="p-8 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center space-x-6">
             <div className="flex items-center space-x-2 text-amber-500">
               <History className="w-5 h-5" />
               <span className="text-sm font-medium">All Activities</span>
             </div>
             <div className="h-4 w-[1px] bg-white/10" />
             <div className="text-slate-500 text-sm hover:text-slate-300 cursor-pointer transition-colors">Credits</div>
             <div className="text-slate-500 text-sm hover:text-slate-300 cursor-pointer transition-colors">Debits</div>
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search ledger entries..."
              className="bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-6 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50 w-full md:w-80 transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.02] text-[10px] uppercase tracking-[0.2em] text-slate-500 font-black">
                <th className="px-8 py-5">Date & Time</th>
                <th className="px-8 py-5">Description</th>
                <th className="px-8 py-5">Type</th>
                <th className="px-8 py-5">Reference</th>
                <th className="px-8 py-5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {account.ledgerEntries.length > 0 ? (
                account.ledgerEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="px-8 py-6">
                      <p className="text-sm text-white font-medium">{new Date(entry.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">{new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-3">
                        <div className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center",
                          entry.type === EntryType.CREDIT || entry.type === EntryType.INTEREST
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-red-500/10 text-red-500"
                        )}>
                           {entry.type === EntryType.CREDIT || entry.type === EntryType.INTEREST ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                        </div>
                        <span className="text-sm text-slate-200">{entry.description}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 bg-white/5 px-2 py-1 rounded-md">
                        {entry.type}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-[10px] font-mono text-slate-500 group-hover:text-slate-300 transition-colors uppercase">{entry.id.slice(0, 12)}...</p>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <p className={cn(
                        "text-base font-bold tracking-tight",
                        entry.type === EntryType.CREDIT || entry.type === EntryType.INTEREST ? "text-emerald-500" : "text-white"
                      )}>
                        {entry.type === EntryType.CREDIT || entry.type === EntryType.INTEREST ? "+" : "-"}
                        {formatCurrency(Number(entry.amount))}
                      </p>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-slate-500 space-y-4">
                     <History className="w-12 h-12 mx-auto opacity-10" />
                     <p>No historical data available in the ledger.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

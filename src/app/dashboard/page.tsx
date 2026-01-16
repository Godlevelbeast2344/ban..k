import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import {
  TrendingUp,
  Wallet,
  CreditCard,
  Clock,
  ChevronRight,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRightLeft
} from "lucide-react";
import Link from "next/link";
import { EntryType } from "@prisma/client";
import Counter from "@/components/ui/Counter";
import HolographicCard from "@/components/banking/HolographicCard";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  const user = await prisma.user.findUnique({
    where: { id: (session?.user as any).id },
    include: {
      accounts: {
        include: {
          ledgerEntries: {
            orderBy: { createdAt: "desc" },
            take: 5,
          },
          cards: true,
        }
      }
    }
  });

  if (!user || user.accounts.length === 0) {
    return <div>Loading account data...</div>;
  }

  const account = user.accounts[0];
  const balance = Number(account.balance);
  const available = Number(account.availableBalance);
  const pending = Number(account.pendingBalance);

  return (
    <div className="space-y-10">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-light text-white mb-2 tracking-tight">
            Welcome back, <span className="font-semibold">{user.name?.split(' ')[0]}</span>
          </h1>
          <p className="text-slate-400">Here is your private banking overview for today.</p>
        </div>
        <div className="flex items-center space-x-3 text-xs uppercase tracking-widest font-medium">
          <span className="px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
            {user.tier} Tier
          </span>
          <span className="px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
            {user.status}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-8 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-amber-500/30 transition-all duration-500">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
            <Wallet className="w-20 h-20 text-amber-500" />
          </div>
          <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-4">Total Balance</p>
          <h3 className="text-4xl font-bold tracking-tighter text-white mb-2">
            $<Counter value={balance} />
          </h3>
          <div className="flex items-center text-xs text-emerald-500 font-medium">
            <TrendingUp className="w-3 h-3 mr-1" />
            <span>+2.4% simulation growth</span>
          </div>
        </div>

        <div className="glass p-8 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-slate-400/30 transition-all duration-500">
          <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-4">Available Funds</p>
          <h3 className="text-4xl font-bold tracking-tighter text-white mb-2">
            $<Counter value={available} />
          </h3>
          <p className="text-xs text-slate-500">Liquid and ready for use</p>
        </div>

        <div className="glass p-8 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-blue-400/30 transition-all duration-500">
          <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-4">Pending Processing</p>
          <h3 className="text-4xl font-bold tracking-tighter text-white mb-2">
            $<Counter value={pending} />
          </h3>
          <p className="text-xs text-slate-500">Currently in verification</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-xl font-medium text-white flex items-center">
              <Clock className="w-5 h-5 mr-3 text-amber-500" />
              Recent Ledger Entries
            </h4>
            <Link href="/dashboard/transactions" className="text-sm text-amber-500 hover:text-amber-400 flex items-center group">
              View All <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="glass rounded-3xl border border-white/5 overflow-hidden">
            <div className="divide-y divide-white/5">
              {account.ledgerEntries.length > 0 ? (
                account.ledgerEntries.map((entry) => (
                  <div key={entry.id} className="p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center",
                        entry.type === EntryType.CREDIT || entry.type === EntryType.INTEREST
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-red-500/10 text-red-500"
                      )}>
                        {entry.type === EntryType.CREDIT || entry.type === EntryType.INTEREST
                          ? <ArrowDownLeft className="w-6 h-6" />
                          : <ArrowUpRight className="w-6 h-6" />
                        }
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{entry.description}</p>
                        <p className="text-xs text-slate-500">{new Date(entry.createdAt).toLocaleDateString()} • {entry.type}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "text-base font-bold",
                        entry.type === EntryType.CREDIT || entry.type === EntryType.INTEREST ? "text-emerald-500" : "text-white"
                      )}>
                        {entry.type === EntryType.CREDIT || entry.type === EntryType.INTEREST ? "+" : "-"}
                        {formatCurrency(Number(entry.amount))}
                      </p>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest">Confirmed</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-10 text-center text-slate-500">No transactions recorded yet.</div>
              )}
            </div>
          </div>
        </div>

        {/* Account Details & Cards */}
        <div className="space-y-10">
          <div className="space-y-6">
            <h4 className="text-xl font-medium text-white flex items-center">
              <CreditCard className="w-5 h-5 mr-3 text-amber-500" />
              Active Cards
            </h4>

            {account.cards.length > 0 ? (
              <HolographicCard card={account.cards[0]} />
            ) : (
              <div className="glass p-8 rounded-3xl border border-white/5 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto">
                  <CreditCard className="w-6 h-6 text-slate-500" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">No active virtual cards.</p>
                  <button className="text-xs text-amber-500 mt-2 hover:underline">Request Instant Issuance</button>
                </div>
              </div>
            )}
          </div>

          <div className="glass p-6 rounded-3xl border border-white/5 space-y-4">
            <h5 className="text-sm font-medium text-slate-400 uppercase tracking-widest">Account Details</h5>
            <div>
              <p className="text-[10px] uppercase text-slate-500">Account Number</p>
              <p className="text-sm font-mono text-white">{account.accountNumber}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-slate-500">IBAN</p>
              <p className="text-sm font-mono text-white truncate">{account.iban}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-slate-500">Currency</p>
              <p className="text-sm font-medium text-white">{account.currency}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  CreditCard,
  ArrowUpRight,
  ArrowDownLeft,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  User as UserIcon,
  ChevronRight
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: any;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Transactions", href: "/dashboard/transactions", icon: ArrowUpRight },
  { label: "Withdrawals", href: "/dashboard/withdrawals", icon: ArrowDownLeft },
  { label: "Cards", href: "/dashboard/cards", icon: CreditCard },
  { label: "Concierge", href: "/dashboard/chat", icon: MessageSquare },
  { label: "Admin Control", href: "/dashboard/admin", icon: ShieldCheck, adminOnly: true },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth/signin");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  const userRole = user.role;
  const filteredNavItems = navItems.filter(item => !item.adminOnly || userRole === "ADMIN");

  return (
    <div className="min-h-screen bg-[#050505] text-white flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-72 border-r border-white/5 bg-[#0a0a0a] z-30">
        <div className="p-8">
          <Link href="/dashboard" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 p-[1px]">
              <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-amber-500" />
              </div>
            </div>
            <div>
              <h1 className="text-lg font-light tracking-widest uppercase group-hover:text-amber-500 transition-colors">Space X. KB</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest -mt-1">Private Bank</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {filteredNavItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group",
                  isActive
                    ? "bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-[0_0_15px_rgba(212,175,55,0.05)]"
                    : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-amber-500" : "group-hover:text-white")} />
                <span className="text-sm font-medium tracking-wide">{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(212,175,55,0.8)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 mt-auto border-t border-white/5">
          <div className="bg-white/5 rounded-2xl p-4 mb-4 border border-white/5">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-slate-400" />
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium truncate">{user.name}</p>
                <p className="text-[10px] text-amber-500 uppercase tracking-widest">{user.tier} Client</p>
              </div>
            </div>
            <button
              onClick={() => { logout(); router.push("/auth/signin"); }}
              className="w-full flex items-center justify-center space-x-2 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm"
            >
              <LogOut className="w-4 h-4" />
              <span>Secure Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-6 lg:px-10 bg-[#050505]/80 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center lg:hidden">
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-slate-400">
              <Menu className="w-6 h-6" />
            </button>
            <span className="ml-4 font-light tracking-widest uppercase text-sm">Space X. KB</span>
          </div>

          <div className="hidden lg:block">
            <h2 className="text-lg font-light tracking-widest uppercase">
              {navItems.find(item => item.href === pathname)?.label || "Overview"}
            </h2>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="p-2.5 rounded-full bg-white/5 border border-white/5 text-slate-400 hover:text-white transition-all relative"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-amber-500 rounded-full border border-black shadow-[0_0_5px_rgba(212,175,55,1)]" />
            </button>
            <div className="h-8 w-[1px] bg-white/10 mx-2" />
            <div className="flex items-center space-x-3 px-3 py-1.5 rounded-full bg-white/5 border border-white/5">
              <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center">
                <span className="text-[10px] font-bold text-black">{user.name?.charAt(0)}</span>
              </div>
              <span className="text-sm font-medium hidden sm:inline-block">Elite Portal</span>
            </div>
          </div>
        </header>

        {/* Impersonation Banner */}
        {(session.user as any).impersonating && (
          <div className="bg-red-600 text-white py-2 px-6 flex items-center justify-between animate-pulse">
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Impersonation Mode - Read Only</span>
            </div>
            <button className="text-[10px] underline uppercase font-bold">Exit Mode</button>
          </div>
        )}

        {/* Page Content */}
        <div className="flex-1 p-6 lg:p-10 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-80 bg-[#0a0a0a] border-r border-white/5 z-50 lg:hidden flex flex-col"
            >
              <div className="p-8 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <ShieldCheck className="w-8 h-8 text-amber-500" />
                  <span className="font-light tracking-widest uppercase">Space X. KB</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-400">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
                {filteredNavItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center space-x-3 px-4 py-4 rounded-xl transition-all",
                      pathname === item.href ? "bg-amber-500/10 text-amber-500" : "text-slate-400"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                ))}
              </nav>

              <div className="p-6 border-t border-white/5">
                <button
                  onClick={() => { logout(); router.push("/auth/signin"); }}
                  className="w-full flex items-center justify-center space-x-2 py-4 rounded-xl bg-white/5 text-slate-400"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

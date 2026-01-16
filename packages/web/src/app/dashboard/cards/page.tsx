"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CreditCard,
  ShieldCheck,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Info,
  Settings
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/api";
import HolographicCard from "@/components/banking/HolographicCard";

export default function CardsPage() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCards = async () => {
    try {
      const data = await apiRequest("/api/account/cards");
      setCards(data);
      setLoading(false);
    } catch (err) {
      // Silent fail
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  if (loading) return <div className="p-10 text-center">Loading Secure Card Data...</div>;

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-light text-white mb-2 tracking-tight">Virtual Instruments</h1>
          <p className="text-slate-400 text-sm">Manage your elite payment cards and digital security.</p>
        </div>
        <button className="gold-gradient px-6 py-2.5 rounded-xl text-black font-bold uppercase tracking-widest text-xs flex items-center shadow-lg shadow-amber-500/10 hover:opacity-90 transition-all">
          <Plus className="w-4 h-4 mr-2" /> Request New Card
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-8">
          {cards.length > 0 ? (
            cards.map((card: any) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="group relative"
              >
                <HolographicCard card={card} />

                {/* Card Controls */}
                <div className="mt-6 flex space-x-4">
                   <button className="flex-1 glass py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center border border-white/5">
                     <Lock className="w-3 h-3 mr-2 text-amber-500" /> Freeze Card
                   </button>
                   <button className="flex-1 glass py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center border border-white/5">
                     <Settings className="w-3 h-3 mr-2 text-amber-500" /> Limits
                   </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="p-20 text-center glass rounded-3xl border border-white/5">
              <CreditCard className="w-12 h-12 mx-auto text-slate-700 mb-4" />
              <p className="text-slate-500">No active virtual instruments found.</p>
            </div>
          )}
        </div>

        <div className="space-y-8">
           <div className="glass p-8 rounded-[2rem] border border-white/5 space-y-6">
             <h3 className="text-xl font-medium text-white flex items-center">
               <ShieldCheck className="w-5 h-5 mr-3 text-amber-500" />
               Security Configuration
             </h3>
             <div className="space-y-4">
                {[
                  { label: "Contactless Payments", status: "Enabled", desc: "Allow card-less transactions at terminals" },
                  { label: "International Use", status: "Elite Only", desc: "Global transaction capability" },
                  { label: "Online Purchase Protection", status: "Active", desc: "Multi-factor authentication for web orders" },
                  { label: "Real-time Alerts", status: "Enabled", desc: "Instant notifications for all activity" }
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center p-4 rounded-2xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5">
                    <div>
                      <p className="text-sm font-medium text-white">{item.label}</p>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">{item.desc}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-amber-500 uppercase tracking-widest">{item.status}</p>
                    </div>
                  </div>
                ))}
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}

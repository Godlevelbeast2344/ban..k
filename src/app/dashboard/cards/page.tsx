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

export default function CardsPage() {
  const [cards, setCards] = useState([]);
  const [showCvv, setShowCvv] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  const fetchCards = async () => {
    try {
      const res = await fetch("/api/account/cards");
      const data = await res.json();
      setCards(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching cards:", err);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const toggleCvv = (id: string) => {
    setShowCvv(prev => ({ ...prev, [id]: !prev[id] }));
  };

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
                {/* 3D-ish Card Effect */}
                <div className={cn(
                  "w-full h-64 rounded-[2rem] p-8 flex flex-col justify-between relative overflow-hidden shadow-2xl transition-all duration-700",
                  card.type === "DEBIT" ? "gold-gradient" : "silver-gradient"
                )}>
                  {/* Hologram/Reflections */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-30 group-hover:translate-x-full transition-transform duration-1000" />

                  <div className="flex justify-between items-start z-10">
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.3em] text-black/60 font-black">Space X. KB Private</p>
                      <h2 className="text-2xl font-black text-black italic tracking-tighter">PREMIUM {card.type}</h2>
                    </div>
                    <div className="w-14 h-12 bg-black/5 rounded-xl flex items-center justify-center border border-black/10">
                      <ShieldCheck className="w-8 h-8 text-black/80" />
                    </div>
                  </div>

                  <div className="z-10">
                    <div className="flex items-center space-x-4 mb-6">
                      <div className="w-12 h-9 bg-gradient-to-br from-yellow-600/20 to-yellow-800/40 rounded-md border border-black/10 overflow-hidden relative">
                         <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-black/10" />
                         <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[1px] bg-black/10" />
                      </div>
                      <p className="text-2xl font-mono text-black tracking-[0.25em] drop-shadow-sm">
                        •••• •••• •••• {card.cardNumber.slice(-4)}
                      </p>
                    </div>

                    <div className="flex justify-between items-end">
                      <div className="space-y-1">
                        <p className="text-[8px] uppercase tracking-widest text-black/50 font-bold">Account Holder</p>
                        <p className="text-sm font-black text-black uppercase tracking-tight">{card.cardHolder}</p>
                      </div>
                      <div className="flex space-x-8">
                        <div className="space-y-1">
                          <p className="text-[8px] uppercase tracking-widest text-black/50 font-bold">Expires</p>
                          <p className="text-sm font-black text-black">{card.expiryMonth.toString().padStart(2, '0')}/{card.expiryYear.toString().slice(-2)}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[8px] uppercase tracking-widest text-black/50 font-bold">CVV</p>
                          <p className="text-sm font-black text-black flex items-center">
                            {showCvv[card.id] ? card.cvv : "•••"}
                            <button onClick={() => toggleCvv(card.id)} className="ml-2">
                              {showCvv[card.id] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            </button>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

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

           <div className="bg-amber-500/5 border border-amber-500/10 p-6 rounded-2xl flex items-start space-x-4">
             <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
             <div>
               <p className="text-sm font-medium text-amber-200">Elite Cardholder Benefits</p>
               <p className="text-xs text-amber-500/70 mt-1 leading-relaxed">
                 As a Space X. KB private banking client, your virtual cards feature institutional-grade encryption and 0% liability for unauthorized usage.
               </p>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}

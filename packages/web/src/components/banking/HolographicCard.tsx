"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import React, { useState } from "react";
import { ShieldCheck, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export default function HolographicCard({ card }: { card: any }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

  const [showCvv, setShowCvv] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div className="perspective-1000">
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className={cn(
          "w-full h-64 rounded-[2rem] p-8 flex flex-col justify-between relative overflow-hidden shadow-2xl transition-all duration-300",
          card.currency === "BTC" ? "silver-gradient" : "gold-gradient"
        )}
      >
        {/* Holographic Overlays */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent opacity-30 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent)] opacity-50" />

        <div className="flex justify-between items-start z-10" style={{ transform: "translateZ(50px)" }}>
          <div className="space-y-1">
            <p className="text-[10px] uppercase tracking-[0.3em] text-black/60 font-black">Space X. KB Private</p>
            <h2 className="text-2xl font-black text-black italic tracking-tighter">PREMIUM DEBIT</h2>
          </div>
          <div className="w-14 h-12 bg-black/5 rounded-xl flex items-center justify-center border border-black/10">
            <ShieldCheck className="w-8 h-8 text-black/80" />
          </div>
        </div>

        <div className="z-10" style={{ transform: "translateZ(80px)" }}>
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-12 h-9 bg-gradient-to-br from-yellow-600/20 to-yellow-800/40 rounded-md border border-black/10 relative">
               <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-black/20" />
            </div>
            <p className="text-2xl font-mono text-black tracking-[0.25em] drop-shadow-md">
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
                  {showCvv ? card.cvv : "•••"}
                  <button onClick={() => setShowCvv(!showCvv)} className="ml-2">
                    {showCvv ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

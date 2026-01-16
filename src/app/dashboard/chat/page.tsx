"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  MessageSquare,
  ShieldCheck,
  User,
  Loader2,
  Clock,
  MoreVertical,
  Paperclip,
  CheckCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";

export default function ChatPage() {
  const { data: session } = useSession();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await fetch("/api/chat/messages");
      const data = await res.json();
      setMessages(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSending(true);
    try {
      const res = await fetch("/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newMessage }),
      });

      if (res.ok) {
        setNewMessage("");
        fetchMessages();
      }
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col space-y-6">
      <div className="flex items-center justify-between border-b border-white/5 pb-6">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
            <ShieldCheck className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <h1 className="text-2xl font-light text-white tracking-tight uppercase tracking-widest">Private Concierge</h1>
            <p className="text-slate-400 text-xs flex items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2 shadow-[0_0_5px_rgba(16,185,129,1)]" />
              Institutional Support Active
            </p>
          </div>
        </div>
        <button className="p-2 text-slate-500 hover:text-white">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 glass rounded-3xl border border-white/5 overflow-hidden flex flex-col relative">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-500/[0.02] to-transparent pointer-events-none" />

        {/* Messages Container */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-8 scroll-smooth"
        >
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
            </div>
          ) : messages.length > 0 ? (
            messages.map((msg: any) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex items-start space-x-4 max-w-[85%] lg:max-w-[70%]",
                  msg.isAdmin ? "mr-auto" : "ml-auto flex-row-reverse space-x-reverse"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center shrink-0 border",
                  msg.isAdmin
                    ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
                    : "bg-white/5 border-white/10 text-slate-400"
                )}>
                  {msg.isAdmin ? <ShieldCheck className="w-5 h-5" /> : <User className="w-5 h-5" />}
                </div>

                <div className="space-y-2">
                  <div className={cn(
                    "p-5 rounded-[1.5rem] shadow-xl",
                    msg.isAdmin
                      ? "bg-white/5 border border-white/10 text-slate-200 rounded-tl-none"
                      : "gold-gradient text-black font-medium rounded-tr-none"
                  )}>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                  <div className={cn(
                    "flex items-center text-[10px] uppercase tracking-widest text-slate-500 font-bold px-2",
                    msg.isAdmin ? "justify-start" : "justify-end"
                  )}>
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {!msg.isAdmin && (
                      <>
                        <span className="mx-2">•</span>
                        <CheckCheck className="w-3 h-3 text-emerald-500" />
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
                <MessageSquare className="w-10 h-10 text-slate-600" />
              </div>
              <div>
                <h3 className="text-white font-medium mb-1">Begin Secure Communication</h3>
                <p className="text-slate-500 text-xs max-w-xs mx-auto">
                  Our private banking concierge is available 24/7 for high-value transactions and advisory services.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-6 border-t border-white/5 bg-black/20 backdrop-blur-md">
          <form onSubmit={handleSendMessage} className="relative flex items-center space-x-4">
            <button type="button" className="p-2 text-slate-500 hover:text-white transition-colors">
              <Paperclip className="w-5 h-5" />
            </button>
            <div className="flex-1 relative">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Message your private concierge..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-6 pr-14 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50 transition-all placeholder:text-slate-600"
              />
              <button
                type="submit"
                disabled={sending || !newMessage.trim()}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-xl gold-gradient text-black hover:opacity-90 transition-all disabled:opacity-50"
              >
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

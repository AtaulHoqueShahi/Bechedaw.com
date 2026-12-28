"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { Bot, Send, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiPost } from "@/lib/api";
import type { ApiResponse, Listing } from "@/lib/types";
import { bdt } from "@/lib/format";

interface Msg { role: "user" | "ai"; text: string; listings?: Listing[] }

export default function AssistantChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "ai", text: "Hi, I'm the Bechedaw Assistant. Tell me what you're looking for — for example “used iPhone under 30000 in Dhaka” — and I'll search real listings for you." },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput("");
    setBusy(true);
    try {
      const res = await apiPost<ApiResponse<{ reply: string; listings: Listing[] }>>("/ai-assistant/chat", { message: text });
      setMsgs((m) => [...m, { role: "ai", text: res.data?.reply || "I couldn't find anything matching that.", listings: res.data?.listings || [] }]);
    } catch {
      setMsgs((m) => [...m, { role: "ai", text: "Sorry — the assistant is having trouble right now. Please try again or browse listings directly." }]);
    } finally {
      setBusy(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-24 right-4 z-50 flex h-[min(560px,78vh)] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl sm:right-6"
            aria-label="Bechedaw Assistant chat"
          >
            <header className="flex items-center gap-3 bg-teal-800 px-4 py-3.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15"><Bot className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">Bechedaw Assistant</p>
                <p className="text-xs text-teal-100">Real listings from our marketplace</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded-lg p-1.5 hover:bg-white/15"><X className="h-5 w-5" /></button>
            </header>
            <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-4 py-4">
              {msgs.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <div className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "rounded-br-md bg-teal-700 text-white" : "rounded-bl-md bg-white text-slate-800 shadow-sm"}`}>
                    <p>{m.text}</p>
                    {m.listings && m.listings.length > 0 && (
                      <div className="mt-2.5 space-y-2">
                        {m.listings.map((l) => (
                          <Link key={l._id} href={`/listings/${l._id}`} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2 transition hover:border-teal-600">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={l.images?.[0] || ""} alt="" className="h-10 w-12 rounded-lg object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-semibold text-slate-900">{l.title}</span>
                              <span className="block text-xs text-teal-800">{bdt(l.price)} · {l.location}</span>
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {busy && (
                <div className="flex justify-start" aria-live="polite">
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-teal-600" /><span className="h-2 w-2 animate-bounce rounded-full bg-teal-600 [animation-delay:120ms]" /><span className="h-2 w-2 animate-bounce rounded-full bg-teal-600 [animation-delay:240ms]" />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
            <form onSubmit={send} className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-3">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Describe what you need…" aria-label="Message the assistant"
                className="min-w-0 flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20" />
              <button disabled={busy || !input.trim()} aria-label="Send message" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white transition hover:bg-teal-800 disabled:opacity-40">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
      <button onClick={() => setOpen((v) => !v)} aria-label={open ? "Close Bechedaw Assistant" : "Open Bechedaw Assistant"}
        className="fixed bottom-5 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-teal-700 text-white shadow-xl transition hover:bg-teal-800 sm:right-6">
        {open ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
      </button>
    </>
  );
}

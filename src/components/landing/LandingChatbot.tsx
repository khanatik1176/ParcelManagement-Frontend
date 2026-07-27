"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Send, X } from "lucide-react";
import { useMemo, useState } from "react";

import { brand } from "@/lib/brand";
import { demoTrackingNumbers } from "@/lib/demo-accounts";

type Msg = { from: "bot" | "user"; text: string };

const FAQS: Array<{ q: string; a: string }> = [
  {
    q: "How do I track a parcel?",
    a: `Use the Track section on this page or enter a tracking number like ${demoTrackingNumbers[0]}.`,
  },
  {
    q: "What areas do you cover?",
    a: "Corvora covers major Bangladesh cities including Dhaka, Chattogram, Sylhet, Rajshahi, Khulna, Barishal, Rangpur, and Mymensingh — with denser hub coverage in Dhaka & CTG.",
  },
  {
    q: "How is delivery fare calculated?",
    a: "Fare depends on weight, distance, area surcharge, COD fee, and optional express. Try the fare estimator in the hero for an approximate BDT quote.",
  },
  {
    q: "What is COD?",
    a: "Cash on Delivery — the rider collects payment from the receiver and Corvora settles with the merchant after successful delivery.",
  },
  {
    q: "How do merchants book parcels?",
    a: "Sign in as a merchant (e.g. merchant.dhaka) from the login page, then create parcels from your merchant account.",
  },
  {
    q: "Support phone?",
    a: "Call +880 9612-345000 (9am–9pm BST) or email hello@corvora.com.bd.",
  },
];

function replyFor(input: string): string {
  const text = input.toLowerCase();
  const hit = FAQS.find(
    (f) =>
      text.includes(f.q.toLowerCase().slice(0, 12)) ||
      f.q.toLowerCase().split(" ").some((w) => w.length > 4 && text.includes(w)),
  );
  if (hit) return hit.a;
  if (text.includes("track")) return FAQS[0].a;
  if (text.includes("fare") || text.includes("price") || text.includes("charge"))
    return FAQS[2].a;
  if (text.includes("cod")) return FAQS[3].a;
  if (text.includes("cover") || text.includes("dhaka") || text.includes("area"))
    return FAQS[1].a;
  if (text.includes("hello") || text.includes("hi") || text.includes("salam"))
    return `Assalamu alaikum! I'm the ${brand.name} assistant. Ask about tracking, fare, COD, or coverage in Bangladesh.`;
  return `I can help with tracking, fare estimates, COD, and Bangladesh coverage. Try one of the quick questions below, or email hello@corvora.com.bd.`;
}

export function LandingChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    {
      from: "bot",
      text: `Hi! I'm the ${brand.name} assistant for Bangladesh logistics. How can I help?`,
    },
  ]);

  const quick = useMemo(() => FAQS.slice(0, 4).map((f) => f.q), []);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      { from: "user", text: trimmed },
      { from: "bot", text: replyFor(trimmed) },
    ]);
    setInput("");
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 md:right-6 md:bottom-6">
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className="flex h-[28rem] w-[min(100vw-2rem,22rem)] flex-col overflow-hidden rounded-[1.25rem] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)]"
          >
            <div className="flex items-center justify-between bg-[var(--accent)] px-4 py-3 text-[var(--accent-foreground)]">
              <div>
                <p className="text-sm font-semibold">{brand.name} Assist</p>
                <p className="text-[11px] opacity-80">Bangladesh support · Online</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/15"
                aria-label="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
              {messages.map((m, i) => (
                <div
                  key={`${m.from}-${i}`}
                  className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                      m.from === "user"
                        ? "rounded-br-md bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "rounded-bl-md bg-[var(--surface-muted)] text-[var(--foreground)]"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {quick.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => send(q)}
                    className="rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <form
              className="flex items-center gap-2 border-t border-[var(--border)] p-2.5"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about tracking, fare…"
                className="h-10 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-sm outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]"
                aria-label="Send"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-14 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-foreground)] shadow-[var(--shadow-lg)]"
        aria-label="Open assistance chat"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">Assist</span>
      </motion.button>
    </div>
  );
}

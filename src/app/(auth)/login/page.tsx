"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, ScanLine, Sparkles, Zap } from "lucide-react";

import { DemoCredentialsButton } from "@/components/auth/DemoCredentialsButton";
import { BrandLockup, BrandMark } from "@/components/brand/BrandMark";
import { LoginForm } from "@/components/LoginForm";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { brand } from "@/lib/brand";

export default function LoginPage() {
  const [preset, setPreset] = useState<{ username: string; password: string } | null>(
    null,
  );

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070408]">
      <div className="absolute inset-0">
        <Image
          src="/brand/login-hero.jpg"
          alt=""
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(7,4,8,0.88)_0%,rgba(7,4,8,0.72)_42%,rgba(90,12,24,0.55)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(224,107,122,0.28),transparent_35%)]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:48px_48px]" />
      </div>

      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-[18%] h-72 w-72 rounded-full bg-[#e06b7a]/25 blur-3xl"
        animate={{ opacity: [0.25, 0.55, 0.25], scale: [1, 1.15, 1] }}
        transition={{ duration: 8, repeat: Infinity }}
      />

      <div className="relative z-10 flex min-h-screen flex-col lg:grid lg:grid-cols-[1.05fr_0.95fr]">
        <section className="flex flex-col justify-between px-6 py-6 md:px-10 md:py-8">
          <div className="flex items-center justify-between gap-3">
            <BrandLockup inverted />
            <div className="flex items-center gap-2 lg:hidden">
              <DemoCredentialsButton onFill={(u, p) => setPreset({ username: u, password: p })} />
              <ThemeToggle />
            </div>
          </div>

          <div className="hidden max-w-xl py-16 lg:block">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/85 backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#e06b7a]" />
              Bangladesh logistics
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06, duration: 0.5 }}
              className="font-[family-name:var(--font-display)] text-5xl font-semibold leading-[1.02] tracking-tight text-white xl:text-6xl"
            >
              Move every parcel
              <span className="block text-[#e06b7a]">across Bangladesh.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.16 }}
              className="mt-5 max-w-md text-base leading-relaxed text-white/65"
            >
              {brand.name} powers hubs in Dhaka, Chattogram, Sylhet and beyond — for merchants,
              riders, and branch teams.
            </motion.p>

            <div className="mt-8 flex flex-wrap gap-3">
              {[
                { icon: Zap, label: "Same-day metro" },
                { icon: ScanLine, label: "Live tracking" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white/80 backdrop-blur-md"
                >
                  <item.icon className="h-3.5 w-3.5 text-[#e06b7a]" />
                  {item.label}
                </div>
              ))}
            </div>
          </div>

          <p className="hidden text-xs text-white/40 lg:block">
            © {new Date().getFullYear()} {brand.name} Bangladesh.
          </p>
        </section>

        <section className="flex flex-1 items-center justify-center px-5 pb-10 pt-4 md:px-10 lg:justify-end lg:pr-12 lg:pb-8">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[420px]"
          >
            <div className="mb-4 hidden justify-end gap-2 lg:mb-5 lg:flex">
              <DemoCredentialsButton
                onFill={(u, p) => setPreset({ username: u, password: p })}
              />
              <ThemeToggle />
            </div>

            <div className="relative overflow-hidden rounded-[1.5rem] border border-white/20 bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl dark:bg-[rgba(20,16,18,0.78)]">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#e06b7a] to-transparent" />

              <div className="relative border-b border-[var(--border)]/80 px-6 py-6 md:px-7">
                <div className="mb-4 flex items-center gap-3">
                  <BrandMark
                    size={44}
                    className="rounded-2xl shadow-[var(--shadow-md)] ring-1 ring-[var(--border)]"
                  />
                  <div>
                    <p className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
                      {brand.name}
                    </p>
                    <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
                      Sign in
                    </p>
                  </div>
                </div>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
                  Welcome back
                </h2>
                <p className="mt-1.5 text-sm text-[var(--muted)]">
                  Tap the key icon for demo accounts during testing.
                </p>
              </div>

              <div className="relative px-6 py-6 md:px-7 md:py-7">
                <Suspense fallback={<p className="text-sm text-[var(--muted)]">Loading…</p>}>
                  <LoginForm preset={preset} />
                </Suspense>
                <p className="mt-6 flex items-center gap-1.5 text-xs text-[var(--muted)]">
                  New here?
                  <a
                    href="/"
                    className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
                  >
                    Explore {brand.name}
                    <ArrowRight className="h-3 w-3" />
                  </a>
                </p>
              </div>
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock3,
  MapPinned,
  Package,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";

import { BrandLockup } from "@/components/brand/BrandMark";
import { FareEstimator } from "@/components/landing/FareEstimator";
import { LandingChatbot } from "@/components/landing/LandingChatbot";
import { ParcelTracker } from "@/components/landing/ParcelTracker";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { SectionReveal, Stagger, StaggerItem } from "@/components/ui/motion";
import { brand } from "@/lib/brand";
import { bdCities } from "@/lib/demo-accounts";

const padX = "px-4 md:px-6 lg:px-8";
const padY = "py-10 md:py-14";

const nav = [
  { href: "#estimate", label: "Fare" },
  { href: "#track", label: "Track" },
  { href: "#coverage", label: "Coverage" },
  { href: "#how", label: "How it works" },
  { href: "#contact", label: "Contact" },
];

const steps = [
  {
    title: "Book from your shop",
    body: "Merchants in Dhaka, CTG & beyond create parcels with COD in seconds.",
    icon: Package,
  },
  {
    title: "Hub sorting",
    body: "Branch teams scan, assign riders, and move inventory across Corvora hubs.",
    icon: Building2,
  },
  {
    title: "Doorstep delivery",
    body: "Riders complete COD collection with live status for senders and receivers.",
    icon: Truck,
  },
];

const testimonials = [
  {
    name: "Farhan Chowdhury",
    role: "Founder, StyleMart · Gulshan",
    quote:
      "Corvora cut our failed deliveries in Dhaka. COD settlement is finally predictable.",
  },
  {
    name: "Nusrat Jahan",
    role: "Ops Lead · Chattogram",
    quote:
      "Hub tools for Agrabad are clear — assignments and monitoring in one console.",
  },
  {
    name: "Riya Ahmed",
    role: "Receiver · Dhanmondi",
    quote: "Tracking updates feel trustworthy. I always know when my parcel is out.",
  },
];

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[var(--background)] text-[var(--foreground)]">
      <div className="app-canvas absolute inset-0 -z-10" />

      <header className="glass-topbar sticky top-0 z-40 border-b border-[var(--border)]">
        <div className={`flex h-14 items-center justify-between gap-3 ${padX}`}>
          <BrandLockup />
          <nav className="hidden items-center gap-1 md:flex">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[var(--muted)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/login"
              className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-foreground)] shadow-[var(--shadow)] transition hover:bg-[var(--accent-hover)]"
            >
              Sign in
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero — intentionally dark overlay; text stays white in both themes */}
      <section id="estimate" className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/brand/login-hero.jpg"
            alt=""
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(10,6,7,0.92)_0%,rgba(10,6,7,0.78)_45%,rgba(90,12,24,0.72)_100%)]" />
        </div>

        <div
          className={`relative grid gap-8 ${padX} py-12 md:grid-cols-[1.1fr_0.9fr] md:py-16 lg:gap-10`}
        >
          <div className="text-white">
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mb-4 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] backdrop-blur"
            >
              Built for Bangladesh
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05, duration: 0.5 }}
              className="font-[family-name:var(--font-display)] max-w-xl text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl"
            >
              {brand.name}
              <span className="mt-2 block text-[#e06b7a]">parcel logistics OS</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="mt-5 max-w-lg text-base leading-relaxed text-white/75 md:text-lg"
            >
              Book, track, and settle COD deliveries across Dhaka, Chattogram, Sylhet and more —
              one console for merchants, hubs, and riders.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22 }}
              className="mt-6 flex flex-wrap gap-3"
            >
              <a
                href="#track"
                className="inline-flex h-12 items-center rounded-[var(--radius)] border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
              >
                Track a parcel
              </a>
              <Link
                href="/login"
                className="inline-flex h-12 items-center gap-2 rounded-[var(--radius)] bg-white px-5 text-sm font-semibold text-[#5a0c18] transition hover:bg-white/90"
              >
                Open console
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-6 flex flex-wrap gap-4 text-sm text-white/70"
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#e06b7a]" /> Secure JWT access
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-[#e06b7a]" /> Same-day metro lanes
              </span>
              <span className="inline-flex items-center gap-2">
                <Wallet className="h-4 w-4 text-[#e06b7a]" /> COD in BDT
              </span>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.5 }}
          >
            <FareEstimator />
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <SectionReveal as="section" className="border-b border-[var(--border)] bg-[var(--surface)]">
        <Stagger inView className={`grid grid-cols-2 gap-4 ${padX} py-8 md:grid-cols-4`}>
          {[
            { label: "Active hubs", value: "4+" },
            { label: "Cities covered", value: `${bdCities.length}` },
            { label: "Currency", value: "BDT" },
            { label: "Support", value: "9am–9pm" },
          ].map((s) => (
            <StaggerItem key={s.label} className="text-center md:text-left">
              <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[var(--accent)]">
                {s.value}
              </p>
              <p className="text-xs font-medium uppercase tracking-[0.1em] text-[var(--muted)]">
                {s.label}
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      </SectionReveal>

      {/* Track */}
      <SectionReveal as="section" id="track" className={`${padX} ${padY}`}>
        <div className="mb-6 max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
            Live tracking
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--foreground)] md:text-4xl">
            Track any Corvora parcel
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] md:text-base">
            Enter a tracking number to follow hub scans and delivery status across Bangladesh.
          </p>
        </div>
        <ParcelTracker />
      </SectionReveal>

      {/* How it works */}
      <SectionReveal
        as="section"
        id="how"
        className="border-y border-[var(--border)] bg-[var(--surface)]"
      >
        <div className={`${padX} ${padY}`}>
          <div className="mb-8 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              How it works
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--foreground)] md:text-4xl">
              From merchant shelf to doorstep
            </h2>
          </div>
          <Stagger inView className="grid gap-5 md:grid-cols-3">
            {steps.map((step, idx) => (
              <StaggerItem
                key={step.title}
                className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--background)] p-5 shadow-[var(--shadow)]"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <span className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--border-strong)]">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--foreground)]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{step.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </SectionReveal>

      {/* Coverage */}
      <SectionReveal as="section" id="coverage" className={`${padX} ${padY}`}>
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              Coverage
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--foreground)] md:text-4xl">
              Nationwide lanes, metro-first density
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] md:text-base">
              Hubs in Gulshan, Mirpur, Agrabad, and Zindabazar with expanding last-mile partners
              across all eight divisions.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-[var(--foreground)]">
              {[
                "Dhaka metro same-day corridors",
                "Chattogram port-city distribution",
                "Sylhet & emerging city links",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <Stagger inView className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {bdCities.map((city) => (
              <StaggerItem
                key={city}
                className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-5 text-center shadow-[var(--shadow)]"
              >
                <MapPinned className="mx-auto h-4 w-4 text-[var(--accent)]" />
                <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">{city}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </SectionReveal>

      {/* Testimonials */}
      <SectionReveal
        as="section"
        className="border-y border-[var(--border)] bg-[var(--surface)]"
      >
        <div className={`${padX} ${padY}`}>
          <div className="mb-8 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              Trusted locally
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--foreground)] md:text-4xl">
              Teams across Bangladesh already on Corvora
            </h2>
          </div>
          <Stagger inView className="grid gap-5 md:grid-cols-3">
            {testimonials.map((t) => (
              <StaggerItem key={t.name}>
                <blockquote className="h-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--background)] p-5 shadow-[var(--shadow)]">
                  <p className="text-sm leading-relaxed text-[var(--foreground)]">“{t.quote}”</p>
                  <footer className="mt-4">
                    <p className="text-sm font-semibold text-[var(--foreground)]">{t.name}</p>
                    <p className="text-xs text-[var(--muted)]">{t.role}</p>
                  </footer>
                </blockquote>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </SectionReveal>

      {/* CTA */}
      <SectionReveal as="section" className={`${padX} ${padY}`}>
        <div className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[linear-gradient(135deg,var(--accent)_0%,#3d0810_100%)] px-6 py-10 text-white shadow-[var(--shadow-lg)] md:px-10 md:py-12">
          <h2 className="font-[family-name:var(--font-display)] max-w-xl text-3xl font-semibold tracking-tight md:text-4xl">
            Ready to run logistics the Corvora way?
          </h2>
          <p className="mt-3 max-w-lg text-sm text-white/80 md:text-base">
            Sign in with a demo account or talk to our Dhaka team about merchant onboarding.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex h-12 items-center gap-2 rounded-[var(--radius)] bg-white px-5 text-sm font-semibold text-[#5a0c18]"
            >
              Sign in to console
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#contact"
              className="inline-flex h-12 items-center rounded-[var(--radius)] border border-white/30 px-5 text-sm font-semibold text-white"
            >
              Contact sales
            </a>
          </div>
        </div>
      </SectionReveal>

      {/* Footer */}
      <SectionReveal as="footer" id="contact" className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className={`grid gap-8 ${padX} py-12 md:grid-cols-4`}>
          <div className="md:col-span-1">
            <BrandLockup />
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
              {brand.description} Headquartered in Gulshan, Dhaka.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Product
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[var(--foreground)]">
              <li>
                <a href="#estimate" className="hover:text-[var(--accent)]">
                  Fare estimate
                </a>
              </li>
              <li>
                <a href="#track" className="hover:text-[var(--accent)]">
                  Track parcel
                </a>
              </li>
              <li>
                <Link href="/login" className="hover:text-[var(--accent)]">
                  Operations console
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Company
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[var(--muted)]">
              <li>Level 6, Gulshan Avenue</li>
              <li>Dhaka 1212, Bangladesh</li>
              <li>hello@corvora.com.bd</li>
              <li>+880 9612-345000</li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Hours
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[var(--muted)]">
              <li>Support: Sat–Thu 9:00–21:00 BST</li>
              <li>Hub ops: 24/7 metro corridors</li>
              <li>Currency: Bangladeshi Taka (BDT)</li>
            </ul>
          </div>
        </div>
        <div
          className={`border-t border-[var(--border)] ${padX} py-4 text-center text-xs text-[var(--muted)]`}
        >
          © {new Date().getFullYear()} {brand.name} Bangladesh · {brand.tagline}
        </div>
      </SectionReveal>

      <LandingChatbot />
    </main>
  );
}

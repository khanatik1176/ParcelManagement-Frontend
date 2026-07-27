"use client";

import Image from "next/image";
import Link from "next/link";

import { brand } from "@/lib/brand";

export function BrandMark({
  size = 36,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src="/brand/corvora-logo.png"
      alt={`${brand.name} logo`}
      width={size}
      height={size}
      className={`rounded-xl object-contain ${className}`}
      priority
    />
  );
}

export function BrandLockup({
  href = "/",
  inverted = false,
  compact = false,
}: {
  href?: string;
  inverted?: boolean;
  compact?: boolean;
}) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5">
      <BrandMark size={compact ? 32 : 40} />
      <span className="min-w-0">
        <span
          className={`block font-[family-name:var(--font-display)] text-sm font-semibold tracking-tight ${
            inverted ? "text-white" : "text-[var(--foreground)]"
          }`}
        >
          {brand.name}
        </span>
        {!compact ? (
          <span
            className={`block text-[10px] font-medium tracking-[0.08em] uppercase ${
              inverted ? "text-white/60" : "text-[var(--muted)]"
            }`}
          >
            {brand.tagline}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

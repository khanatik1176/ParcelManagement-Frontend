"use client";

import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/context/ThemeContext";

export function ThemeToggle({ variant = "default" }: { variant?: "default" | "sidebar" }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const base =
    variant === "sidebar"
      ? "border border-[var(--sidebar-border)] text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-hover)]"
      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--shadow)] hover:bg-[var(--surface-muted)]";

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`inline-flex h-9 items-center justify-center gap-2 rounded-[var(--radius-sm)] px-3 text-xs font-semibold transition ${
        variant === "sidebar" ? "w-full" : ""
      } ${base}`}
    >
      {isDark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      {isDark ? "Dark mode" : "Light mode"}
    </motion.button>
  );
}

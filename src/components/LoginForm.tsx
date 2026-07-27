"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Lock, UserRound } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/primitives";
import { useAuth } from "@/context/AuthContext";
import { loginSchema, type LoginFormValues } from "@/schemas/login";
import type { User } from "@/types/auth";

function homeForUser(user: User) {
  if (user.role?.code === "SUPER_ADMIN") return "/admin";
  if (user.role?.code === "MANAGER") return "/manager";
  if (user.role?.code === "CUSTOMER") return "/customer";
  if (user.role?.code === "DELIVERY_MAN") return "/deliveryman";
  if (user.role?.code === "RECEIVER") return "/receiver";
  return "/dashboard";
}

export function LoginForm({
  preset,
}: {
  preset?: { username: string; password: string } | null;
}) {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  useEffect(() => {
    if (preset) {
      reset({ username: preset.username, password: preset.password });
    }
  }, [preset, reset]);

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      const user = await login(values);
      const next = searchParams.get("next");
      if (next && next.startsWith("/") && !next.startsWith("//")) {
        const role = user.role?.code;
        const allowed =
          (next.startsWith("/admin") && role === "SUPER_ADMIN") ||
          (next.startsWith("/manager") && role === "MANAGER") ||
          (next.startsWith("/customer") && role === "CUSTOMER") ||
          (next.startsWith("/deliveryman") && role === "DELIVERY_MAN") ||
          (next.startsWith("/receiver") && role === "RECEIVER") ||
          (!next.startsWith("/admin") &&
            !next.startsWith("/manager") &&
            !next.startsWith("/customer") &&
            !next.startsWith("/deliveryman") &&
            !next.startsWith("/receiver"));
        if (allowed) {
          router.replace(next);
          return;
        }
      }
      router.replace(homeForUser(user));
    } catch {
      setServerError("Invalid username or password.");
    }
  });

  const usernameReg = register("username");
  const passwordReg = register("password");

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <label className="block space-y-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
          Username
        </span>
        <div className="relative">
          <UserRound
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
            strokeWidth={2}
          />
          <input
            autoComplete="username"
            placeholder="Enter username"
            className="h-12 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] pr-3.5 pl-11 text-sm outline-none transition placeholder:text-[var(--muted)]/70 hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-4 focus:ring-[var(--ring)]"
            {...usernameReg}
          />
        </div>
        {errors.username?.message ? (
          <span className="block text-xs font-medium text-[var(--danger)]">
            {errors.username.message}
          </span>
        ) : null}
      </label>

      <label className="block space-y-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
          Password
        </span>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
            strokeWidth={2}
          />
          <input
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter password"
            className="h-12 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] pr-12 pl-11 text-sm outline-none transition placeholder:text-[var(--muted)]/70 hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-4 focus:ring-[var(--ring)]"
            {...passwordReg}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[var(--muted)] transition hover:bg-[var(--surface)] hover:text-[var(--accent)]"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" strokeWidth={2} />
            ) : (
              <Eye className="h-4 w-4" strokeWidth={2} />
            )}
          </button>
        </div>
        {errors.password?.message ? (
          <span className="block text-xs font-medium text-[var(--danger)]">
            {errors.password.message}
          </span>
        ) : null}
      </label>

      {serverError ? (
        <div className="rounded-[var(--radius-sm)] border border-[var(--danger)]/25 bg-[var(--danger)]/8 px-3 py-2.5 text-sm font-medium text-[var(--danger)]">
          {serverError}
        </div>
      ) : null}

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

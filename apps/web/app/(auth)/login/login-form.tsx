"use client";

import { sanitizeAuthCallbackUrl, signIn } from "@apzhub/auth";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { QuickLoginSelect } from "@/components/auth/quick-login-select";

type PersonaOption = {
  id: string;
  label: string;
  email: string;
  description: string;
  group: "platform" | "organisation" | "individual";
};

function isVerificationRequired(
  error: { code?: string; message?: string } | null,
): boolean {
  const code = error?.code ?? "";
  const message = error?.message ?? "";
  return code === "EMAIL_NOT_VERIFIED" || /verif/i.test(message);
}

export function LoginForm({
  demoPersonas = [],
}: {
  readonly demoPersonas?: readonly PersonaOption[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeAuthCallbackUrl(searchParams.get("callbackUrl"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function resolveLandingPath(fallback: string): Promise<string> {
    try {
      const res = await fetch("/api/v1/me/home-context");
      const body = (await res.json()) as {
        data?: { landing?: { path?: string } };
      };
      return body.data?.landing?.path ?? fallback;
    } catch {
      return fallback;
    }
  }

  async function completeSignIn(nextEmail: string, nextPassword: string) {
    setLoading(true);
    setError(null);
    const result = await signIn.email({ email: nextEmail, password: nextPassword });
    if (result.error) {
      setLoading(false);
      if (isVerificationRequired(result.error)) {
        router.push(
          `/verify?email=${encodeURIComponent(nextEmail)}&next=${encodeURIComponent(callbackUrl)}`,
        );
        return;
      }
      setError("Email or password is incorrect.");
      return;
    }
    const dest =
      callbackUrl === "/workspace/home"
        ? await resolveLandingPath(callbackUrl)
        : callbackUrl;
    setLoading(false);
    router.push(dest);
    router.refresh();
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    await completeSignIn(email, password);
  }

  async function handleQuickLogin(persona: { id: string }) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/demo/quick-login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: persona.id }),
      });
      const body = (await res.json()) as {
        data?: { email?: string; password?: string };
        error?: { message?: string };
      };
      if (!res.ok || !body.data?.email || !body.data.password) {
        throw new Error(body.error?.message ?? "Quick login failed");
      }
      setEmail(body.data.email);
      setPassword(body.data.password);
      await completeSignIn(body.data.email, body.data.password);
    } catch (err) {
      setLoading(false);
      setError((err as Error).message);
    }
  }

  return (
    <div data-testid="auth-sign-in">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--v3-navy)] sm:text-[1.75rem]">
        Sign in.
      </h1>
      <p className="mt-2 text-sm leading-6 text-[var(--v3-slate-dark)]">
        Use your APZHUB email and password.
      </p>
      <QuickLoginSelect
        personas={demoPersonas}
        disabled={loading}
        onSelect={(p) => void handleQuickLogin(p)}
      />
      <form className="mt-8 flex flex-col gap-5" onSubmit={(e) => void handleSubmit(e)}>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--v3-navy)]">
          Email
          <input
            className="v3-field"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--v3-navy)]">
          Password
          <input
            className="v3-field"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error ? (
          <p
            className="text-sm text-[#b91c1c]"
            role="alert"
            data-testid="auth-sign-in-error"
          >
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          className="v3-landing-btn-primary h-11 w-full"
          disabled={loading}
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="mt-6">
        <Link href="/forgot-password" className="v3-auth-link">
          Forgot password
        </Link>
      </p>
    </div>
  );
}

"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn("credentials", {
      email,
      password,
      callbackUrl,
      redirect: false,
    });

    if (result?.ok) {
      router.push(callbackUrl);
      return;
    }

    setError(result?.error || "Sign-in failed. Please check your email and password.");
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-zinc-50 via-white to-emerald-50 px-4 py-12">
      <div className="w-full max-w-lg overflow-hidden rounded-[2rem] border border-zinc-200 bg-white/95 p-8 shadow-2xl shadow-zinc-200/30 backdrop-blur-xl">
        <div className="mb-8 space-y-3 text-center">
          <p className="text-sm uppercase tracking-[0.4em] text-emerald-600">NEEYAH Muse</p>
          <h1 className="text-4xl font-semibold text-zinc-950 sm:text-5xl">
            Sign in to your account
          </h1>
          <p className="mx-auto max-w-xl text-sm text-zinc-600">
            Enter your email and password to continue your NEEYAH Muse shopping experience.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4">
            <label className="space-y-2 text-sm font-medium text-zinc-700">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full rounded-[1.5rem] border border-zinc-300 bg-zinc-50 px-5 py-4 text-sm text-zinc-900 placeholder-zinc-400 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                required
              />
            </label>

            <label className="space-y-2 text-sm font-medium text-zinc-700">
              <span>Password</span>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-[1.5rem] border border-zinc-300 bg-zinc-50 px-5 py-4 text-sm text-zinc-900 placeholder-zinc-400 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 pr-20"
                  required
                />
                <button type="button" onClick={() => setShowPassword((prev) => !prev)} className="absolute inset-y-0 right-4 flex items-center text-sm font-medium text-zinc-500 transition hover:text-zinc-900">
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>

          </div>

          {error ? (
            <p className="rounded-3xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center rounded-[1.75rem] bg-emerald-700 px-6 py-4 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between text-sm text-zinc-500">
          <span>New here?</span>
          <Link href="/auth/signup" className="font-semibold text-emerald-700 hover:text-emerald-900">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInForm />
    </Suspense>
  );
}

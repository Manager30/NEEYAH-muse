"use client";

import { getSession, signIn, signOut } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedCallback = searchParams.get("callbackUrl") ?? "";
  const checkoutNotice = searchParams.get("notice") === "checkout";
  const adminMode = !checkoutNotice && (searchParams.get("mode") === "admin" || requestedCallback.startsWith("/admin") || requestedCallback.startsWith("/control-room"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let safeCallback = "";
      if (requestedCallback.startsWith("/") && !requestedCallback.startsWith("//") && !/[\\\u0000-\u001f]/.test(requestedCallback)) {
        try {
        const callbackUrl = new URL(requestedCallback, window.location.origin);
        if (callbackUrl.origin === window.location.origin) safeCallback = `${callbackUrl.pathname}${callbackUrl.search}${callbackUrl.hash}`;
        } catch {
          safeCallback = "";
        }
      }
      const result = await signIn("credentials", {
        email,
        password,
        callbackUrl: adminMode ? "/admin" : safeCallback || "/dashboard",
        redirect: false,
      });

      if (!result?.ok) {
        setError(result?.error || "Sign-in failed. Please check your email and password.");
        return;
      }

      const session = await getSession();
      const role = session?.user?.role;
      if (adminMode && role !== "admin") {
        await signOut({ redirect: false });
        setError("This account does not have Control Room access.");
        return;
      }
      if (role === "admin") router.push("/admin");
      else router.push(safeCallback && !safeCallback.startsWith("/admin") && !safeCallback.startsWith("/control-room") ? safeCallback : "/dashboard");
    } catch {
      setError("Sign-in is temporarily unavailable. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-zinc-50 via-white to-emerald-50 px-4 py-12">
      <div className="w-full max-w-lg overflow-hidden rounded-4xl border border-zinc-200 bg-white/95 p-8 shadow-2xl shadow-zinc-200/30 backdrop-blur-xl">
        <div className="mb-8 space-y-3 text-center">
          <p className="text-sm uppercase tracking-[0.4em] text-emerald-800">NEEYAH Muse</p>
          <h1 className="text-4xl font-semibold text-zinc-950 sm:text-5xl">
            {adminMode ? "Control Room access" : "Sign in to your account"}
          </h1>
          <p className="mx-auto max-w-xl text-sm text-zinc-600">
            {adminMode ? "Sign in with an administrator account provisioned by the store owner." : "Enter your email and password to continue your NEEYAH Muse shopping experience."}
          </p>
        </div>

        {checkoutNotice ? <div role="status" className="mb-6 rounded-2xl border border-[#c59b67]/40 bg-[#fbf3e7] px-4 py-3 text-sm font-medium leading-6 text-[#493a28]">Sign in to complete checkout. Your bag is saved on this device and will be ready when you return.</div> : null}

        {!checkoutNotice ? <div className="mb-6 grid grid-cols-2 rounded-full border border-zinc-200 bg-zinc-100 p-1 text-xs font-semibold">
          <Link href="/auth/signin" className={`rounded-full px-3 py-2.5 text-center transition ${!adminMode ? "bg-white text-emerald-950 shadow-sm" : "text-zinc-700 hover:text-zinc-950"}`}>Customer sign in</Link>
          <Link href="/auth/signin?mode=admin" className={`rounded-full px-3 py-2.5 text-center transition ${adminMode ? "bg-[#173a2a] text-white shadow-sm" : "text-zinc-700 hover:text-zinc-950"}`}>Admin Control Room</Link>
        </div> : null}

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
                className="w-full rounded-3xl border border-zinc-400 bg-white px-5 py-4 text-sm text-zinc-950 placeholder-zinc-600 shadow-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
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
                  className="w-full rounded-3xl border border-zinc-400 bg-white px-5 py-4 pr-20 text-sm text-zinc-950 placeholder-zinc-600 shadow-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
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
            {loading ? "Verifying securely…" : adminMode ? "Sign in to Control Room" : "Sign in"}
          </button>
        </form>

        {!adminMode ? (
          <div className="mt-6 flex items-center justify-between text-sm text-zinc-700"><span>New here?</span><Link href={`/signup${requestedCallback ? `?callbackUrl=${encodeURIComponent(requestedCallback)}${checkoutNotice ? "&notice=checkout" : ""}` : ""}`} className="font-semibold text-emerald-800 hover:text-emerald-950">Create an account</Link></div>
        ) : null}
        {!checkoutNotice ? <div className="mt-6 border-t border-zinc-200 pt-4 text-center">
          <p className="text-xs font-semibold text-zinc-800">{adminMode ? "Not an administrator?" : "Administrator?"}</p>
          <Link href={adminMode ? "/signin" : "/signin?mode=admin"} className="mt-1 inline-block text-xs font-semibold text-emerald-800 underline decoration-emerald-800/40 underline-offset-4 transition hover:text-emerald-950">{adminMode ? "Return to customer sign in" : "Sign in to the Control Room"}</Link>
          <p className="mt-2 text-[10px] leading-4 text-zinc-600">Admin access is validated against the private administrator account records.</p>
        </div> : null}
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

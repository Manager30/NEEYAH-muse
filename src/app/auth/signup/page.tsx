"use client";

import Link from "next/link";
import { signIn, getSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedCallback = searchParams.get("callbackUrl") ?? "";
  const checkoutNotice = searchParams.get("notice") === "checkout";
  const adminMode = !checkoutNotice && searchParams.get("mode") === "admin";
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [adminSecretKey, setAdminSecretKey] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [country, setCountry] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function getSafeCallback() {
    if (!requestedCallback.startsWith("/") || requestedCallback.startsWith("//") || /[\\\u0000-\u001f]/.test(requestedCallback)) return "";
    try {
      const callback = new URL(requestedCallback, window.location.origin);
      return callback.origin === window.location.origin ? `${callback.pathname}${callback.search}${callback.hash}` : "";
    } catch {
      return "";
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!fullName || !email || !password) {
      setError("Please fill the required fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setMessage(null);

    const payload = {
      name: fullName,
      email,
      phone,
      password,
      accountType: adminMode ? "admin" : "customer",
      ...(adminMode ? { adminSecretKey } : {}),
      shippingAddress: {
        street,
        city,
        region,
        country,
        postalCode,
      },
    };

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to create account.");
        return;
      }

      setMessage(adminMode ? "Administrator access created — signing you in…" : "Account created — signing you in…");
      const signInResult = await signIn("credentials", { email, password, redirect: false });
      if (!signInResult?.ok) {
        const callbackUrl = adminMode ? "/admin" : getSafeCallback() || "/dashboard";
        const signInPath = adminMode ? "/signin?mode=admin" : "/signin";
        router.push(`${signInPath}?callbackUrl=${encodeURIComponent(callbackUrl)}${checkoutNotice ? "&notice=checkout" : ""}&created=1`);
        return;
      }
      const sessionData = await getSession();
      const role = sessionData?.user?.role;
      if (adminMode && role !== "admin") {
        setError("Access was created but could not be verified. Please sign in through the Control Room.");
        return;
      }
      const safeCallback = getSafeCallback();
      const customerCallback = safeCallback && !safeCallback.startsWith("/admin") && !safeCallback.startsWith("/control-room") ? safeCallback : "/dashboard";
      router.push(role === "admin" ? "/admin" : customerCallback);
    } catch {
      setError("Account registration is temporarily unavailable. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-zinc-50 via-white to-emerald-50 px-4 py-12">
      <div className="w-full max-w-2xl overflow-hidden rounded-4xl border border-zinc-200 bg-white/95 p-8 shadow-2xl shadow-zinc-200/30 backdrop-blur-xl">
        <div className="mb-8 space-y-3 text-center">
          <p className="text-sm uppercase tracking-[0.4em] text-emerald-800">{adminMode ? "Private administrator enrollment" : "Create account"}</p>
          <h1 className="text-4xl font-semibold text-zinc-950 sm:text-5xl">{adminMode ? "Register Control Room access" : "Sign up for NEEYAH Muse"}</h1>
          <p className="mx-auto max-w-xl text-sm text-zinc-700">{adminMode ? "Admin registration is only enabled by the store owner and requires a private server-validated access key." : "Create your account to explore the latest curation, save favorites, and check out faster."}</p>
        </div>

        {checkoutNotice ? <div role="status" className="mb-6 rounded-2xl border border-[#c59b67]/40 bg-[#fbf3e7] px-4 py-3 text-sm font-medium leading-6 text-[#493a28]">Create an account or sign in to complete your checkout. Your bag is saved on this device and will be ready when you return.</div> : null}

        {!checkoutNotice ? <div className="mb-6 grid grid-cols-2 rounded-full border border-zinc-200 bg-zinc-100 p-1 text-xs font-semibold">
          <Link href={`/signup${requestedCallback ? `?callbackUrl=${encodeURIComponent(requestedCallback)}` : ""}`} className={`rounded-full px-3 py-2.5 text-center transition ${!adminMode ? "bg-white text-emerald-950 shadow-sm" : "text-zinc-700 hover:text-zinc-950"}`}>Customer account</Link>
          <Link href="/signup?mode=admin" className={`rounded-full px-3 py-2.5 text-center transition ${adminMode ? "bg-[#173a2a] text-white shadow-sm" : "text-zinc-700 hover:text-zinc-950"}`}>Control Room</Link>
        </div> : null}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-zinc-700">
              <span>Full name</span>
              <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="Your full name" className="w-full rounded-2xl border border-zinc-400 bg-white px-4 py-3 text-sm text-zinc-950 placeholder:text-zinc-600" />
            </label>
            <label className="space-y-2 text-sm font-medium text-zinc-700">
              <span>Phone</span>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Optional phone number" className="w-full rounded-2xl border border-zinc-400 bg-white px-4 py-3 text-sm text-zinc-950 placeholder:text-zinc-600" />
            </label>
          </div>

          <label className="space-y-2 text-sm font-medium text-zinc-700">
            <span>Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" autoComplete="email" className="w-full rounded-3xl border border-zinc-400 bg-white px-5 py-4 text-sm text-zinc-950 placeholder:text-zinc-600" />
          </label>

          {adminMode ? <label className="block space-y-2 text-sm font-semibold text-zinc-800"><span>Secret Admin Key</span><input type="password" value={adminSecretKey} onChange={(event) => setAdminSecretKey(event.target.value)} required autoComplete="off" placeholder="Enter the private key provided by the store owner" className="w-full rounded-3xl border border-zinc-400 bg-white px-5 py-4 text-sm text-zinc-950 placeholder:text-zinc-600"/><span className="block text-xs font-normal leading-5 text-zinc-600">The key is sent only to the server for verification and is never stored with your account.</span></label> : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-zinc-700">
              <span>Password</span>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Choose a password" autoComplete="new-password" className="w-full rounded-3xl border border-zinc-400 bg-white px-5 py-4 pr-20 text-sm text-zinc-950 placeholder:text-zinc-600" />
                <button type="button" onClick={() => setShowPassword((prev) => !prev)} className="absolute inset-y-0 right-4 flex items-center text-sm font-medium text-zinc-500 transition hover:text-zinc-900">
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>
            <label className="space-y-2 text-sm font-medium text-zinc-700">
              <span>Confirm password</span>
              <div className="relative">
                <input type={showConfirmPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required placeholder="Confirm password" className="w-full rounded-3xl border border-zinc-400 bg-white px-5 py-4 pr-20 text-sm text-zinc-950 placeholder:text-zinc-600" />
                <button type="button" onClick={() => setShowConfirmPassword((prev) => !prev)} className="absolute inset-y-0 right-4 flex items-center text-sm font-medium text-zinc-500 transition hover:text-zinc-900">
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>
          </div>

          <div className="grid gap-3">
            <label className="space-y-2 text-sm font-medium text-zinc-700">
              <span>Street</span>
              <input type="text" value={street} onChange={(e) => setStreet(e.target.value)} placeholder="Street address" className="w-full rounded-2xl border border-zinc-400 bg-white px-4 py-3 text-sm text-zinc-950 placeholder:text-zinc-600" />
            </label>
            <div className="grid gap-4 sm:grid-cols-3">
              <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="w-full rounded-2xl border border-zinc-400 bg-white px-4 py-3 text-sm text-zinc-950 placeholder:text-zinc-600" />
              <input type="text" value={region} onChange={(e) => setRegion(e.target.value)} placeholder="State / Region" className="w-full rounded-2xl border border-zinc-400 bg-white px-4 py-3 text-sm text-zinc-950 placeholder:text-zinc-600" />
              <input type="text" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="Postal code" className="w-full rounded-2xl border border-zinc-400 bg-white px-4 py-3 text-sm text-zinc-950 placeholder:text-zinc-600" />
            </div>
            <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Country" className="w-full rounded-2xl border border-zinc-400 bg-white px-4 py-3 text-sm text-zinc-950 placeholder:text-zinc-600" />
          </div>

          {error ? (
            <p className="rounded-3xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
          ) : null}

          {message ? (
            <p className="rounded-3xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>
          ) : null}

          <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center rounded-[1.75rem] bg-emerald-800 px-6 py-4 text-sm font-semibold text-white transition hover:bg-emerald-950 disabled:cursor-not-allowed disabled:opacity-70">{loading ? "Creating securely…" : adminMode ? "Register Control Room access" : "Create account"}</button>
        </form>

        <div className="mt-6 flex items-center justify-between text-sm text-zinc-500">
          <span>{adminMode ? "Already have admin access?" : "Already have an account?"}</span>
          <Link href={adminMode ? "/signin?mode=admin" : `/signin${requestedCallback ? `?callbackUrl=${encodeURIComponent(requestedCallback)}${checkoutNotice ? "&notice=checkout" : ""}` : ""}`} className="font-semibold text-emerald-800 hover:text-emerald-950">Sign in</Link>
        </div>

        {!checkoutNotice ? <div className="mt-4 border-t border-zinc-200 pt-4 text-center text-xs text-zinc-700">
          {!adminMode ? <Link href="/signup?mode=admin" className="font-semibold text-emerald-900 underline decoration-emerald-900/40 underline-offset-4">Administrator? Register Control Room access</Link> : <Link href="/signup" className="font-semibold text-emerald-900 underline decoration-emerald-900/40 underline-offset-4">Return to customer registration</Link>}
          <p className="mt-1.5 text-[10px] leading-4 text-zinc-600">Admin registration requires the owner to enable it and provide a private access key.</p>
        </div> : null}
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return <Suspense fallback={<div className="grid min-h-screen place-items-center text-sm font-medium text-zinc-700">Loading secure registration…</div>}><SignUpForm /></Suspense>;
}

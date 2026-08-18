"use client";

import Link from "next/link";
import { signIn, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function SignUpPage() {
  const router = useRouter();
  const callbackUrl = "/";
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminConfirmPassword, setAdminConfirmPassword] = useState("");
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [showAdminConfirmPassword, setShowAdminConfirmPassword] = useState(false);
  const [adminAdminKey, setAdminAdminKey] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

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
      shippingAddress: {
        street,
        city,
        region,
        country,
        postalCode,
      },
    };

    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.error || "Unable to create account.");
      return;
    }

    setMessage("Account created â€” signing you in...");

    await signIn("credentials", { email, password, redirect: false });
    const sessionData = await getSession();
    const role = sessionData?.user?.role;
    if (role === "admin") {
      router.push("/admin");
      return;
    }
    router.push(callbackUrl);
  };

  const handleAdminSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAdminError(null);

    if (!adminName || !adminEmail || !adminPassword) {
      setAdminError("Please fill the required fields.");
      return;
    }

    if (adminPassword !== adminConfirmPassword) {
      setAdminError("Passwords do not match.");
      return;
    }

    setAdminLoading(true);
    const payload = {
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      adminKey: adminAdminKey,
    };

    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    setAdminLoading(false);

    if (!res.ok) {
      setAdminError(data.error || "Unable to create admin account.");
      return;
    }

    // sign in and redirect to admin dashboard
    const result = await signIn("credentials", {
      email: adminEmail,
      password: adminPassword,
      adminKey: adminAdminKey,
      redirect: false,
    });

    if (!result?.ok) {
      setAdminError(result?.error || "Admin sign-in failed. Check your admin password and admin key.");
      return;
    }

    const sessionData = await getSession();
    const role = sessionData?.user?.role;
    if (role === "admin") {
      router.push("/admin");
      return;
    }

    setAdminError("Admin sign up succeeded, but your account was not recognized as admin. Make sure ADMIN_KEY is set correctly on the server.");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-zinc-50 via-white to-emerald-50 px-4 py-12">
      <div className="w-full max-w-2xl overflow-hidden rounded-[2rem] border border-zinc-200 bg-white/95 p-8 shadow-2xl shadow-zinc-200/30 backdrop-blur-xl">
        <div className="mb-8 space-y-3 text-center">
          <p className="text-sm uppercase tracking-[0.4em] text-emerald-600">Create account</p>
          <h1 className="text-4xl font-semibold text-zinc-950 sm:text-5xl">Sign up for NEEYAH Muse</h1>
          <p className="mx-auto max-w-xl text-sm text-zinc-600">Create your account to explore the latest curation, save favorites, and checkout faster. And Elegance Luxury</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-zinc-700">
              <span>Full name</span>
              <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="Your full name" className="w-full rounded-[1.25rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900" />
            </label>
            <label className="space-y-2 text-sm font-medium text-zinc-700">
              <span>Phone</span>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Optional phone number" className="w-full rounded-[1.25rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900" />
            </label>
          </div>

          <label className="space-y-2 text-sm font-medium text-zinc-700">
            <span>Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" autoComplete="email" className="w-full rounded-[1.5rem] border border-zinc-300 bg-zinc-50 px-5 py-4 text-sm text-zinc-900" />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-zinc-700">
              <span>Password</span>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Choose a password" autoComplete="new-password" className="w-full rounded-[1.5rem] border border-zinc-300 bg-zinc-50 px-5 py-4 text-sm text-zinc-900 pr-20" />
                <button type="button" onClick={() => setShowPassword((prev) => !prev)} className="absolute inset-y-0 right-4 flex items-center text-sm font-medium text-zinc-500 transition hover:text-zinc-900">
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>
            <label className="space-y-2 text-sm font-medium text-zinc-700">
              <span>Confirm password</span>
              <div className="relative">
                <input type={showConfirmPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required placeholder="Confirm password" className="w-full rounded-[1.5rem] border border-zinc-300 bg-zinc-50 px-5 py-4 text-sm text-zinc-900 pr-20" />
                <button type="button" onClick={() => setShowConfirmPassword((prev) => !prev)} className="absolute inset-y-0 right-4 flex items-center text-sm font-medium text-zinc-500 transition hover:text-zinc-900">
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>
          </div>

          <div className="grid gap-3">
            <label className="space-y-2 text-sm font-medium text-zinc-700">
              <span>Street</span>
              <input type="text" value={street} onChange={(e) => setStreet(e.target.value)} placeholder="Street address" className="w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900" />
            </label>
            <div className="grid gap-4 sm:grid-cols-3">
              <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900" />
              <input type="text" value={region} onChange={(e) => setRegion(e.target.value)} placeholder="State / Region" className="w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900" />
              <input type="text" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="Postal code" className="w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900" />
            </div>
            <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Country" className="w-full rounded-[1rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900" />
          </div>

          {error ? (
            <p className="rounded-3xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
          ) : null}

          {message ? (
            <p className="rounded-3xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>
          ) : null}

          <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center rounded-[1.75rem] bg-emerald-700 px-6 py-4 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70">{loading ? "Creating account..." : "Create account"}</button>
        </form>

        <div className="mt-6 flex items-center justify-between text-sm text-zinc-500">
          <span>Already have an account?</span>
          <Link href="/auth/signin" className="font-semibold text-emerald-700 hover:text-emerald-900">Sign in</Link>
        </div>

        <div className="mt-4 text-center text-sm text-zinc-500">
          <button type="button" onClick={() => setShowAdmin(true)} className="underline-offset-2 hover:underline">Are you a store admin? Click here</button>
        </div>

        {showAdmin ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowAdmin(false)} />
            <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-[2rem] border border-emerald-100 bg-white p-7 shadow-[0_30px_80px_rgba(16,185,129,0.12)]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-emerald-600">Admin registration</p>
                  <h3 className="mt-2 text-2xl font-semibold text-zinc-950">Secure Admin Access</h3>
                  <p className="mt-3 text-sm leading-6 text-zinc-600">Use the secure admin form to register store access. Your admin key is validated on the server to protect store operations.</p>
                </div>
                <button aria-label="Close admin sign up" onClick={() => setShowAdmin(false)} className="rounded-full border border-zinc-200 bg-zinc-50 p-3 text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900">Ã—</button>
              </div>

              <form onSubmit={handleAdminSubmit} className="mt-6 space-y-4">
                <input type="text" value={adminName} onChange={(e) => setAdminName(e.target.value)} placeholder="Full name" className="w-full rounded-[1.25rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900" required />
                <input type="email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} placeholder="Email address" className="w-full rounded-[1.25rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900" required />
                  <div className="relative">
                  <input type={showAdminPassword ? "text" : "password"} value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} placeholder="Password" className="w-full rounded-[1.25rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 pr-20" required />
                  <button type="button" onClick={() => setShowAdminPassword((prev) => !prev)} className="absolute inset-y-0 right-4 flex items-center text-sm font-medium text-zinc-500 transition hover:text-zinc-900">
                    {showAdminPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <div className="relative">
                  <input type={showAdminConfirmPassword ? "text" : "password"} value={adminConfirmPassword} onChange={(e) => setAdminConfirmPassword(e.target.value)} placeholder="Confirm password" className="w-full rounded-[1.25rem] border border-zinc-300 bg-zinc-50 px-4 py-3 text-sm text-zinc-900 pr-20" required />
                  <button type="button" onClick={() => setShowAdminConfirmPassword((prev) => !prev)} className="absolute inset-y-0 right-4 flex items-center text-sm font-medium text-zinc-500 transition hover:text-zinc-900">
                    {showAdminConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <input type="password" value={adminAdminKey} onChange={(e) => setAdminAdminKey(e.target.value)} placeholder="Secure admin key" className="w-full rounded-[1.25rem] border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-zinc-900" required />

                {adminError ? <p className="rounded-3xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{adminError}</p> : null}

                <div className="grid gap-3 sm:grid-cols-2">
                  <button type="submit" disabled={adminLoading} className="inline-flex w-full items-center justify-center rounded-[1.5rem] bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-70">{adminLoading ? "Registering adminâ€¦" : "Register as admin"}</button>
                  <button type="button" onClick={() => setShowAdmin(false)} className="inline-flex w-full items-center justify-center rounded-[1.5rem] border border-zinc-200 bg-white px-5 py-3 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

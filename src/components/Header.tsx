"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import CartDrawer from "./CartDrawer";

export default function Header() {
  const { data: session, status } = useSession();
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";

  return (
    <header className="w-full border-b border-black/[0.06] bg-transparent">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 py-5 px-6">
        <Link
          href="/"
          className="text-2xl font-semibold tracking-tight"
          aria-label="NEEYAH Muse"
        >
          <span className="text-(--foreground)">NEEYAH</span>
          <span className="ml-1 text-sm text-zinc-500">Muse</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-4">
          <Link href="/categories/abaya" className="text-sm text-zinc-700 hover:text-black">
            Abaya
          </Link>
          <Link href="/categories/sneakers" className="text-sm text-zinc-700 hover:text-black">
            Sneakers
          </Link>
          <Link href="/categories/foreign" className="text-sm text-zinc-700 hover:text-black">
            Foreign Wears
          </Link>
          <Link href="/categories/jewelry" className="text-sm text-zinc-700 hover:text-black">
            Jewelry
          </Link>
          <Link href="/categories/new" className="text-sm text-zinc-700 hover:text-black">
            New Arrivals
          </Link>
          <Link href="/checkout" className="text-sm text-zinc-700 hover:text-black">
            Checkout
          </Link>
          {isAdmin ? (
            <Link href="/admin" className="text-sm text-zinc-700 hover:text-black">
              Admin
            </Link>
          ) : null}
          {status !== "loading" && !session ? (
            <>
              <Link href="/auth/signin" className="text-sm text-(--accent) font-medium">
                Sign in
              </Link>
              <Link href="/auth/signup" className="text-sm text-zinc-700 hover:text-black">
                Sign up
              </Link>
            </>
          ) : null}
          {session ? (
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="text-sm text-zinc-700 hover:text-black"
            >
              Sign out
            </button>
          ) : null}
          <CartDrawer />
        </nav>
      </div>
    </header>
  );
}

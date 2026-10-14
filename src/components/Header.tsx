"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, CircleUserRound, Heart, PackageSearch, Search } from "lucide-react";
import CartDrawer from "./CartDrawer";

type HeaderCategory = { name: string; slug: string };

export default function Header() {
  const { data: session, status } = useSession();
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";
  const [categories, setCategories] = useState<HeaderCategory[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/categories")
      .then((response) => response.json())
      .then((data: unknown) => {
        if (active && Array.isArray(data)) setCategories(data as HeaderCategory[]);
      })
      .catch(() => {
        if (active) setCategories([]);
      });

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown, { passive: true });
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-black/6 bg-[#f8f6f0]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-8 sm:py-3.5">
        <Link
          href="/"
          className="text-2xl font-semibold tracking-tight"
          aria-label="NEEYAH Muse"
        >
          <span className="text-(--foreground)">NEEYAH</span>
          <span className="ml-1 text-sm text-zinc-500">Muse</span>
        </Link>

        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-3 sm:gap-5">
          <Link href="/#hero-edit" className="hidden text-sm font-medium text-zinc-700 transition hover:text-emerald-900 sm:inline-flex">Catalog</Link>
          <form action="/search" role="search" className="hidden items-center rounded-full border border-[#17251e]/15 bg-white/70 px-3 py-1.5 focus-within:border-[#173a2a] sm:flex">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[#58655d]" />
            <label className="sr-only" htmlFor="header-search">Search catalog</label>
            <input id="header-search" name="q" type="search" placeholder="Search the edit" className="w-28 bg-transparent px-2 text-xs text-[#17251e] outline-none placeholder:text-[#58655d] md:w-36" />
          </form>
          <Link href="/search" aria-label="Search catalog" className="grid h-9 w-9 place-items-center rounded-full border border-[#17251e]/15 bg-white/70 text-[#34443b] transition hover:bg-[#173a2a] hover:text-white sm:hidden"><Search className="h-4 w-4" /></Link>

          {/* static on phones so the panel anchors to the header; relative from sm up */}
          <div ref={menuRef} className="static sm:relative">
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-haspopup="true"
              aria-controls="categories-panel"
              onClick={() => setMenuOpen((open) => !open)}
              className="inline-flex items-center gap-1 rounded-full px-2 py-2 text-sm font-medium text-zinc-700 transition hover:text-black"
            >
              Categories
              <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${menuOpen ? "rotate-180" : ""}`} />
            </button>

            {menuOpen ? (
              <div
                id="categories-panel"
                className="absolute inset-x-3 top-full z-50 mt-2 grid max-h-[70vh] gap-1 overflow-y-auto overscroll-contain rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl sm:inset-x-auto sm:right-0 sm:w-72"
              >
                <Link href="/#hero-edit" onClick={closeMenu} className="rounded-xl px-3 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50 sm:hidden">
                  Catalog
                </Link>
                <Link href="/#shop-categories" onClick={closeMenu} className="rounded-xl px-3 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50 sm:py-2">
                  All collections
                </Link>
                <div className="my-1 h-px bg-zinc-100" />
                {categories.map((category) => (
                  <Link
                    key={category.slug}
                    href={`/categories/${category.slug}`}
                    onClick={closeMenu}
                    className="rounded-xl px-3 py-3 text-sm text-zinc-700 transition hover:bg-emerald-50 hover:text-emerald-900 sm:py-2"
                  >
                    {category.name}
                  </Link>
                ))}
                {!categories.length ? <p className="px-3 py-2 text-sm text-zinc-500">Loading collections…</p> : null}
              </div>
            ) : null}
          </div>

          {session && !isAdmin ? <>
            <Link href="/dashboard" aria-label="Dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-700 transition hover:text-emerald-900"><CircleUserRound className="h-5 w-5 sm:h-4 sm:w-4" /><span className="hidden sm:inline">Dashboard</span></Link>
            <Link href="/dashboard#orders" aria-label="My orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-700 transition hover:text-emerald-900"><PackageSearch className="h-5 w-5 sm:h-4 sm:w-4" /><span className="hidden sm:inline">My orders</span></Link>
            <Link href="/wishlist" aria-label="Wishlist" className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-700 transition hover:text-emerald-900"><Heart className="h-5 w-5 sm:h-4 sm:w-4" /><span className="hidden sm:inline">Wishlist</span></Link>
          </> : null}
          {isAdmin ? (
            <Link href="/admin" className="inline-flex items-center gap-1.5 rounded-full bg-[#173a2a] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#24543d]">
              Control Room <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : null}
          {status !== "loading" && !session ? (
            <>
              <Link href="/auth/signin" className="text-sm font-medium text-(--accent)">
                Sign in
              </Link>
              <Link href="/auth/signup" className="rounded-full bg-[#173a2a] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#24543d]">
                Sign up
              </Link>
            </>
          ) : null}
          {session ? (
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="text-sm font-medium text-zinc-700 transition hover:text-black"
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
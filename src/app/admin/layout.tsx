import type { Metadata } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export const metadata: Metadata = {
  title: {
    default: "Control room",
    template: "%s | Control room",
  },
  robots: { index: false, follow: false },
};

const navItems = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/analytics", label: "Analytics" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const sessionUser = session?.user as { role?: string; name?: string } | undefined;

  if (!sessionUser?.role || sessionUser.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f5f1] md:flex-row">
      <aside className="w-full shrink-0 border-b border-zinc-200 bg-white p-4 sm:p-6 md:w-64 md:border-b-0 md:border-r md:bg-white/90">
        <div className="mb-5 md:mb-10">
          <p className="text-xs uppercase tracking-[0.35em] text-emerald-600">Control room</p>
          <h1 className="mt-2 text-2xl font-semibold text-zinc-950">NEEYAH Muse</h1>
          <p className="mt-1 text-xs text-zinc-500">Signed in as {sessionUser.name || "Admin"}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto pb-1 text-sm md:block md:space-y-1 md:overflow-visible md:pb-0">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block shrink-0 rounded-2xl px-4 py-3 font-semibold text-zinc-700 transition hover:bg-emerald-50 hover:text-emerald-950 md:w-full"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">{children}</main>
    </div>
  );
}
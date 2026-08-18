import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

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
    <div className="flex min-h-screen bg-zinc-50">
      <aside className="w-64 shrink-0 border-r border-zinc-200 bg-white/80 p-6 backdrop-blur-xl">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.35em] text-emerald-600">Control room</p>
          <h1 className="mt-2 text-2xl font-semibold text-zinc-950">NEEYAH Muse</h1>
          <p className="mt-1 text-xs text-zinc-500">Signed in as {sessionUser.name || "Admin"}</p>
        </div>
        <nav className="space-y-1 text-sm">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-[1rem] px-4 py-3 font-medium text-zinc-600 transition hover:bg-emerald-50 hover:text-emerald-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-10">{children}</main>
    </div>
  );
}

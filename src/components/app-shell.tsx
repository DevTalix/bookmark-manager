"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import Logo from "@/components/logo";

const links = [
  { href: "/dashboard", label: "Dashboard", short: "Home" },
  { href: "/bookmarks", label: "Bookmarks", short: "Links" },
  { href: "/collections", label: "Collections", short: "Folders" },
  { href: "/tags", label: "Tags", short: "Tags" },
];

export default function AppShell({ children, email }: { children: React.ReactNode; email: string }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-6xl">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col bg-slate-900 p-6 text-white md:flex">
          <div>
            <Logo size={36} />
            <p className="mt-2 truncate text-xs text-slate-400">{email}</p>
          </div>

          <nav className="mt-8 space-y-1">
            {links.map((l) => {
              const active = pathname === l.href || pathname.startsWith(l.href + "/");
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="mt-auto rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            Sign out
          </button>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile top bar */}
          <header className="flex items-center justify-between bg-slate-900 px-4 py-3 text-white md:hidden">
            <Logo size={28} />
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="rounded-md border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200"
            >
              Sign out
            </button>
          </header>

          <main className="flex-1 p-4 pb-24 md:p-8 md:pb-8">{children}</main>

          {/* Mobile bottom navigation */}
          <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-slate-200 bg-white md:hidden">
            {links.map((l) => {
              const active = pathname === l.href || pathname.startsWith(l.href + "/");
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`flex flex-col items-center justify-center py-2.5 text-xs font-medium transition ${
                    active ? "text-blue-600" : "text-slate-500"
                  }`}
                >
                  {l.short}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}

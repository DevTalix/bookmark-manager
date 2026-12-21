"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/bookmarks", label: "Bookmarks" },
  { href: "/collections", label: "Collections" },
  { href: "/tags", label: "Tags" },
];

export default function AppShell({ children, email }: { children: React.ReactNode; email: string }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-6xl">
        <aside className="hidden w-64 shrink-0 flex-col bg-indigo-700 p-6 text-white md:flex">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Bookmarks</h2>
            <p className="mt-1 truncate text-xs text-indigo-200">{email}</p>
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
                      ? "bg-white text-indigo-700 shadow-sm"
                      : "text-indigo-100 hover:bg-indigo-600"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="mt-auto rounded-lg border border-indigo-300/50 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-600"
          >
            Sign out
          </button>
        </aside>

        <div className="flex flex-1 flex-col">
          <header className="flex items-center justify-between bg-indigo-700 px-6 py-4 text-white md:hidden">
            <span className="font-bold">Bookmarks</span>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-sm text-indigo-100"
            >
              Sign out
            </button>
          </header>
          <main className="flex-1 p-6 md:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}

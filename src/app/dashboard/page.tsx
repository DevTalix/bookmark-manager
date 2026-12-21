export const instant = false;

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import AppShell from "@/components/app-shell";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  return (
    <AppShell email={session.user.email}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as{" "}
            <span className="font-semibold text-slate-900">{session.user.email}</span>
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/bookmarks"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
          >
            <h2 className="text-lg font-semibold text-slate-900">Bookmarks</h2>
            <p className="mt-1 text-sm text-slate-600">
              View, add, edit and manage your saved links.
            </p>
          </Link>
          <Link
            href="/bookmarks/new"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
          >
            <h2 className="text-lg font-semibold text-slate-900">Add a bookmark</h2>
            <p className="mt-1 text-sm text-slate-600">
              Save a new link with title, description and website name.
            </p>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}


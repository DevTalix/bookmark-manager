import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";
import AppShell from "@/components/app-shell";
import { getBaseUrl } from "@/lib/base-url";

type Bookmark = {
  id: string;
  url: string;
  title: string;
  description: string | null;
  siteName: string | null;
  isFavourite: boolean;
  createdAt: string;
  tags: { id: string; name: string }[];
  collection: { id: string; name: string } | null;
};

type TopTag = { id: string; name: string; _count: { bookmarks: number } };

type DashboardData = {
  stats: {
    totalBookmarks: number;
    totalCollections: number;
    totalTags: number;
    totalFavourites: number;
  };
  recentBookmarks: Bookmark[];
  topTags: TopTag[];
  favouriteBookmarks: Bookmark[];
};

export const instant = false;

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const baseUrl = await getBaseUrl();
  const cookieStore = await cookies();
  const res = await fetch(`${baseUrl}/api/dashboard`, {
    headers: { cookie: cookieStore.toString() },
    cache: "no-store",
  });
  const data: DashboardData = res.ok
    ? await res.json()
    : {
        stats: { totalBookmarks: 0, totalCollections: 0, totalTags: 0, totalFavourites: 0 },
        recentBookmarks: [],
        topTags: [],
        favouriteBookmarks: [],
      };

  const { stats } = data;

  return (
    <AppShell email={session.user.email}>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="mt-1 text-sm text-slate-600">
              Welcome back, <span className="font-semibold text-slate-900">{session.user.email}</span>
            </p>
          </div>
          <Link
            href="/bookmarks/new"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            + Add bookmark
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total bookmarks" value={stats.totalBookmarks} href="/bookmarks" />
          <StatCard label="Collections" value={stats.totalCollections} href="/collections" />
          <StatCard label="Tags" value={stats.totalTags} href="/tags" />
          <StatCard label="Favourites" value={stats.totalFavourites} href="/bookmarks?favouriteOnly=1" highlight />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Recently added</h2>
              <Link href="/bookmarks" className="text-xs font-medium text-indigo-600 hover:text-indigo-800">
                View all ?
              </Link>
            </div>
            {data.recentBookmarks.length === 0 ? (
              <p className="text-sm text-slate-500">No bookmarks yet.</p>
            ) : (
              <ul className="space-y-3">
                {data.recentBookmarks.map((b) => (
                  <li key={b.id} className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <a
                        href={b.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {b.title}
                      </a>
                      <p className="truncate text-xs text-slate-500">{b.url}</p>
                    </div>
                    <Link href={`/bookmarks/${b.id}/edit`} className="shrink-0 text-xs font-medium text-indigo-600 hover:text-indigo-800">
                      Edit
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Most-used tags</h2>
              <Link href="/tags" className="text-xs font-medium text-indigo-600 hover:text-indigo-800">
                Manage ?
              </Link>
            </div>
            {data.topTags.length === 0 ? (
              <p className="text-sm text-slate-500">No tags yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {data.topTags.map((t) => (
                  <span
                    key={t.id}
                    className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                  >
                    #{t.name}
                    <span className="rounded-full bg-indigo-200 px-1.5 text-[10px] font-semibold text-indigo-900">
                      {t._count.bookmarks}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Favourite bookmarks</h2>
            <Link href="/bookmarks?favouriteOnly=1" className="text-xs font-medium text-indigo-600 hover:text-indigo-800">
              View all ?
            </Link>
          </div>
          {data.favouriteBookmarks.length === 0 ? (
            <p className="text-sm text-slate-500">No favourites yet. Mark a bookmark as favourite in the edit page.</p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {data.favouriteBookmarks.map((b) => (
                <li
                  key={b.id}
                  className="flex items-start gap-2 rounded-lg border border-slate-200 p-3 transition hover:border-indigo-300"
                >
                  <span className="text-amber-500">?</span>
                  <div className="min-w-0 flex-1">
                    <a
                      href={b.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {b.title}
                    </a>
                    <p className="truncate text-xs text-slate-500">{b.url}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}

function StatCard({
  label,
  value,
  href,
  highlight,
}: {
  label: string;
  value: number;
  href: string;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`block rounded-xl border p-5 shadow-sm transition hover:shadow-md ${
        highlight
          ? "border-amber-200 bg-amber-50 hover:border-amber-300"
          : "border-slate-200 bg-white hover:border-indigo-300"
      }`}
    >
      <p className={`text-xs font-medium uppercase tracking-wide ${highlight ? "text-amber-700" : "text-slate-500"}`}>
        {label}
      </p>
      <p className={`mt-2 text-3xl font-bold ${highlight ? "text-amber-900" : "text-slate-900"}`}>{value}</p>
    </Link>
  );
}

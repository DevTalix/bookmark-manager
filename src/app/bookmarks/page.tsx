import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";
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

type BookmarksResponse = {
  bookmarks: Bookmark[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export const instant = false;

export default async function BookmarksPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const baseUrl = await getBaseUrl();
  const cookieStore = await cookies();
  const res = await fetch(`${baseUrl}/api/bookmarks`, {
    headers: { cookie: cookieStore.toString() },
    cache: "no-store",
  });
  const data: BookmarksResponse = res.ok
    ? await res.json()
    : { bookmarks: [], total: 0, page: 1, pageSize: 20, totalPages: 1 };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Bookmarks</h1>
          <p className="mt-1 text-sm text-slate-600">
            {data.total} saved {data.total === 1 ? "bookmark" : "bookmarks"}
          </p>
        </div>
        <Link
          href="/bookmarks/new"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          + Add bookmark
        </Link>
      </div>

      {data.bookmarks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-indigo-300 bg-white p-12 text-center">
          <p className="text-slate-600">No bookmarks yet.</p>
          <Link
            href="/bookmarks/new"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Create your first bookmark
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {data.bookmarks.map((b) => (
            <article
              key={b.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {b.title}
                  </a>
                  <p className="mt-1 truncate text-sm text-slate-500">{b.url}</p>
                  {b.description && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {b.description}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    {b.siteName && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                        {b.siteName}
                      </span>
                    )}
                    {b.collection && (
                      <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 font-medium text-indigo-800">
                        {b.collection.name}
                      </span>
                    )}
                    {b.tags.map((t) => (
                      <span
                        key={t.id}
                        className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-indigo-700"
                      >
                        #{t.name}
                      </span>
                    ))}
                  </div>
                </div>
                <Link
                  href={`/bookmarks/${b.id}/edit`}
                  className="shrink-0 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  Edit
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {data.totalPages > 1 && (
        <p className="text-center text-sm text-slate-500">
          Page {data.page} of {data.totalPages}
        </p>
      )}
    </div>
  );
}

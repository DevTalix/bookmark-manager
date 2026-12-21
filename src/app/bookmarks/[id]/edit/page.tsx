"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";

type Bookmark = {
  id: string;
  url: string;
  title: string;
  description: string | null;
  siteName: string | null;
  isFavourite: boolean;
  tags: { id: string; name: string }[];
  collection: { id: string; name: string } | null;
};
type Tag = { id: string; name: string };
type Collection = { id: string; name: string };

export default function EditBookmarkPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [siteName, setSiteName] = useState("");
  const [isFavourite, setIsFavourite] = useState(false);
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [collectionId, setCollectionId] = useState("");

  const [tags, setTags] = useState<Tag[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [listRes, tRes, cRes] = await Promise.all([
          fetch("/api/bookmarks?pageSize=100", { cache: "no-store" }),
          fetch("/api/tags"),
          fetch("/api/collections"),
        ]);
        if (tRes.ok) setTags((await tRes.json()).tags ?? []);
        if (cRes.ok) setCollections((await cRes.json()).collections ?? []);

        if (!listRes.ok) { setNotFound(true); return; }
        const data = await listRes.json();
        const found: Bookmark | undefined = data.bookmarks?.find((b: Bookmark) => b.id === id);
        if (!found) { setNotFound(true); return; }

        setUrl(found.url);
        setTitle(found.title);
        setDescription(found.description ?? "");
        setSiteName(found.siteName ?? "");
        setIsFavourite(found.isFavourite);
        setTagIds(found.tags.map((t) => t.id));
        setCollectionId(found.collection?.id ?? "");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  function toggleTag(tid: string) {
    setTagIds((prev) => (prev.includes(tid) ? prev.filter((x) => x !== tid) : [...prev, tid]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch(`/api/bookmarks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          title,
          description: description || null,
          siteName: siteName || null,
          isFavourite,
          tagIds,
          collectionId: collectionId || null,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push("/bookmarks");
        router.refresh();
        return;
      }
      if (res.status === 400 && data.details?.fieldErrors) {
        setFieldErrors(data.details.fieldErrors);
      } else {
        setFormError(data.error ?? "Failed to update bookmark");
      }
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this bookmark? This cannot be undone.")) return;
    setDeleting(true);
    setFormError(null);
    try {
      const res = await fetch(`/api/bookmarks/${id}`, { method: "DELETE" });
      if (res.ok || res.status === 204) {
        router.push("/bookmarks");
        router.refresh();
        return;
      }
      setFormError("Failed to delete bookmark");
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <p className="text-sm text-slate-600">Loading...</p>;
  if (notFound) {
    return (
      <div className="mx-auto max-w-xl">
        <p className="text-slate-700">Bookmark not found.</p>
        <Link href="/bookmarks" className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-800">? Back to bookmarks</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <Link href="/bookmarks" className="text-sm font-medium text-indigo-600 hover:text-indigo-800">
          ? Back to bookmarks
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Edit bookmark</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm" noValidate>
        <div>
          <label htmlFor="url" className="block text-sm font-semibold text-slate-800">URL</label>
          <input id="url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} required
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
          {fieldErrors.url?.map((m) => <p key={m} className="mt-1 text-sm font-medium text-red-600">{m}</p>)}
        </div>

        <div>
          <label htmlFor="title" className="block text-sm font-semibold text-slate-800">Title</label>
          <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} required
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
          {fieldErrors.title?.map((m) => <p key={m} className="mt-1 text-sm font-medium text-red-600">{m}</p>)}
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-semibold text-slate-800">Description <span className="font-normal text-slate-500">(optional)</span></label>
          <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
        </div>

        <div>
          <label htmlFor="siteName" className="block text-sm font-semibold text-slate-800">Website name <span className="font-normal text-slate-500">(optional)</span></label>
          <input id="siteName" type="text" value={siteName} onChange={(e) => setSiteName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
        </div>

        <div>
          <label htmlFor="collection" className="block text-sm font-semibold text-slate-800">Collection</label>
          <select id="collection" value={collectionId} onChange={(e) => setCollectionId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200">
            <option value="">No collection</option>
            {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div>
          <span className="block text-sm font-semibold text-slate-800">Tags</span>
          {tags.length === 0 ? (
            <p className="mt-1 text-sm text-slate-500">No tags yet.</p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {tags.map((t) => {
                const active = tagIds.includes(t.id);
                return (
                  <button key={t.id} type="button" onClick={() => toggleTag(t.id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${active ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
                    #{t.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input type="checkbox" checked={isFavourite} onChange={(e) => setIsFavourite(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
          Mark as favourite
        </label>

        {formError && <p className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">{formError}</p>}

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-3">
            <button type="submit" disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50">
              {submitting ? "Saving..." : "Save changes"}
            </button>
            <Link href="/bookmarks" className="text-sm font-medium text-slate-600 hover:text-slate-900">Cancel</Link>
          </div>
          <button type="button" onClick={handleDelete} disabled={deleting}
            className="rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50">
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </form>
    </div>
  );
}

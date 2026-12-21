"use client";

import { useEffect, useState } from "react";

type Collection = {
  id: string;
  name: string;
  _count: { bookmarks: number };
};

export default function CollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadCollections() {
    setLoading(true);
    try {
      const res = await fetch("/api/collections", { cache: "no-store" });
      const data = await res.json();
      setCollections(data.collections ?? []);
    } catch {
      setError("Could not load collections.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCollections();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to create collection");
        return;
      }
      setName("");
      await loadCollections();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this collection? Bookmarks inside will be unfiled, not deleted.")) return;
    setError(null);
    try {
      const res = await fetch(`/api/collections/${id}`, { method: "DELETE" });
      if (!res.ok && res.status !== 204) {
        setError("Failed to delete collection");
        return;
      }
      setCollections((prev) => prev.filter((c) => c.id !== id));
    } catch {
      setError("Network error. Please try again.");
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Collections</h1>
        <p className="mt-1 text-sm text-slate-600">Group bookmarks into folders like Work, Learning, Research.</p>
      </div>

      <form onSubmit={handleCreate} className="flex gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New collection name..."
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
        <button
          type="submit"
          disabled={submitting || !name.trim()}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? "Adding..." : "Add collection"}
        </button>
      </form>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}

      {loading ? (
        <p className="text-sm text-slate-600">Loading collections...</p>
      ) : collections.length === 0 ? (
        <div className="rounded-xl border border-dashed border-indigo-300 bg-white p-10 text-center text-slate-600">
          No collections yet. Create your first collection above.
        </div>
      ) : (
        <ul className="space-y-2">
          {collections.map((c) => (
            <li key={c.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <div>
                <span className="font-semibold text-slate-900">{c.name}</span>
                <span className="ml-2 text-xs text-slate-500">
                  {c._count.bookmarks} {c._count.bookmarks === 1 ? "bookmark" : "bookmarks"}
                </span>
              </div>
              <button
                onClick={() => handleDelete(c.id)}
                className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

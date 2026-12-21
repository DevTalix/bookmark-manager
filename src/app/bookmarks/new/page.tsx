"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewBookmarkPage() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [siteName, setSiteName] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          title,
          description: description || undefined,
          siteName: siteName || undefined,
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
        setFormError(data.error ?? "Failed to create bookmark");
      }
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <Link href="/bookmarks" className="text-sm font-medium text-indigo-600 hover:text-indigo-800">
          ? Back to bookmarks
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Add bookmark</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        noValidate
      >
        <div>
          <label htmlFor="url" className="block text-sm font-semibold text-slate-800">
            URL
          </label>
          <input
            id="url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            placeholder="https://example.com"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          {fieldErrors.url?.map((m) => (
            <p key={m} className="mt-1 text-sm font-medium text-red-600">{m}</p>
          ))}
        </div>

        <div>
          <label htmlFor="title" className="block text-sm font-semibold text-slate-800">
            Title
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          {fieldErrors.title?.map((m) => (
            <p key={m} className="mt-1 text-sm font-medium text-red-600">{m}</p>
          ))}
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-semibold text-slate-800">
            Description <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <div>
          <label htmlFor="siteName" className="block text-sm font-semibold text-slate-800">
            Website name <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <input
            id="siteName"
            type="text"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        {formError && (
          <p className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">{formError}</p>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? "Saving..." : "Save bookmark"}
          </button>
          <Link href="/bookmarks" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

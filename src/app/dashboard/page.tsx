export const instant = false;

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import LogoutButton from "@/components/logout-button";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <LogoutButton />
      </div>
      <p className="mt-4 text-gray-600">
        Signed in as <span className="font-medium text-black">{session.user.email}</span>
      </p>
      <Link
        href="/bookmarks"
        className="mt-6 inline-block rounded bg-black px-4 py-2 text-sm text-white"
      >
        View bookmarks
      </Link>
    </main>
  );
}

export const instant = false;

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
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
      <p className="mt-6 text-sm text-gray-500">
        Bookmark management coming soon. This is a placeholder for the real dashboard.
      </p>
    </main>
  );
}

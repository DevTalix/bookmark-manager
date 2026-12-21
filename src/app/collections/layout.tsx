export const instant = false;

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import AppShell from "@/components/app-shell";

export default async function CollectionsLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");
  return <AppShell email={session.user.email}>{children}</AppShell>;
}

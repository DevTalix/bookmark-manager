import { auth } from "@/lib/auth";
import { connection } from "next/server";

export async function getCurrentUser() {
  await connection();
  const session = await auth();
  if (!session?.user?.id) return null;
  return { id: session.user.id, email: session.user.email! };
}

export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [
      totalBookmarks,
      totalCollections,
      totalTags,
      totalFavourites,
      recentBookmarks,
      topTags,
      favouriteBookmarks,
    ] = await Promise.all([
      prisma.bookmark.count({ where: { userId: user.id } }),
      prisma.collection.count({ where: { userId: user.id } }),
      prisma.tag.count({ where: { userId: user.id } }),
      prisma.bookmark.count({ where: { userId: user.id, isFavourite: true } }),
      prisma.bookmark.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { tags: true, collection: true },
      }),
      prisma.tag.findMany({
        where: { userId: user.id },
        orderBy: { bookmarks: { _count: "desc" } },
        take: 5,
        include: { _count: { select: { bookmarks: true } } },
      }),
      prisma.bookmark.findMany({
        where: { userId: user.id, isFavourite: true },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { tags: true, collection: true },
      }),
    ]);

    return NextResponse.json({
      stats: {
        totalBookmarks,
        totalCollections,
        totalTags,
        totalFavourites,
      },
      recentBookmarks,
      topTags,
      favouriteBookmarks,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

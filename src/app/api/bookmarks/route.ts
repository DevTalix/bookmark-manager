import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const createBookmarkSchema = z.object({
  url: z.string().url("Invalid URL"),
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().max(1000).optional(),
  siteName: z.string().max(100).optional(),
  isFavourite: z.boolean().optional(),
  tagIds: z.array(z.string()).optional(),
  collectionId: z.string().nullable().optional(),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createBookmarkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.collectionId) {
      const collection = await prisma.collection.findFirst({
        where: { id: data.collectionId, userId: user.id },
      });
      if (!collection) {
        return NextResponse.json(
          { error: "Collection not found" },
          { status: 400 }
        );
      }
    }

    const bookmark = await prisma.bookmark.create({
      data: {
        url: data.url.trim(),
        title: data.title.trim(),
        description: data.description?.trim() || null,
        siteName: data.siteName?.trim() || null,
        isFavourite: data.isFavourite ?? false,
        user: { connect: { id: user.id } },
        collection: data.collectionId ? { connect: { id: data.collectionId } } : undefined,
        tags: data.tagIds?.length
          ? { connect: data.tagIds.map((id) => ({ id })) }
          : undefined,
      },
      include: { tags: true, collection: true },
    });

    return NextResponse.json({ bookmark }, { status: 201 });
  } catch (error) {
    console.error("Create bookmark error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

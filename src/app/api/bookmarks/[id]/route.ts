import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const updateBookmarkSchema = z.object({
  url: z.string().url("Invalid URL").optional(),
  title: z.string().min(1, "Title is required").max(200).optional(),
  description: z.string().max(1000).nullable().optional(),
  siteName: z.string().max(100).nullable().optional(),
  isFavourite: z.boolean().optional(),
  collectionId: z.string().nullable().optional(),
  tagIds: z.array(z.string()).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;

    const existing = await prisma.bookmark.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Bookmark not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = updateBookmarkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.collectionId !== undefined && data.collectionId !== null) {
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

    if (data.tagIds?.length) {
      const tags = await prisma.tag.findMany({
        where: { id: { in: data.tagIds }, userId: user.id },
      });
      if (tags.length !== data.tagIds.length) {
        return NextResponse.json(
          { error: "One or more tags not found" },
          { status: 400 }
        );
      }
    }

    const bookmark = await prisma.bookmark.update({
      where: { id },
      data: {
        ...(data.url !== undefined && { url: data.url.trim() }),
        ...(data.title !== undefined && { title: data.title.trim() }),
        ...(data.description !== undefined && {
          description: data.description?.trim() || null,
        }),
        ...(data.siteName !== undefined && {
          siteName: data.siteName?.trim() || null,
        }),
        ...(data.isFavourite !== undefined && {
          isFavourite: data.isFavourite,
        }),
        ...(data.collectionId !== undefined && {
          collection: data.collectionId
            ? { connect: { id: data.collectionId } }
            : { disconnect: true },
        }),
        ...(data.tagIds !== undefined && {
          tags: { set: data.tagIds.map((id) => ({ id })) },
        }),
      },
      include: { tags: true, collection: true },
    });

    return NextResponse.json({ bookmark });
  } catch (error) {
    console.error("Update bookmark error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;

    const existing = await prisma.bookmark.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Bookmark not found" },
        { status: 404 }
      );
    }

    await prisma.bookmark.delete({ where: { id } });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Delete bookmark error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

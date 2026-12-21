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
        return NextResponse.json({ error: "Collection not found" }, { status: 400 });
      }
    }

    if (data.tagIds?.length) {
      const tags = await prisma.tag.findMany({
        where: { id: { in: data.tagIds }, userId: user.id },
      });
      if (tags.length !== data.tagIds.length) {
        return NextResponse.json({ error: "One or more tags not found" }, { status: 400 });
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
        collection: data.collectionId
          ? { connect: { id: data.collectionId } }
          : undefined,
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

const listQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(["newest", "oldest", "title"]).default("newest"),
  collectionId: z.string().optional(),
  favouriteOnly: z.enum(["1", "0"]).optional(),
  q: z.string().max(200).optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = new URL(request.url).searchParams;
    const parsed = listQuerySchema.safeParse(Object.fromEntries(searchParams));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query parameters", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { page, pageSize, sort, collectionId, favouriteOnly, q, from, to } = parsed.data;

    const where: Record<string, unknown> = { userId: user.id };
    if (collectionId) where.collectionId = collectionId;
    if (favouriteOnly === "1") where.isFavourite = true;

    if (q && q.trim().length > 0) {
      const term = q.trim();
      where.OR = [
        { title: { contains: term, mode: "insensitive" } },
        { url: { contains: term, mode: "insensitive" } },
        { description: { contains: term, mode: "insensitive" } },
        { tags: { some: { name: { contains: term, mode: "insensitive" } } } },
      ];
    }

    if (from || to) {
      const dateFilter: Record<string, Date> = {};
      if (from) dateFilter.gte = new Date(from);
      if (to) dateFilter.lte = new Date(to);
      where.createdAt = dateFilter;
    }

    const orderBy: Record<string, "asc" | "desc"> =
      sort === "title"
        ? { title: "asc" }
        : sort === "oldest"
          ? { createdAt: "asc" }
          : { createdAt: "desc" };

    const skip = (page - 1) * pageSize;

    const [bookmarks, total] = await Promise.all([
      prisma.bookmark.findMany({
        where,
        orderBy,
        skip,
        take: pageSize,
        include: { tags: true, collection: true },
      }),
      prisma.bookmark.count({ where }),
    ]);

    return NextResponse.json({
      bookmarks,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    });
  } catch (error) {
    console.error("List bookmarks error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

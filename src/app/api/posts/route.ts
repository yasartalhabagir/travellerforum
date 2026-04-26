import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { title, body, communitySlug, country, city, imageUrl } = await req.json();
  if (!title?.trim() || !body?.trim() || !communitySlug) {
    return NextResponse.json({ error: "Title, body, community required" }, { status: 400 });
  }
  const community = await prisma.community.findUnique({ where: { slug: communitySlug } });
  if (!community) return NextResponse.json({ error: "Community not found" }, { status: 404 });

  const post = await prisma.post.create({
    data: {
      title: title.trim().slice(0, 300),
      body: body.trim().slice(0, 10000),
      communityId: community.id,
      authorId: user.id,
      country: country?.trim().toUpperCase().slice(0, 3) || null,
      city: city?.trim().slice(0, 80) || null,
      imageUrl: imageUrl?.trim() || null,
    },
  });

  // Auto-upvote own post
  await prisma.vote.create({ data: { userId: user.id, postId: post.id, value: 1 } });

  return NextResponse.json({ ok: true, postId: post.id, communitySlug: community.slug, country: post.country });
}

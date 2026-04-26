import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { postId, body } = await req.json();
  if (!postId || !body?.trim()) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  const comment = await prisma.comment.create({
    data: { postId, authorId: user.id, body: body.trim().slice(0, 5000) },
  });
  await prisma.commentVote.create({
    data: { userId: user.id, commentId: comment.id, value: 1 },
  });
  return NextResponse.json({ ok: true, commentId: comment.id });
}

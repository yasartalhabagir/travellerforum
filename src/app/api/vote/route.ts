import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { targetId, target, value } = await req.json();
  if (!["post", "comment"].includes(target)) {
    return NextResponse.json({ error: "Invalid target" }, { status: 400 });
  }
  if (![1, -1, 0].includes(value)) {
    return NextResponse.json({ error: "Invalid value" }, { status: 400 });
  }

  if (target === "post") {
    if (value === 0) {
      await prisma.vote.deleteMany({ where: { userId: user.id, postId: targetId } });
    } else {
      await prisma.vote.upsert({
        where: { userId_postId: { userId: user.id, postId: targetId } },
        create: { userId: user.id, postId: targetId, value },
        update: { value },
      });
    }
  } else {
    if (value === 0) {
      await prisma.commentVote.deleteMany({ where: { userId: user.id, commentId: targetId } });
    } else {
      await prisma.commentVote.upsert({
        where: { userId_commentId: { userId: user.id, commentId: targetId } },
        create: { userId: user.id, commentId: targetId, value },
        update: { value },
      });
    }
  }

  return NextResponse.json({ ok: true });
}

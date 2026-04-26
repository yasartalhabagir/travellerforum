import { prisma } from "./prisma";
import { hotScore } from "./utils";
import type { SortKey } from "@/components/SortTabs";

export async function getFeed(opts: {
  sort?: SortKey;
  communityId?: string;
  country?: string;
  authorId?: string;
  currentUserId?: string;
}) {
  const { sort = "best", communityId, country, authorId, currentUserId } = opts;

  const where: any = {};
  if (communityId) where.communityId = communityId;
  if (country) where.country = country.toUpperCase();
  if (authorId) where.authorId = authorId;

  const posts = await prisma.post.findMany({
    where,
    include: {
      author: { select: { username: true } },
      community: { select: { slug: true, name: true } },
      _count: { select: { comments: true } },
      votes: true,
    },
    orderBy: sort === "new" ? { createdAt: "desc" } : { createdAt: "desc" },
    take: 100,
  });

  const enriched = posts.map((p) => {
    const score = p.votes.reduce((acc, v) => acc + v.value, 0);
    const userVote = currentUserId
      ? p.votes.find((v) => v.userId === currentUserId)?.value ?? 0
      : 0;
    return { post: p, score, userVote };
  });

  if (sort === "top") enriched.sort((a, b) => b.score - a.score);
  else if (sort === "hot" || sort === "best") {
    enriched.sort((a, b) => hotScore(b.score, b.post.createdAt) - hotScore(a.score, a.post.createdAt));
  }
  // "new" already sorted by query

  return enriched;
}

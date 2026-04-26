import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { PostCard } from "@/components/PostCard";

export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = (searchParams.q || "").trim();
  if (!q) {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-reddit-border rounded p-6 text-center text-sm text-reddit-muted">
        Enter a search query in the bar above.
      </div>
    );
  }

  const user = await getCurrentUser();

  const [posts, communities, users] = await Promise.all([
    prisma.post.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { body: { contains: q } },
          { city: { contains: q } },
        ],
      },
      include: {
        author: { select: { username: true } },
        community: { select: { slug: true, name: true } },
        _count: { select: { comments: true } },
        votes: true,
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.community.findMany({
      where: {
        OR: [
          { slug: { contains: q } },
          { name: { contains: q } },
          { description: { contains: q } },
        ],
      },
      take: 6,
    }),
    prisma.user.findMany({
      where: { username: { contains: q } },
      take: 6,
      include: { profile: true, _count: { select: { posts: true } } },
    }),
  ]);

  const enrichedPosts = posts.map((p) => ({
    post: p,
    score: p.votes.reduce((a, v) => a + v.value, 0),
    userVote: user ? p.votes.find((v) => v.userId === user.id)?.value ?? 0 : 0,
  }));

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <h1 className="text-lg font-bold">
        Search results for <span className="text-reddit-orange">{q}</span>
      </h1>

      {communities.length > 0 && (
        <div className="bg-white border border-reddit-border rounded">
          <div className="p-3 font-bold text-sm border-b border-reddit-border">Communities</div>
          {communities.map((c) => (
            <Link key={c.id} href={`/c/${c.slug}`} className="block p-3 border-b border-reddit-border last:border-b-0 hover:bg-reddit-hover">
              <div className="font-bold">c/{c.slug}</div>
              <div className="text-xs text-reddit-muted">{c.memberCount.toLocaleString()} members · {c.description}</div>
            </Link>
          ))}
        </div>
      )}

      {users.length > 0 && (
        <div className="bg-white border border-reddit-border rounded">
          <div className="p-3 font-bold text-sm border-b border-reddit-border">People</div>
          {users.map((u) => (
            <Link key={u.id} href={`/u/${u.username}`} className="block p-3 border-b border-reddit-border last:border-b-0 hover:bg-reddit-hover">
              <div className="font-bold">u/{u.username}</div>
              <div className="text-xs text-reddit-muted">{u._count.posts} posts · {u.profile?.bio || "No bio"}</div>
            </Link>
          ))}
        </div>
      )}

      <div>
        <h2 className="text-xs font-bold uppercase text-reddit-muted mb-2">Posts ({enrichedPosts.length})</h2>
        {enrichedPosts.length === 0 ? (
          <div className="bg-white border border-reddit-border rounded p-6 text-center text-sm text-reddit-muted">
            No posts match &quot;{q}&quot;.
          </div>
        ) : (
          <div className="space-y-2">
            {enrichedPosts.map(({ post, score, userVote }) => (
              <PostCard key={post.id} post={post} score={score} userVote={userVote} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

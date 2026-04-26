import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { PostCard } from "@/components/PostCard";

export default async function UserPostsPage({ params }: { params: { username: string } }) {
  const profileUser = await prisma.user.findUnique({ where: { username: params.username } });
  if (!profileUser) notFound();
  const currentUser = await getCurrentUser();

  const posts = await prisma.post.findMany({
    where: { authorId: profileUser.id },
    include: {
      author: { select: { username: true } },
      community: { select: { slug: true, name: true } },
      _count: { select: { comments: true } },
      votes: true,
    },
    orderBy: { createdAt: "desc" },
  });
  const enriched = posts.map((p) => ({
    post: p,
    score: p.votes.reduce((a, v) => a + v.value, 0),
    userVote: currentUser ? p.votes.find((v) => v.userId === currentUser.id)?.value ?? 0 : 0,
  }));

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white border border-reddit-border rounded mb-3">
        <div className="flex border-b border-reddit-border text-sm">
          <Link href={`/u/${params.username}`} className="px-4 py-2 text-reddit-muted hover:bg-reddit-hover">Overview</Link>
          <Link href={`/u/${params.username}/posts`} className="px-4 py-2 font-bold border-b-2 border-reddit-blue">Posts</Link>
          <Link href={`/u/${params.username}/comments`} className="px-4 py-2 text-reddit-muted hover:bg-reddit-hover">Comments</Link>
        </div>
      </div>
      <div className="space-y-2">
        {enriched.length === 0 ? (
          <div className="bg-white border border-reddit-border rounded p-6 text-center text-sm text-reddit-muted">
            u/{params.username} hasn&apos;t posted anything yet.
          </div>
        ) : (
          enriched.map(({ post, score, userVote }) => (
            <PostCard key={post.id} post={post} score={score} userVote={userVote} />
          ))
        )}
      </div>
    </div>
  );
}

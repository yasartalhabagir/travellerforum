import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { timeAgo } from "@/lib/utils";

export default async function UserCommentsPage({ params }: { params: { username: string } }) {
  const profileUser = await prisma.user.findUnique({ where: { username: params.username } });
  if (!profileUser) notFound();

  const comments = await prisma.comment.findMany({
    where: { authorId: profileUser.id },
    include: {
      post: { select: { id: true, title: true, country: true, community: { select: { slug: true } } } },
      votes: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white border border-reddit-border rounded mb-3">
        <div className="flex border-b border-reddit-border text-sm">
          <Link href={`/u/${params.username}`} className="px-4 py-2 text-reddit-muted hover:bg-reddit-hover">Overview</Link>
          <Link href={`/u/${params.username}/posts`} className="px-4 py-2 text-reddit-muted hover:bg-reddit-hover">Posts</Link>
          <Link href={`/u/${params.username}/comments`} className="px-4 py-2 font-bold border-b-2 border-reddit-blue">Comments</Link>
        </div>
      </div>

      {comments.length === 0 ? (
        <div className="bg-white border border-reddit-border rounded p-6 text-center text-sm text-reddit-muted">
          u/{params.username} hasn&apos;t commented yet.
        </div>
      ) : (
        <div className="bg-white border border-reddit-border rounded">
          {comments.map((c) => {
            const score = c.votes.reduce((a, v) => a + v.value, 0);
            const href = c.post.country
              ? `/c/${c.post.community.slug}/${c.post.country.toLowerCase()}/${c.post.id}`
              : `/c/${c.post.community.slug}/_/${c.post.id}`;
            return (
              <div key={c.id} className="p-3 border-b border-reddit-border last:border-b-0 text-sm">
                <div className="text-xs text-reddit-muted mb-1">
                  <span className="font-bold text-reddit-text">u/{params.username}</span> commented on{" "}
                  <Link href={href} className="text-reddit-blue font-semibold hover:underline">
                    {c.post.title}
                  </Link>
                  {" · "}
                  {timeAgo(c.createdAt)}
                  {" · "}
                  <span className={score > 0 ? "text-reddit-orange font-bold" : "text-reddit-muted"}>{score} pts</span>
                </div>
                <p className="whitespace-pre-wrap">{c.body}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

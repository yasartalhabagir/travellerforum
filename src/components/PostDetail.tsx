import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { VoteButtons } from "@/components/VoteButtons";
import { CommentForm } from "@/components/CommentForm";
import { CommentItem } from "@/components/CommentItem";
import { timeAgo } from "@/lib/utils";

export async function PostDetail({ postId }: { postId: string }) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: {
      author: { select: { username: true } },
      community: { select: { slug: true, name: true, description: true, memberCount: true } },
      votes: true,
      comments: {
        include: {
          author: { select: { username: true } },
          votes: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!post) notFound();

  const user = await getCurrentUser();
  const score = post.votes.reduce((acc, v) => acc + v.value, 0);
  const userVote = user ? post.votes.find((v) => v.userId === user.id)?.value ?? 0 : 0;

  const sortedComments = post.comments
    .map((c) => {
      const cScore = c.votes.reduce((a, v) => a + v.value, 0);
      const cUserVote = user ? c.votes.find((v) => v.userId === user.id)?.value ?? 0 : 0;
      return { c, cScore, cUserVote };
    })
    .sort((a, b) => b.cScore - a.cScore);

  return (
    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_312px] gap-6">
      <section>
        <article className="bg-white border border-reddit-border rounded flex">
          <div className="bg-gray-50 rounded-l p-2 flex flex-col items-center">
            <VoteButtons targetId={post.id} target="post" initialScore={score} initialValue={userVote} />
          </div>
          <div className="flex-1 p-3 min-w-0">
            <div className="text-xs text-reddit-muted mb-1">
              <Link href={`/c/${post.community.slug}`} className="font-bold text-reddit-text hover:underline">
                c/{post.community.slug}
              </Link>
              <span> · Posted by </span>
              <Link href={`/u/${post.author.username}`} className="hover:underline">
                u/{post.author.username}
              </Link>
              <span> · {timeAgo(post.createdAt)}</span>
              {post.country && (
                <span className="ml-2 px-1.5 py-0.5 bg-reddit-hover rounded text-[10px] font-semibold uppercase">
                  📍 {post.city ? `${post.city}, ${post.country}` : post.country}
                </span>
              )}
            </div>
            <h1 className="text-xl font-semibold leading-tight">{post.title}</h1>
            <p className="text-sm text-reddit-text mt-3 whitespace-pre-wrap">{post.body}</p>
            {post.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.imageUrl} alt="" className="mt-3 max-h-96 rounded border border-reddit-border" />
            )}
            <div className="mt-3 flex items-center gap-3 text-xs text-reddit-muted font-semibold border-t border-reddit-border pt-2">
              <span>💬 {post.comments.length} Comments</span>
              <button className="hover:bg-reddit-hover px-2 py-1 rounded">Share</button>
              <button className="hover:bg-reddit-hover px-2 py-1 rounded">Save</button>
            </div>
          </div>
        </article>

        <div className="mt-3">
          <CommentForm postId={post.id} isLoggedIn={!!user} />
        </div>

        <div className="bg-white border border-reddit-border rounded">
          <div className="p-3 border-b border-reddit-border text-xs text-reddit-muted font-bold uppercase">
            {post.comments.length} {post.comments.length === 1 ? "Comment" : "Comments"} · sorted by top
          </div>
          {sortedComments.length === 0 ? (
            <div className="p-6 text-center text-sm text-reddit-muted">
              No comments yet. Be the first to share your thoughts.
            </div>
          ) : (
            sortedComments.map(({ c, cScore, cUserVote }) => (
              <CommentItem
                key={c.id}
                id={c.id}
                body={c.body}
                createdAt={c.createdAt}
                authorUsername={c.author.username}
                score={cScore}
                userVote={cUserVote}
              />
            ))
          )}
        </div>
      </section>

      <aside className="hidden md:block">
        <div className="bg-white border border-reddit-border rounded sticky top-16">
          <div className="bg-blue-700 text-white p-3 rounded-t font-bold text-sm">
            About c/{post.community.slug}
          </div>
          <div className="p-3 text-sm">
            <p className="mb-2">{post.community.description}</p>
            <p className="text-xs text-reddit-muted">{post.community.memberCount.toLocaleString()} members</p>
            <Link
              href={`/c/${post.community.slug}`}
              className="block mt-3 text-center border border-reddit-border rounded-full py-1 font-bold hover:bg-reddit-hover"
            >
              Visit community
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}

import Link from "next/link";
import { VoteButtons } from "./VoteButtons";
import { timeAgo } from "@/lib/utils";

type Props = {
  post: {
    id: string;
    title: string;
    body: string;
    imageUrl: string | null;
    country: string | null;
    city: string | null;
    createdAt: Date;
    author: { username: string };
    community: { slug: string; name: string };
    _count: { comments: number };
  };
  score: number;
  userVote: number;
};

export function PostCard({ post, score, userVote }: Props) {
  const postHref = post.country
    ? `/c/${post.community.slug}/${post.country.toLowerCase()}/${post.id}`
    : `/c/${post.community.slug}/_/${post.id}`;
  return (
    <article className="bg-white border border-reddit-border rounded flex hover:border-reddit-muted">
      <div className="bg-gray-50 rounded-l p-2 flex flex-col items-center">
        <VoteButtons targetId={post.id} target="post" initialScore={score} initialValue={userVote} />
      </div>
      <div className="flex-1 p-2 min-w-0">
        <div className="text-xs text-reddit-muted mb-1 truncate">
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
        <Link href={postHref}>
          <h2 className="font-semibold text-base leading-snug hover:underline">{post.title}</h2>
        </Link>
        <p className="text-sm text-reddit-text mt-1 line-clamp-3 whitespace-pre-wrap">{post.body}</p>
        <div className="mt-2 flex items-center gap-3 text-xs text-reddit-muted font-semibold">
          <Link href={postHref} className="hover:bg-reddit-hover px-2 py-1 rounded">
            💬 {post._count.comments} Comments
          </Link>
          <button className="hover:bg-reddit-hover px-2 py-1 rounded">Share</button>
          <button className="hover:bg-reddit-hover px-2 py-1 rounded">Save</button>
        </div>
      </div>
    </article>
  );
}

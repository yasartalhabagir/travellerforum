import { LeftSidebar } from "@/components/LeftSidebar";
import { RightSidebar } from "@/components/RightSidebar";
import { PostCard } from "@/components/PostCard";
import { SortTabs, type SortKey } from "@/components/SortTabs";
import { getFeed } from "@/lib/feed";
import { getCurrentUser } from "@/lib/session";

export default async function HomePage({ searchParams }: { searchParams: { sort?: string } }) {
  const sort = (searchParams.sort as SortKey) || "best";
  const user = await getCurrentUser();
  const feed = await getFeed({ sort, currentUserId: user?.id });

  return (
    <div className="grid grid-cols-1 md:grid-cols-[160px_minmax(0,1fr)_312px] gap-6">
      <div className="hidden md:block">
        <LeftSidebar />
      </div>

      <section>
        <SortTabs current={sort} basePath="/" />
        <div className="space-y-2">
          {feed.length === 0 && (
            <div className="bg-white border border-reddit-border rounded p-6 text-center text-reddit-muted">
              No posts yet. Be the first to share a trip.
            </div>
          )}
          {feed.map(({ post, score, userVote }) => (
            <PostCard key={post.id} post={post} score={score} userVote={userVote} />
          ))}
        </div>
      </section>

      <div className="hidden md:block">
        <RightSidebar />
      </div>
    </div>
  );
}

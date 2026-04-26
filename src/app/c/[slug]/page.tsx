import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getFeed } from "@/lib/feed";
import { PostCard } from "@/components/PostCard";
import { SortTabs, type SortKey } from "@/components/SortTabs";
import { LeftSidebar } from "@/components/LeftSidebar";
import { COUNTRY_NAME_BY_CODE } from "@/lib/countries";

export default async function CommunityPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { sort?: string };
}) {
  const community = await prisma.community.findUnique({ where: { slug: params.slug } });
  if (!community) notFound();
  const sort = (searchParams.sort as SortKey) || "best";
  const user = await getCurrentUser();
  const feed = await getFeed({ sort, communityId: community.id, currentUserId: user?.id });

  // Top countries for this community (for filter chips)
  const countryGroups = await prisma.post.groupBy({
    by: ["country"],
    where: { communityId: community.id, country: { not: null } },
    _count: { country: true },
    orderBy: { _count: { country: "desc" } },
    take: 8,
  });

  return (
    <>
      {/* Banner */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-500 h-20 rounded-t" />
      <div className="bg-white border border-reddit-border rounded-b mb-4 px-4 pb-3 pt-2">
        <div className="flex items-end gap-3">
          <div className="w-16 h-16 rounded-full bg-reddit-orange border-4 border-white -mt-8 flex items-center justify-center text-white text-2xl font-bold">
            {community.name[0]}
          </div>
          <div>
            <h1 className="text-xl font-bold">{community.name}</h1>
            <p className="text-xs text-reddit-muted">c/{community.slug} · {community.memberCount.toLocaleString()} members</p>
          </div>
          <button className="ml-auto px-4 py-1 bg-reddit-blue text-white rounded-full text-sm font-bold hover:opacity-90">
            Join
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[160px_minmax(0,1fr)_312px] gap-6">
        <div className="hidden md:block">
          <LeftSidebar />
        </div>

        <section>
          {countryGroups.length > 0 && (
            <div className="bg-white border border-reddit-border rounded p-2 flex flex-wrap gap-1 mb-3 text-xs">
              <span className="text-reddit-muted font-bold uppercase mr-2 self-center">Filter by country:</span>
              {countryGroups.map((g) => (
                <Link
                  key={g.country}
                  href={`/c/${community.slug}/${g.country!.toLowerCase()}`}
                  className="px-2 py-1 rounded-full bg-reddit-hover hover:bg-reddit-border font-semibold"
                >
                  {COUNTRY_NAME_BY_CODE[g.country!] || g.country} ({g._count.country})
                </Link>
              ))}
            </div>
          )}

          <SortTabs current={sort} basePath={`/c/${community.slug}`} />
          <div className="space-y-2">
            {feed.length === 0 && (
              <div className="bg-white border border-reddit-border rounded p-6 text-center text-reddit-muted">
                No posts in c/{community.slug} yet.{" "}
                <Link href={`/submit?c=${community.slug}`} className="text-reddit-blue font-semibold hover:underline">
                  Be the first to post.
                </Link>
              </div>
            )}
            {feed.map(({ post, score, userVote }) => (
              <PostCard key={post.id} post={post} score={score} userVote={userVote} />
            ))}
          </div>
        </section>

        <aside className="hidden md:block space-y-3">
          <div className="bg-white border border-reddit-border rounded">
            <div className="bg-blue-700 text-white p-3 rounded-t font-bold text-sm">About</div>
            <div className="p-3 text-sm">
              <p className="mb-3 whitespace-pre-wrap">{community.description}</p>
              <div className="border-t border-reddit-border pt-2 text-xs text-reddit-muted">
                Created {new Date(community.createdAt).toLocaleDateString()}
              </div>
              <Link
                href={`/submit?c=${community.slug}`}
                className="block mt-3 text-center bg-reddit-blue text-white font-bold py-1.5 rounded-full hover:opacity-90"
              >
                Create Post
              </Link>
            </div>
          </div>

          {community.rules && (
            <div className="bg-white border border-reddit-border rounded">
              <div className="p-3 font-bold text-sm border-b border-reddit-border">c/{community.slug} Rules</div>
              <pre className="p-3 text-xs whitespace-pre-wrap font-sans">{community.rules}</pre>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

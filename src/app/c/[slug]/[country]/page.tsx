import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getFeed } from "@/lib/feed";
import { PostCard } from "@/components/PostCard";
import { SortTabs, type SortKey } from "@/components/SortTabs";
import { LeftSidebar } from "@/components/LeftSidebar";
import { COUNTRY_NAME_BY_CODE } from "@/lib/countries";

export default async function CommunityCountryPage({
  params,
  searchParams,
}: {
  params: { slug: string; country: string };
  searchParams: { sort?: string };
}) {
  const community = await prisma.community.findUnique({ where: { slug: params.slug } });
  if (!community) notFound();
  const countryCode = params.country.toUpperCase();
  // "_" is a placeholder used by submit redirect when no country chosen — treat as no filter
  if (params.country === "_") {
    return (
      <div className="bg-white border border-reddit-border rounded p-6 text-center">
        <p>This is a placeholder country path. <Link href={`/c/${community.slug}`} className="text-reddit-blue font-bold underline">Go to c/{community.slug}</Link>.</p>
      </div>
    );
  }
  const countryName = COUNTRY_NAME_BY_CODE[countryCode];
  if (!countryName) notFound();

  const sort = (searchParams.sort as SortKey) || "best";
  const user = await getCurrentUser();
  const feed = await getFeed({ sort, communityId: community.id, country: countryCode, currentUserId: user?.id });

  return (
    <>
      <div className="bg-white border border-reddit-border rounded mb-4 p-4">
        <div className="text-xs text-reddit-muted">
          <Link href={`/c/${community.slug}`} className="hover:underline font-semibold">c/{community.slug}</Link>
          {" › "}
          <span className="font-semibold text-reddit-text">{countryName}</span>
        </div>
        <h1 className="text-lg font-bold">📍 {countryName} in c/{community.slug}</h1>
        <p className="text-xs text-reddit-muted">{feed.length} posts about {countryName}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[160px_minmax(0,1fr)_312px] gap-6">
        <div className="hidden md:block">
          <LeftSidebar />
        </div>

        <section>
          <SortTabs current={sort} basePath={`/c/${community.slug}/${params.country}`} />
          <div className="space-y-2">
            {feed.length === 0 && (
              <div className="bg-white border border-reddit-border rounded p-6 text-center text-reddit-muted">
                No posts about {countryName} in c/{community.slug} yet.
              </div>
            )}
            {feed.map(({ post, score, userVote }) => (
              <PostCard key={post.id} post={post} score={score} userVote={userVote} />
            ))}
          </div>
        </section>

        <aside className="hidden md:block">
          <div className="bg-white border border-reddit-border rounded">
            <div className="p-3 font-bold text-sm border-b border-reddit-border">About this filter</div>
            <div className="p-3 text-sm">
              You&apos;re seeing posts in <strong>c/{community.slug}</strong> tagged with country <strong>{countryName}</strong>.
              <Link href={`/c/${community.slug}`} className="block mt-3 text-center border border-reddit-border rounded-full py-1 font-bold hover:bg-reddit-hover">
                Clear filter
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}

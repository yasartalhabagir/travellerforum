import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { WorldMap } from "@/components/WorldMap";
import { EditableWorldMap } from "@/components/EditableWorldMap";
import { PostCard } from "@/components/PostCard";
import { timeAgo } from "@/lib/utils";
import { COUNTRY_NAME_BY_CODE } from "@/lib/countries";

export default async function UserProfilePage({ params }: { params: { username: string } }) {
  const profileUser = await prisma.user.findUnique({
    where: { username: params.username },
    include: {
      profile: true,
      visitedCountries: { orderBy: { countryName: "asc" } },
      _count: { select: { posts: true, comments: true } },
    },
  });
  if (!profileUser) notFound();

  const currentUser = await getCurrentUser();
  const isOwnProfile = currentUser?.id === profileUser.id;

  const recentPosts = await prisma.post.findMany({
    where: { authorId: profileUser.id },
    include: {
      author: { select: { username: true } },
      community: { select: { slug: true, name: true } },
      _count: { select: { comments: true } },
      votes: true,
    },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  const enrichedPosts = recentPosts.map((p) => ({
    post: p,
    score: p.votes.reduce((a, v) => a + v.value, 0),
    userVote: currentUser ? p.votes.find((v) => v.userId === currentUser.id)?.value ?? 0 : 0,
  }));

  const recentComments = await prisma.comment.findMany({
    where: { authorId: profileUser.id },
    include: { post: { select: { id: true, title: true, community: { select: { slug: true } }, country: true } } },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const visitedCodes = profileUser.visitedCountries.map((v) => v.countryCode);
  const homeName = profileUser.profile?.homeCountry ? COUNTRY_NAME_BY_CODE[profileUser.profile.homeCountry] : null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_312px] gap-6">
      <section className="space-y-4">
        {/* Profile header */}
        <div className="bg-white border border-reddit-border rounded p-4">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-full bg-reddit-orange flex items-center justify-center text-white text-2xl font-bold">
              {profileUser.username[0].toUpperCase()}
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-bold">u/{profileUser.username}</h1>
              <p className="text-xs text-reddit-muted">
                Joined {new Date(profileUser.createdAt).toLocaleDateString()}
                {homeName && ` · 🏠 ${homeName}`}
              </p>
            </div>
            {isOwnProfile && (
              <Link href="/settings" className="px-3 py-1 border border-reddit-border rounded-full text-xs font-bold hover:bg-reddit-hover">
                Edit profile
              </Link>
            )}
          </div>
          {profileUser.profile?.bio && (
            <p className="mt-3 text-sm whitespace-pre-wrap">{profileUser.profile.bio}</p>
          )}
          <div className="mt-3 grid grid-cols-4 gap-2 text-center border-t border-reddit-border pt-3">
            <div>
              <div className="text-lg font-bold text-reddit-orange">{visitedCodes.length}</div>
              <div className="text-xs text-reddit-muted">Countries</div>
            </div>
            <div>
              <div className="text-lg font-bold text-reddit-orange">{profileUser.profile?.citiesCount ?? 0}</div>
              <div className="text-xs text-reddit-muted">Cities</div>
            </div>
            <div>
              <div className="text-lg font-bold">{profileUser._count.posts}</div>
              <div className="text-xs text-reddit-muted">Posts</div>
            </div>
            <div>
              <div className="text-lg font-bold">{profileUser._count.comments}</div>
              <div className="text-xs text-reddit-muted">Comments</div>
            </div>
          </div>
        </div>

        {/* World map */}
        <div className="bg-white border border-reddit-border rounded p-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-bold text-sm">🗺️ Travel Map</h2>
            <span className="text-xs text-reddit-muted">
              {visitedCodes.length} of ~195 countries
            </span>
          </div>
          {isOwnProfile ? (
            <EditableWorldMap initial={visitedCodes} />
          ) : (
            <WorldMap visited={visitedCodes} />
          )}
          {profileUser.visitedCountries.length > 0 && (
            <div className="mt-3 text-xs text-reddit-muted">
              <strong className="text-reddit-text">Visited:</strong>{" "}
              {profileUser.visitedCountries.map((v) => v.countryName).join(", ")}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="bg-white border border-reddit-border rounded">
          <div className="flex border-b border-reddit-border text-sm">
            <Link href={`/u/${profileUser.username}`} className="px-4 py-2 font-bold border-b-2 border-reddit-blue">Overview</Link>
            <Link href={`/u/${profileUser.username}/posts`} className="px-4 py-2 text-reddit-muted hover:bg-reddit-hover">Posts</Link>
            <Link href={`/u/${profileUser.username}/comments`} className="px-4 py-2 text-reddit-muted hover:bg-reddit-hover">Comments</Link>
          </div>
        </div>

        {/* Recent posts */}
        <div>
          <h3 className="text-xs font-bold uppercase text-reddit-muted mb-2">Recent posts</h3>
          {enrichedPosts.length === 0 ? (
            <div className="bg-white border border-reddit-border rounded p-4 text-center text-sm text-reddit-muted">
              No posts yet.
            </div>
          ) : (
            <div className="space-y-2">
              {enrichedPosts.map(({ post, score, userVote }) => (
                <PostCard key={post.id} post={post} score={score} userVote={userVote} />
              ))}
            </div>
          )}
        </div>

        {/* Recent comments */}
        <div>
          <h3 className="text-xs font-bold uppercase text-reddit-muted mb-2">Recent comments</h3>
          {recentComments.length === 0 ? (
            <div className="bg-white border border-reddit-border rounded p-4 text-center text-sm text-reddit-muted">
              No comments yet.
            </div>
          ) : (
            <div className="bg-white border border-reddit-border rounded">
              {recentComments.map((c) => {
                const href = c.post.country
                  ? `/c/${c.post.community.slug}/${c.post.country.toLowerCase()}/${c.post.id}`
                  : `/c/${c.post.community.slug}/_/${c.post.id}`;
                return (
                  <div key={c.id} className="p-3 border-b border-reddit-border last:border-b-0 text-sm">
                    <div className="text-xs text-reddit-muted mb-1">
                      <span className="font-bold text-reddit-text">u/{profileUser.username}</span> commented on{" "}
                      <Link href={href} className="text-reddit-blue font-semibold hover:underline">
                        {c.post.title}
                      </Link>
                      {" · "}
                      {timeAgo(c.createdAt)}
                    </div>
                    <p className="whitespace-pre-wrap">{c.body}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <aside className="hidden md:block">
        <div className="bg-white border border-reddit-border rounded sticky top-16">
          <div className="bg-blue-700 text-white p-3 rounded-t font-bold text-sm">u/{profileUser.username}</div>
          <div className="p-3 text-xs text-reddit-muted">
            {profileUser.profile?.bio || <span className="italic">No bio yet.</span>}
          </div>
        </div>
      </aside>
    </div>
  );
}

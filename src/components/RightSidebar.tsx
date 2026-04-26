import Link from "next/link";
import { prisma } from "@/lib/prisma";

export async function RightSidebar() {
  const communities = await prisma.community.findMany({
    orderBy: { memberCount: "desc" },
  });
  return (
    <aside className="space-y-3">
      <div className="bg-white border border-reddit-border rounded">
        <div className="bg-blue-700 text-white p-3 rounded-t font-bold text-sm">
          About travellerforum
        </div>
        <div className="p-3 text-sm">
          <p className="mb-3">
            A community for travelers, expats, Erasmus students, and digital nomads. Share your trips, warn about scams, ask visa questions.
          </p>
          <div className="flex gap-2 text-xs border-t border-reddit-border pt-3">
            <div>
              <div className="font-bold">{communities.length}</div>
              <div className="text-reddit-muted">Communities</div>
            </div>
          </div>
          <Link
            href="/submit"
            className="block mt-3 text-center bg-reddit-blue text-white font-bold py-1.5 rounded-full hover:opacity-90"
          >
            Create Post
          </Link>
        </div>
      </div>

      <div className="bg-white border border-reddit-border rounded">
        <div className="p-3 font-bold text-sm border-b border-reddit-border">
          Top Communities
        </div>
        <ol className="text-sm">
          {communities.map((c, i) => (
            <li key={c.id} className="flex items-center gap-2 px-3 py-2 hover:bg-reddit-hover border-b border-reddit-border last:border-b-0">
              <span className="text-reddit-muted w-4">{i + 1}</span>
              <Link href={`/c/${c.slug}`} className="font-semibold flex-1 truncate hover:underline">
                c/{c.slug}
              </Link>
              <span className="text-xs text-reddit-muted">{c.memberCount.toLocaleString()}</span>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}

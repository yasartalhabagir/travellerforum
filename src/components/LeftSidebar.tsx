import Link from "next/link";
import { prisma } from "@/lib/prisma";

export async function LeftSidebar() {
  const communities = await prisma.community.findMany({ orderBy: { name: "asc" } });
  return (
    <aside className="bg-white border border-reddit-border rounded p-3 text-sm sticky top-16">
      <div className="font-bold text-reddit-muted text-xs uppercase mb-2">Feeds</div>
      <ul className="space-y-1 mb-4">
        <li><Link href="/" className="block px-2 py-1 rounded hover:bg-reddit-hover">🏠 Home</Link></li>
        <li><Link href="/?sort=top" className="block px-2 py-1 rounded hover:bg-reddit-hover">🔥 Popular</Link></li>
      </ul>

      <div className="font-bold text-reddit-muted text-xs uppercase mb-2">Topics</div>
      <ul className="space-y-1">
        {communities.map((c) => (
          <li key={c.id}>
            <Link href={`/c/${c.slug}`} className="block px-2 py-1 rounded hover:bg-reddit-hover truncate">
              c/{c.slug}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}

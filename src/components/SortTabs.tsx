import Link from "next/link";

export type SortKey = "best" | "hot" | "new" | "top";

export function SortTabs({ current, basePath }: { current: SortKey; basePath: string }) {
  const sorts: SortKey[] = ["best", "hot", "new", "top"];
  return (
    <div className="bg-white border border-reddit-border rounded p-2 flex gap-1 mb-3">
      {sorts.map((s) => (
        <Link
          key={s}
          href={`${basePath}?sort=${s}`}
          className={`px-3 py-1 rounded-full text-sm font-bold capitalize ${
            current === s ? "bg-reddit-hover text-reddit-text" : "text-reddit-muted hover:bg-reddit-hover"
          }`}
        >
          {s}
        </Link>
      ))}
    </div>
  );
}

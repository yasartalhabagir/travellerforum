"use client";
import { useState } from "react";
import { WorldMap } from "./WorldMap";
import { useRouter } from "next/navigation";

export function EditableWorldMap({ initial }: { initial: string[] }) {
  const [visited, setVisited] = useState<string[]>(initial);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function toggle(code: string) {
    if (pending) return;
    setPending(true);
    const isCurrentlyVisited = visited.includes(code);
    // optimistic update
    setVisited((prev) =>
      isCurrentlyVisited ? prev.filter((c) => c !== code) : [...prev, code]
    );
    const res = await fetch("/api/visited", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ countryCode: code }),
    });
    if (!res.ok) {
      // revert on failure
      setVisited(initial);
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Failed to update");
    } else {
      router.refresh();
    }
    setPending(false);
  }

  return (
    <div>
      <div className="text-xs text-reddit-muted mb-2">
        Click a country to toggle it. Visited: <span className="font-bold text-reddit-text">{visited.length}</span>
      </div>
      <WorldMap visited={visited} editable onToggle={toggle} />
    </div>
  );
}

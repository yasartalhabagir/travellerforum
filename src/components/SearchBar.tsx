"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SearchBar() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
      }}
      className="w-full"
    >
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search travellerforum"
        className="w-full h-9 px-3 bg-reddit-hover border border-transparent rounded-full text-sm focus:bg-white focus:border-reddit-blue outline-none"
      />
    </form>
  );
}

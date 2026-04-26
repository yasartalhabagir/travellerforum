"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type Props = {
  targetId: string;
  target: "post" | "comment";
  initialScore: number;
  initialValue: number; // -1, 0, 1
  vertical?: boolean;
};

export function VoteButtons({ targetId, target, initialScore, initialValue, vertical = true }: Props) {
  const router = useRouter();
  const [score, setScore] = useState(initialScore);
  const [value, setValue] = useState(initialValue);
  const [pending, start] = useTransition();

  async function cast(next: number) {
    const newValue = value === next ? 0 : next;
    const diff = newValue - value;
    setScore(score + diff);
    setValue(newValue);
    start(async () => {
      const res = await fetch(`/api/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetId, target, value: newValue }),
      });
      if (!res.ok) {
        // revert
        setScore(score);
        setValue(value);
        if (res.status === 401) router.push("/login");
      }
    });
  }

  const wrap = vertical ? "flex flex-col items-center w-10 shrink-0" : "flex items-center gap-1";
  return (
    <div className={wrap}>
      <button
        onClick={() => cast(1)}
        disabled={pending}
        aria-label="upvote"
        className={`p-1 rounded hover:bg-reddit-hover ${value === 1 ? "text-reddit-orange" : "text-reddit-muted"}`}
      >
        ▲
      </button>
      <span className={`text-xs font-bold ${value === 1 ? "text-reddit-orange" : value === -1 ? "text-reddit-blue" : "text-reddit-text"}`}>
        {score}
      </span>
      <button
        onClick={() => cast(-1)}
        disabled={pending}
        aria-label="downvote"
        className={`p-1 rounded hover:bg-reddit-hover ${value === -1 ? "text-reddit-blue" : "text-reddit-muted"}`}
      >
        ▼
      </button>
    </div>
  );
}

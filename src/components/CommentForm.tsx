"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function CommentForm({ postId, isLoggedIn }: { postId: string; isLoggedIn: boolean }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isLoggedIn) {
    return (
      <div className="bg-white border border-reddit-border rounded p-4 text-center text-sm text-reddit-muted">
        <a href="/login" className="text-reddit-blue font-bold hover:underline">Log in</a> to leave a comment.
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setLoading(true);
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId, body }),
    });
    setLoading(false);
    if (res.ok) {
      setBody("");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Failed to comment");
    }
  }

  return (
    <form onSubmit={submit} className="bg-white border border-reddit-border rounded p-3 mb-4">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={4}
        maxLength={5000}
        placeholder="What are your thoughts?"
        className="w-full border border-reddit-border rounded px-3 py-2 text-sm focus:border-reddit-blue outline-none resize-y"
      />
      <div className="flex justify-end mt-2">
        <button
          type="submit"
          disabled={loading || !body.trim()}
          className="px-4 py-1 bg-reddit-blue text-white rounded-full text-sm font-bold disabled:opacity-50"
        >
          {loading ? "Posting..." : "Comment"}
        </button>
      </div>
    </form>
  );
}

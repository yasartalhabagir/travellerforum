"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ALL_COUNTRY_CODES, COUNTRY_NAME_BY_CODE } from "@/lib/countries";

type Community = { id: string; slug: string; name: string };

export function SubmitForm({ communities, defaultSlug }: { communities: Community[]; defaultSlug?: string }) {
  const router = useRouter();
  const [communitySlug, setCommunitySlug] = useState(defaultSlug || communities[0]?.slug || "");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ communitySlug, title, body, country: country || null, city: city || null, imageUrl: imageUrl || null }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Failed to post");
      return;
    }
    const data = await res.json();
    const target = data.country
      ? `/c/${data.communitySlug}/${String(data.country).toLowerCase()}/${data.postId}`
      : `/c/${data.communitySlug}/_/${data.postId}`;
    router.push(target);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="bg-white border border-reddit-border rounded p-4 space-y-3">
      <div>
        <label className="block text-xs font-bold uppercase text-reddit-muted mb-1">Community</label>
        <select
          value={communitySlug}
          onChange={(e) => setCommunitySlug(e.target.value)}
          className="w-full border border-reddit-border rounded px-2 py-2 text-sm"
          required
        >
          {communities.map((c) => (
            <option key={c.id} value={c.slug}>
              c/{c.slug} — {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-bold uppercase text-reddit-muted mb-1">Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={300}
          className="w-full border border-reddit-border rounded px-2 py-2 text-sm"
          placeholder="An interesting title"
          required
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase text-reddit-muted mb-1">Body</label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={8}
          maxLength={10000}
          className="w-full border border-reddit-border rounded px-2 py-2 text-sm font-mono"
          placeholder="Tell your story, ask your question, share your tips..."
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold uppercase text-reddit-muted mb-1">Country (optional)</label>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full border border-reddit-border rounded px-2 py-2 text-sm"
          >
            <option value="">— None —</option>
            {ALL_COUNTRY_CODES.map((code) => (
              <option key={code} value={code}>
                {COUNTRY_NAME_BY_CODE[code]} ({code})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-reddit-muted mb-1">City (optional)</label>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            maxLength={80}
            className="w-full border border-reddit-border rounded px-2 py-2 text-sm"
            placeholder="e.g. Lisbon"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold uppercase text-reddit-muted mb-1">Image URL (optional)</label>
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="w-full border border-reddit-border rounded px-2 py-2 text-sm"
          placeholder="https://..."
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-reddit-border pt-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-1 border border-reddit-border rounded-full text-sm font-bold hover:bg-reddit-hover"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-1 bg-reddit-blue text-white rounded-full text-sm font-bold disabled:opacity-50"
        >
          {loading ? "Posting..." : "Post"}
        </button>
      </div>
    </form>
  );
}

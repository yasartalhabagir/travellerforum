"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ALL_COUNTRY_CODES, COUNTRY_NAME_BY_CODE } from "@/lib/countries";

type Props = {
  username: string;
  bio: string;
  homeCountry: string;
  citiesCount: number;
};

export function SettingsForm({ username, bio: initBio, homeCountry: initHome, citiesCount: initCities }: Props) {
  const router = useRouter();
  const [bio, setBio] = useState(initBio);
  const [homeCountry, setHomeCountry] = useState(initHome);
  const [citiesCount, setCitiesCount] = useState(initCities);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bio, homeCountry: homeCountry || null, citiesCount: Number(citiesCount) || 0 }),
    });
    setLoading(false);
    if (res.ok) {
      setMessage("Saved!");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage(data.error || "Failed to save");
    }
  }

  return (
    <form onSubmit={onSubmit} className="bg-white border border-reddit-border rounded p-4 space-y-3">
      <div>
        <label className="block text-xs font-bold uppercase text-reddit-muted mb-1">Username</label>
        <input
          value={username}
          disabled
          className="w-full border border-reddit-border rounded px-2 py-2 text-sm bg-reddit-hover text-reddit-muted"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase text-reddit-muted mb-1">Bio</label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={4}
          maxLength={500}
          className="w-full border border-reddit-border rounded px-2 py-2 text-sm"
          placeholder="Tell other travelers about yourself..."
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold uppercase text-reddit-muted mb-1">Home country</label>
          <select
            value={homeCountry}
            onChange={(e) => setHomeCountry(e.target.value)}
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
          <label className="block text-xs font-bold uppercase text-reddit-muted mb-1">Cities visited</label>
          <input
            type="number"
            min={0}
            value={citiesCount}
            onChange={(e) => setCitiesCount(Number(e.target.value))}
            className="w-full border border-reddit-border rounded px-2 py-2 text-sm"
          />
        </div>
      </div>
      {message && <p className={`text-sm ${message === "Saved!" ? "text-green-600" : "text-red-600"}`}>{message}</p>}
      <div className="flex justify-end gap-2 border-t border-reddit-border pt-3">
        <a
          href={`/u/${username}`}
          className="px-4 py-1 border border-reddit-border rounded-full text-sm font-bold hover:bg-reddit-hover"
        >
          View profile
        </a>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-1 bg-reddit-blue text-white rounded-full text-sm font-bold disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save"}
        </button>
      </div>
      <p className="text-xs text-reddit-muted border-t border-reddit-border pt-2">
        Tip: visited countries are managed directly on your <a href={`/u/${username}`} className="text-reddit-blue font-semibold hover:underline">profile world map</a> — click any country to toggle it.
      </p>
    </form>
  );
}

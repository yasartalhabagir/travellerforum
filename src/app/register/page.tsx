"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Sign up failed");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="max-w-md mx-auto bg-white border border-reddit-border rounded p-6 mt-8">
      <h1 className="text-xl font-bold mb-4">Sign Up</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username (3-20 chars)"
          className="w-full border border-reddit-border rounded px-3 py-2 text-sm focus:border-reddit-blue outline-none"
          required
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full border border-reddit-border rounded px-3 py-2 text-sm focus:border-reddit-blue outline-none"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (min 6 chars)"
          className="w-full border border-reddit-border rounded px-3 py-2 text-sm focus:border-reddit-blue outline-none"
          required
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-reddit-orange text-white font-bold py-2 rounded-full disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>
      </form>
      <p className="text-xs text-reddit-muted mt-4">
        Already a traveler?{" "}
        <Link href="/login" className="text-reddit-blue font-semibold hover:underline">
          Log In
        </Link>
      </p>
    </div>
  );
}

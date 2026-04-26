"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Login failed");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="max-w-md mx-auto bg-white border border-reddit-border rounded p-6 mt-8">
      <h1 className="text-xl font-bold mb-1">Log In</h1>
      <p className="text-sm text-reddit-muted mb-4">
        By continuing, you agree to travellerforum&apos;s User Agreement (just kidding, this is a demo).
      </p>
      <form onSubmit={onSubmit} className="space-y-3">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username or email"
          className="w-full border border-reddit-border rounded px-3 py-2 text-sm focus:border-reddit-blue outline-none"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full border border-reddit-border rounded px-3 py-2 text-sm focus:border-reddit-blue outline-none"
          required
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-reddit-orange text-white font-bold py-2 rounded-full disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Log In"}
        </button>
      </form>
      <p className="text-xs text-reddit-muted mt-4">
        New to travellerforum?{" "}
        <Link href="/register" className="text-reddit-blue font-semibold hover:underline">
          Sign Up
        </Link>
      </p>
      <p className="text-xs text-reddit-muted mt-2 border-t border-reddit-border pt-2">
        <strong>Demo:</strong> seeded users have password <code>password123</code>. Try{" "}
        <code>wanderlust_ayse</code>, <code>mikevannguyen</code>, or any other seeded user.
      </p>
    </div>
  );
}

"use client";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.refresh();
        router.push("/");
      }}
      className="px-2 py-1 hover:bg-reddit-hover rounded text-sm"
    >
      Log out
    </button>
  );
}

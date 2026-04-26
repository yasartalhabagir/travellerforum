import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { SearchBar } from "./SearchBar";
import { LogoutButton } from "./LogoutButton";

export async function Navbar() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-reddit-border h-12 flex items-center px-4 gap-4">
      <Link href="/" className="flex items-center gap-1 font-bold text-base text-reddit-text shrink-0">
        <span className="text-reddit-orange text-xl">✈</span>
        <span>travellerforum</span>
      </Link>

      <div className="flex-1 max-w-xl">
        <SearchBar />
      </div>

      <nav className="flex items-center gap-2 text-sm shrink-0">
        {user ? (
          <>
            <Link href="/submit" className="px-3 py-1 border border-reddit-blue text-reddit-blue rounded-full font-semibold hover:bg-reddit-blue hover:text-white">
              + Create Post
            </Link>
            <Link href={`/u/${user.username}`} className="px-2 py-1 hover:bg-reddit-hover rounded font-semibold">
              u/{user.username}
            </Link>
            <LogoutButton />
          </>
        ) : (
          <>
            <Link href="/login" className="px-4 py-1 border border-reddit-blue text-reddit-blue rounded-full font-semibold hover:bg-reddit-hover">
              Log In
            </Link>
            <Link href="/register" className="px-4 py-1 bg-reddit-blue text-white rounded-full font-semibold hover:opacity-90">
              Sign Up
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

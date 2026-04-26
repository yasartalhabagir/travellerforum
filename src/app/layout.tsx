import "./globals.css";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "travellerforum — the front page of travel",
  description: "Reddit-style community for travelers, expats, Erasmus students, and digital nomads.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-reddit-bg min-h-screen">
        <Navbar />
        <main className="max-w-[1280px] mx-auto px-2 md:px-4 py-4">{children}</main>
      </body>
    </html>
  );
}

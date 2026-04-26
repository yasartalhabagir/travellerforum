import { getIronSession, SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export type SessionData = {
  userId?: string;
  username?: string;
};

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET || "change_me_to_a_32_char_long_secret_please_abc123",
  cookieName: "travellerforum_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  },
};

export async function getSession() {
  return getIronSession<SessionData>(cookies(), sessionOptions);
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session.userId) return null;
  return prisma.user.findUnique({
    where: { id: session.userId },
    include: { profile: true },
  });
}

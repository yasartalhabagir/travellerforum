import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { COUNTRY_NAME_BY_CODE } from "@/lib/countries";

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { bio, homeCountry, citiesCount } = await req.json();

  const cleanBio = typeof bio === "string" ? bio.slice(0, 500) : "";
  const cleanHome = homeCountry ? String(homeCountry).toUpperCase() : null;
  if (cleanHome && !COUNTRY_NAME_BY_CODE[cleanHome]) {
    return NextResponse.json({ error: "Unknown home country code" }, { status: 400 });
  }
  const cleanCities = Number.isFinite(Number(citiesCount)) ? Math.max(0, Math.min(2000, Math.floor(Number(citiesCount)))) : 0;

  await prisma.profile.upsert({
    where: { userId: user.id },
    update: { bio: cleanBio, homeCountry: cleanHome, citiesCount: cleanCities },
    create: { userId: user.id, bio: cleanBio, homeCountry: cleanHome, citiesCount: cleanCities },
  });

  return NextResponse.json({ ok: true });
}

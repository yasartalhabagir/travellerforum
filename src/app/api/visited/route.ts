import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { COUNTRY_NAME_BY_CODE } from "@/lib/countries";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { countryCode } = await req.json();
  const code = String(countryCode || "").toUpperCase();
  const name = COUNTRY_NAME_BY_CODE[code];
  if (!name) return NextResponse.json({ error: "Unknown country code" }, { status: 400 });

  const existing = await prisma.visitedCountry.findUnique({
    where: { userId_countryCode: { userId: user.id, countryCode: code } },
  });
  if (existing) {
    await prisma.visitedCountry.delete({ where: { id: existing.id } });
    return NextResponse.json({ ok: true, visited: false });
  } else {
    await prisma.visitedCountry.create({
      data: { userId: user.id, countryCode: code, countryName: name },
    });
    return NextResponse.json({ ok: true, visited: true });
  }
}

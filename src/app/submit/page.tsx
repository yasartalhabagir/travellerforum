import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { SubmitForm } from "./SubmitForm";

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: { c?: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const communities = await prisma.community.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-lg font-bold mb-3">Create a post</h1>
      <SubmitForm communities={communities} defaultSlug={searchParams.c} />
    </div>
  );
}

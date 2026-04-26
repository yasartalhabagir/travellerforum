import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { SettingsForm } from "./SettingsForm";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-lg font-bold mb-3">Profile settings</h1>
      <SettingsForm
        username={user.username}
        bio={user.profile?.bio ?? ""}
        homeCountry={user.profile?.homeCountry ?? ""}
        citiesCount={user.profile?.citiesCount ?? 0}
      />
    </div>
  );
}

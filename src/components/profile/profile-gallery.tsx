import type { Profile } from "@/lib/types";
import ProfileCard from "./profile-card";

type ProfileGalleryProps = {
  profiles: Profile[];
};

export default function ProfileGallery({ profiles }: ProfileGalleryProps) {
  if (profiles.length === 0) {
    return (
      <div className="text-center text-muted-foreground italic py-16">
        <p className="font-headline text-xl mb-2">No muses found.</p>
        <p>Adjust your filters or add a new profile.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
      {profiles.map((profile) => (
        <ProfileCard key={profile.id} profile={profile} />
      ))}
    </div>
  );
}

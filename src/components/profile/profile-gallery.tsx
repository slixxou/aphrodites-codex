import type { Profile } from "@/lib/types";
import ProfileCard from "./profile-card";

type ProfileGalleryProps = {
  profiles: Profile[];
  onTogglePotential: (id: string) => void;
};

export default function ProfileGallery({
  profiles,
  onTogglePotential,
}: ProfileGalleryProps) {
  if (profiles.length === 0) {
    return (
      <div className="text-center text-muted-foreground italic py-16">
        <p className="font-headline text-xl mb-2">No muses found.</p>
        <p>Click 'Add Profile' to begin your codex.</p>
      </div>
    );
  }

  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4">
      {profiles.map((profile) => (
        <ProfileCard
          key={profile.id}
          profile={profile}
          onTogglePotential={onTogglePotential}
        />
      ))}
    </div>
  );
}

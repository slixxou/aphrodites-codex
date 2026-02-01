import type { Profile } from "@/lib/types";
import ProfileCard from "./profile-card";
import { Skeleton } from "@/components/ui/skeleton";

type ProfileGalleryProps = {
  profiles: Profile[];
  isLoading: boolean;
  onTogglePotential: (id: string, currentPotential: boolean) => void;
  onEdit: (profile: Profile) => void;
  onDelete: (profile: Profile) => void;
};

export default function ProfileGallery({
  profiles,
  isLoading,
  onTogglePotential,
  onEdit,
  onDelete,
}: ProfileGalleryProps) {
  if (isLoading) {
    return (
      <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="break-inside-avoid">
             <Skeleton className="w-full h-80" />
             <Skeleton className="w-2/3 h-6 mt-2" />
             <Skeleton className="w-full h-4 mt-2" />
          </div>
        ))}
      </div>
    );
  }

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
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

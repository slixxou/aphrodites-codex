"use client";

import Image from "next/image";
import { Star } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Profile } from "@/lib/types";
import { formatAttribute } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useSound } from "@/hooks/use-sound";
import { getCountryByCode } from "@/lib/countries";

type ProfileCardProps = {
  profile: Profile;
  onTogglePotential: (id: string, currentPotential: boolean) => void;
  onEdit: (profile: Profile) => void;
  onDelete: (profile: Profile) => void;
};

export default function ProfileCard({
  profile,
  onTogglePotential,
  onEdit,
  onDelete,
}: ProfileCardProps) {
  const playClickSound = useSound();
  const country = profile.countryCode ? getCountryByCode(profile.countryCode) : null;

  return (
    <Card
      className={cn(
        "overflow-hidden transition-all duration-300 ease-in-out break-inside-avoid",
        profile.potential
          ? "ring-2 ring-yellow-400 shadow-lg shadow-yellow-400/20"
          : "hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1"
      )}
    >
      <CardHeader className="p-0 relative">
        <Image
          src={profile.imageUrl}
          alt={profile.name}
          width={400}
          height={600}
          className="object-cover w-full h-auto"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
          data-ai-hint={profile.imageHint || "woman portrait"}
        />
        <div className="absolute top-2 right-2 flex gap-2">
          <button
              className="group h-10 w-10 flex items-center justify-center bg-black/30 hover:bg-black/50 rounded-full transition-colors"
              onClick={() => {
                  playClickSound();
                  onTogglePotential(profile.id, profile.potential);
              }}
              >
              <Star
                  className={cn(
                  "h-5 w-5 transition-colors",
                  profile.potential
                      ? "text-yellow-400 fill-yellow-400"
                      : "text-white/80 group-hover:text-white"
                  )}
              />
          </button>

          <button className="edit-button" onClick={() => onEdit(profile)}>
            <svg className="edit-svgIcon" viewBox="0 0 512 512">
                <path d="M410.3 231l11.3-11.3-33.9-33.9-62.1-62.1L291.7 89.8l-11.3 11.3-22.6 22.6L58.6 322.9c-10.4 10.4-18 23.3-22.2 37.4L1 480.7c-2.5 8.4-.2 17.5 6.1 23.7s15.3 8.5 23.7 6.1l120.3-35.4c14.1-4.2 27-11.8 37.4-22.2L387.7 253.7 410.3 231zM160 399.4l-9.1 22.7c-4 3.1-8.5 5.4-13.3 6.9L59.4 452l23-78.1c1.4-4.9 3.8-9.4 6.9-13.3l22.7-9.1v32c0 8.8 7.2 16 16 16h32zM362.7 18.7L348.3 33.2 325.7 55.8 314.3 67.1l33.9 33.9 62.1 62.1 33.9 33.9 11.3-11.3 22.6-22.6 14.5-14.5c25-25 25-65.5 0-90.5L453.3 18.7c-25-25-65.5-25-90.5 0zm-47.4 168l-144 144c-6.2 6.2-16.4 6.2-22.6 0s-6.2-16.4 0-22.6l144-144c6.2-6.2 16.4-6.2 22.6 0s6.2 16.4 0 22.6z"></path>
            </svg>
          </button>
           <button className="delete-button" onClick={() => onDelete(profile)}>
            <svg viewBox="0 0 448 512" className="svgIcon"><path d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.3 0 46.3-19.7 47.9-45L416 128z"></path></svg>
           </button>
        </div>
      </CardHeader>
      <CardContent className="p-4 pb-2">
        <CardTitle className="font-headline text-2xl">{profile.name}</CardTitle>
        {country && (
          <p className="text-sm text-muted-foreground pt-1 flex items-center gap-2">
            <span>{country.flag}</span>
            <span>{country.name}</span>
          </p>
        )}
      </CardContent>
      {profile.attributes.length > 0 && (
        <CardFooter className="p-4 pt-2 flex flex-wrap gap-2">
          {profile.attributes.map((attr) => (
            <Badge key={attr} variant="secondary" className="font-normal">
              {formatAttribute(attr)}
            </Badge>
          ))}
        </CardFooter>
      )}
    </Card>
  );
}

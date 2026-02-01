"use client";

import Image from "next/image";
import { Star } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/lib/types";
import { formatAttribute } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useSound } from "@/hooks/use-sound";

type ProfileCardProps = {
  profile: Profile;
  onTogglePotential: (id: string) => void;
};

export default function ProfileCard({
  profile,
  onTogglePotential,
}: ProfileCardProps) {
  const playClickSound = useSound();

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
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 bg-black/30 hover:bg-black/50 text-white rounded-full h-9 w-9"
          onClick={() => {
            playClickSound();
            onTogglePotential(profile.id);
          }}
        >
          <Star
            className={cn(
              "h-5 w-5 transition-colors",
              profile.potential
                ? "text-yellow-400 fill-yellow-400"
                : "text-white/80"
            )}
          />
        </Button>
      </CardHeader>
      <CardContent className="p-4">
        <CardTitle className="font-headline text-2xl">{profile.name}</CardTitle>
        {profile.bio && (
          <p className="pt-2 text-foreground/90">{profile.bio}</p>
        )}
      </CardContent>
      {profile.attributes.length > 0 && (
        <CardFooter className="p-4 pt-0 flex flex-wrap gap-2">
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

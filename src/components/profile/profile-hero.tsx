
'use client';

import * as React from "react";
import Image from "next/image";
import { Play, Info, Plus, Check } from "lucide-react";
import type { Profile } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatAttribute } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useSound } from "@/hooks/use-sound";

type ProfileHeroProps = {
  profiles: Profile[];
  onTogglePotential: (id: string, currentPotential: boolean) => void;
  onMoreInfo: (profile: Profile) => void;
};

export default function ProfileHero({
  profiles,
  onTogglePotential,
  onMoreInfo,
}: ProfileHeroProps) {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const playClickSound = useSound();

  React.useEffect(() => {
    if (profiles.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % profiles.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [profiles.length]);

  if (profiles.length === 0) return null;

  const profile = profiles[currentIndex];

  return (
    <div className="relative w-full h-[70vh] md:h-[85vh] lg:h-[95vh] overflow-hidden">
      {/* Background Image with Netflix Gradient */}
      <div className="absolute inset-0 z-0 animate-in fade-in duration-1000">
        <Image
          src={profile.imageUrl}
          alt={profile.name}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-black/30" />
      </div>

      {/* Content */}
      <div className="absolute bottom-[10%] left-4 md:left-12 z-10 max-w-2xl space-y-4 md:space-y-6 animate-in slide-in-from-left-8 duration-700">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-primary font-bold tracking-widest text-xs uppercase bg-black/40 px-2 py-1 border border-primary/30 rounded">
              Muse Originelle
            </span>
          </div>
          <h1 className="text-4xl md:text-7xl font-bold font-headline tracking-tight text-white drop-shadow-2xl">
            {profile.name}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {profile.attributes.slice(0, 3).map((attr) => (
            <Badge key={attr} variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-none backdrop-blur-md">
              {formatAttribute(attr)}
            </Badge>
          ))}
        </div>

        <p className="text-sm md:text-lg text-white/80 line-clamp-3 font-body max-w-lg leading-relaxed drop-shadow-md">
          {profile.bio || "Découvrez l'élégance et le mystère de cette muse unique dans votre collection privée Aphrodite."}
        </p>

        <div className="flex items-center gap-3 pt-4">
          <Button 
            className="animated-button" 
            size="lg"
            onClick={() => {
              playClickSound();
              onMoreInfo(profile);
            }}
          >
            <Play className="h-5 w-5 fill-current" />
            Lecture
          </Button>

          <Button 
            variant="ghost" 
            className="animated-button secondary" 
            size="lg"
            onClick={() => {
              playClickSound();
              onTogglePotential(profile.id, profile.potential);
            }}
          >
            {profile.potential ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
            Ma Liste
          </Button>

          <Button 
            variant="ghost" 
            className="animated-button secondary hidden sm:flex" 
            size="lg"
            onClick={() => onMoreInfo(profile)}
          >
            <Info className="h-5 w-5" />
            Plus d'infos
          </Button>
        </div>
      </div>

      {/* Hero Indicators */}
      {profiles.length > 1 && (
        <div className="absolute bottom-[10%] right-4 md:right-12 z-10 flex gap-2">
          {profiles.map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-1 transition-all duration-300 rounded-full cursor-pointer",
                i === currentIndex ? "w-8 bg-primary" : "w-4 bg-white/20"
              )}
              onClick={() => setCurrentIndex(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

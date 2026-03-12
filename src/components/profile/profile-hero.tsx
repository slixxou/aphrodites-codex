'use client';

import * as React from "react";
import Image from "next/image";
import { Eye, Plus, Check } from "lucide-react";
import type { Profile } from "@/lib/types";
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

  // Reset index if profiles list changes to avoid out-of-bounds errors
  React.useEffect(() => {
    setCurrentIndex(0);
  }, [profiles.length]);

  React.useEffect(() => {
    if (profiles.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % profiles.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [profiles.length]);

  if (profiles.length === 0) return null;

  const profile = profiles[currentIndex];

  if (!profile) {
    if (currentIndex !== 0) setCurrentIndex(0);
    return null;
  }

  const heroImage = profile.bannerImageUrl || profile.imageUrl;

  return (
    <section className="relative w-full h-[85vh] overflow-hidden bg-black">
      {/* Background Image Layer - Full Bleed */}
      <div key={profile.id} className="absolute inset-0 z-0 animate-fade-in">
        <Image
          src={heroImage}
          alt={profile.name}
          fill
          className="object-cover"
          priority
        />
        
        {/* Cinematic Overlays - Vertical for bottom transition and Horizontal for text protection */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-transparent" />
      </div>

      {/* Content Column - Higher Fixed Positioning (Matching Netflix One Piece UI) */}
      <div className="relative z-10 h-full flex flex-col justify-start pt-[10vh] md:pt-[12vh] px-4 md:px-16 max-w-7xl mx-auto w-full">
        <div className="space-y-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          {/* Top Badge (Netflix Logo replacement) */}
          <div className="flex items-center gap-3">
             <span className="bg-primary text-white text-[10px] font-black px-2 py-1 rounded-sm uppercase tracking-widest shadow-xl">
               Exclusivité Codex
             </span>
          </div>

          {/* Large Cinematic Title (Logo style) */}
          <h1 className="text-6xl md:text-9xl font-black text-white leading-[0.85] tracking-tighter drop-shadow-2xl uppercase italic max-w-4xl">
            {profile.name}
          </h1>

          {/* Trending Badge (Matching Top 10 series label) */}
          <div className="flex items-center gap-2">
            <div className="bg-primary/90 text-white font-bold text-[10px] p-1 rounded-sm shadow-sm">TOP 10</div>
            <span className="text-white text-sm font-bold tracking-wide drop-shadow-md">
              N° 1 des muses aujourd&apos;hui
            </span>
          </div>

          {/* Tags / Attributes Pills */}
          <div className="flex flex-wrap gap-2 pt-1">
            {profile.attributes && profile.attributes.slice(0, 4).map((attr) => (
              <Badge 
                key={attr} 
                variant="outline" 
                className="bg-black/30 text-white/90 border-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-widest backdrop-blur-sm"
              >
                {formatAttribute(attr)}
              </Badge>
            ))}
          </div>

          {/* Bio / Description - FIXED with line-clamp for stability */}
          <p className="text-base md:text-lg text-white/95 line-clamp-3 font-medium max-w-[600px] leading-relaxed drop-shadow-lg">
            {profile.bio || "Explorez les détails fascinants de cette muse immortalisée dans votre collection privée."}
          </p>

          {/* Action Buttons - Matching Netflix (Play button is white, Info is grey) */}
          <div className="flex items-center gap-4 pt-4">
            <button 
              className="bg-white text-black hover:bg-white/90 font-bold px-8 py-3 rounded flex items-center gap-3 transition-transform hover:scale-105 shadow-2xl"
              onClick={() => {
                playClickSound();
                onMoreInfo(profile);
              }}
            >
              <Eye className="h-6 w-6 fill-black" />
              Consulter
            </button>

            <button 
              className="bg-white/30 text-white hover:bg-white/40 backdrop-blur-md font-bold px-8 py-3 rounded flex items-center gap-3 transition-transform hover:scale-105 shadow-2xl"
              onClick={() => {
                playClickSound();
                onTogglePotential(profile.id, profile.potential);
              }}
            >
              {profile.potential ? <Check className="h-6 w-6 text-primary" /> : <Plus className="h-6 w-6" />}
              Ma Liste
            </button>
          </div>
        </div>
      </div>

      {/* Slider Indicators */}
      {profiles.length > 1 && (
        <div className="absolute bottom-16 right-12 z-20 flex gap-3">
          {profiles.map((_, i) => (
            <button
              key={i}
              className={cn(
                "h-1 transition-all duration-700 rounded-full shadow-lg",
                i === currentIndex ? "w-12 bg-primary" : "w-4 bg-white/30 hover:bg-white/50"
              )}
              onClick={() => setCurrentIndex(i)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

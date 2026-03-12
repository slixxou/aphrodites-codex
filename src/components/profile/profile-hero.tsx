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
    <section className="relative w-full h-[80vh] md:h-[85vh] overflow-hidden bg-black">
      {/* Background Image Layer - Full Bleed */}
      <div key={profile.id} className="absolute inset-0 z-0 animate-fade-in">
        <Image
          src={heroImage}
          alt={profile.name}
          fill
          className="object-cover"
          priority
        />
        
        {/* Cinematic Overlays - Gradients for text protection and bottom transition */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-100" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent" />
      </div>

      {/* Main Content Div - Framed and Structured */}
      <div className="relative z-10 h-full flex flex-col justify-start pt-16 md:pt-24 px-6 md:px-16 max-w-7xl mx-auto w-full">
        <div className="space-y-5 animate-fade-in max-w-2xl" style={{ animationDelay: '0.1s' }}>
          {/* Top Badge */}
          <div className="flex items-center gap-3">
             <span className="bg-primary text-white text-[10px] font-black px-2 py-0.5 rounded-sm uppercase tracking-widest shadow-xl">
               Exclusivité Codex
             </span>
          </div>

          {/* Title - Optimized size and limited to one line */}
          <h1 className="text-5xl md:text-7xl font-black text-white leading-[0.9] tracking-tighter drop-shadow-2xl uppercase italic truncate w-full">
            {profile.name}
          </h1>

          {/* Trending Row */}
          <div className="flex items-center gap-3">
            <div className="bg-primary/95 text-white font-bold text-[10px] px-1.5 py-0.5 rounded-sm shadow-sm">TOP 10</div>
            <span className="text-white text-sm font-bold tracking-tight drop-shadow-md">
              N° 1 des muses aujourd&apos;hui
            </span>
          </div>

          {/* Attribute Pills */}
          <div className="flex flex-wrap gap-2 pt-1">
            {profile.attributes && profile.attributes.slice(0, 4).map((attr) => (
              <Badge 
                key={attr} 
                variant="outline" 
                className="bg-black/40 text-white/90 border-white/20 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest backdrop-blur-sm"
              >
                {formatAttribute(attr)}
              </Badge>
            ))}
          </div>

          {/* Description - Fixed height with line-clamp */}
          <p className="text-sm md:text-base text-white/90 line-clamp-3 font-medium max-w-[550px] leading-relaxed drop-shadow-lg">
            {profile.bio || "Découvrez les secrets de cette muse immortalisée dans votre collection privée, un trésor d'élégance et de mystère."}
          </p>

          {/* Action Buttons */}
          <div className="flex items-center gap-4 pt-3">
            <button 
              className="bg-white text-black hover:bg-white/90 font-bold px-8 py-2.5 rounded flex items-center gap-3 transition-transform hover:scale-105 shadow-2xl"
              onClick={() => {
                playClickSound();
                onMoreInfo(profile);
              }}
            >
              <Eye className="h-5 w-5 fill-black" />
              Consulter
            </button>

            <button 
              className="bg-white/20 text-white hover:bg-white/30 backdrop-blur-md font-bold px-8 py-2.5 rounded flex items-center gap-3 transition-transform hover:scale-105 shadow-2xl"
              onClick={() => {
                playClickSound();
                onTogglePotential(profile.id, profile.potential);
              }}
            >
              {profile.potential ? <Check className="h-5 w-5 text-primary" /> : <Plus className="h-5 w-5" />}
              Ma Liste
            </button>
          </div>
        </div>
      </div>

      {/* Slide Indicators */}
      {profiles.length > 1 && (
        <div className="absolute bottom-12 right-12 z-20 flex gap-2">
          {profiles.map((_, i) => (
            <button
              key={i}
              className={cn(
                "h-1 transition-all duration-700 rounded-full",
                i === currentIndex ? "w-10 bg-primary" : "w-3 bg-white/30 hover:bg-white/50"
              )}
              onClick={() => setCurrentIndex(i)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

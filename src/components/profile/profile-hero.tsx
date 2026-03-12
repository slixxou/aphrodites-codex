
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
      {/* Background Image Layer - Fixed strictly to parent bounds */}
      <div key={profile.id} className="absolute inset-0 z-0 animate-fade-in">
        <Image
          src={heroImage}
          alt={profile.name}
          fill
          className="object-cover transition-opacity duration-1000"
          priority
        />
        
        {/* Cinematic Overlays - Netflix Style */}
        {/* Bottom Fade: Blends image into the site background */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-90" />
        
        {/* Left Shadow: Ensures text readability regardless of image brightness */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-transparent" />
      </div>

      {/* Content Column - FIXED POSITIONING */}
      <div className="relative z-10 h-full flex flex-col justify-start pt-[20vh] md:pt-[25vh] px-4 md:px-16 max-w-5xl mx-auto w-full">
        <div className="space-y-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-3">
            <span className="bg-primary text-white text-[10px] font-black px-2 py-1 rounded uppercase tracking-widest shadow-lg">
              Exclusivité Codex
            </span>
            <span className="text-white/80 text-sm font-bold tracking-wide drop-shadow-md">
              En Vedette
            </span>
          </div>

          <h1 className="text-5xl md:text-8xl font-black text-white leading-tight tracking-tighter drop-shadow-2xl uppercase italic">
            {profile.name}
          </h1>

          <div className="flex flex-wrap gap-2 pt-2">
            {profile.attributes && profile.attributes.slice(0, 4).map((attr) => (
              <Badge 
                key={attr} 
                variant="outline" 
                className="bg-black/40 text-white border-white/20 px-4 py-1.5 text-xs font-bold uppercase tracking-widest backdrop-blur-sm"
              >
                {formatAttribute(attr)}
              </Badge>
            ))}
          </div>

          <p className="text-base md:text-xl text-white/90 line-clamp-3 font-medium max-w-[550px] min-h-[4.5rem] md:min-h-[6rem] leading-relaxed drop-shadow-lg">
            {profile.bio || "Explorez les détails fascinants de cette muse immortalisée dans votre collection privée."}
          </p>

          <div className="flex items-center gap-4 pt-4 md:pt-8">
            <button 
              className="animated-button flex items-center gap-3 px-8 py-4 text-base shadow-2xl"
              onClick={() => {
                playClickSound();
                onMoreInfo(profile);
              }}
            >
              <Eye className="h-6 w-6" />
              Consulter
            </button>

            <button 
              className="animated-button secondary flex items-center gap-3 px-8 py-4 text-base shadow-2xl backdrop-blur-md"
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

      {/* Custom Slider Navigation */}
      {profiles.length > 1 && (
        <div className="absolute bottom-12 right-12 z-20 flex gap-3">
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

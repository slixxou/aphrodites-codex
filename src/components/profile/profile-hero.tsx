
'use client';

import * as React from "react";
import Image from "next/image";
import { Eye, Plus, Check } from "lucide-react";
import type { Profile } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { formatAttribute } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useSound } from "@/hooks/use-sound";
import { getCountryByCode } from "@/lib/countries";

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
  if (!profile) return null;

  const heroImage = profile.bannerImageUrl || profile.imageUrl;
  const country = profile.countryCode ? getCountryByCode(profile.countryCode) : null;
  const secondaryCountry = profile.secondaryCountryCode ? getCountryByCode(profile.secondaryCountryCode) : null;

  return (
    <section className="relative w-full h-[85vh] overflow-hidden bg-black">
      <div key={profile.id} className="absolute inset-0 z-0 animate-fade-in">
        <Image
          src={heroImage}
          alt={profile.name}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-100" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
      </div>

      <div className="relative z-10 h-full flex flex-col justify-start pt-[12vh] px-6 md:px-16 max-w-7xl mx-auto w-full">
        <div className="space-y-4 animate-fade-in max-w-2xl">
          <div className="flex items-center gap-3">
             <span className="bg-primary text-white text-[10px] font-black px-2 py-0.5 rounded-sm uppercase tracking-widest shadow-xl">
               Exclusivité Codex
             </span>
             <div className="flex gap-3">
                {country && <img src={`https://flagcdn.com/w40/${country.code.toLowerCase()}.png`} alt={country.name} className="h-5 w-auto rounded-sm shadow-lg" />}
                {secondaryCountry && <img src={`https://flagcdn.com/w40/${secondaryCountry.code.toLowerCase()}.png`} alt={secondaryCountry.name} className="h-5 w-auto rounded-sm shadow-lg" />}
             </div>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-white leading-[0.9] tracking-tighter drop-shadow-2xl uppercase italic truncate max-w-full">
            {profile.name}
          </h1>

          <div className="flex items-center gap-3">
            <div className="bg-primary/95 text-white font-bold text-[10px] px-1.5 py-0.5 rounded-sm shadow-sm">TOP 10</div>
            <div className="flex items-center gap-2 text-white text-xs font-bold tracking-tight drop-shadow-md">
              {country && (
                <div className="flex items-center gap-1.5">
                  <img src={`https://flagcdn.com/w20/${country.code.toLowerCase()}.png`} alt="" className="h-3 w-auto" />
                  <span>{country.name}</span>
                </div>
              )}
              {secondaryCountry && (
                <>
                  <span className="text-white/40"> / </span>
                  <div className="flex items-center gap-1.5">
                    <img src={`https://flagcdn.com/w20/${secondaryCountry.code.toLowerCase()}.png`} alt="" className="h-3 w-auto" />
                    <span>{secondaryCountry.name}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {profile.attributes && profile.attributes.slice(0, 4).map((attr) => (
              <Badge 
                key={attr} 
                variant="outline" 
                className="bg-black/40 text-white/90 border-white/20 px-3 py-0.5 text-[9px] font-bold uppercase tracking-widest backdrop-blur-sm"
              >
                {formatAttribute(attr)}
              </Badge>
            ))}
          </div>

          <p className="text-sm md:text-base text-white/90 line-clamp-3 font-medium max-w-[550px] leading-relaxed drop-shadow-lg italic">
            {profile.bio || "Découvrez les secrets de cette muse immortalisée dans votre collection privée."}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-3">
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

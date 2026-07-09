
"use client";

import * as React from "react";
import Image from "next/image";
import type { Profile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ArrowRight, Sparkles } from "lucide-react";

export default function MagazineHero({ profiles }: { profiles: Profile[] }) {
  const [activeIdx, setActiveIdx] = React.useState(0);

  React.useEffect(() => {
    if (profiles.length < 2) return;
    const interval = setInterval(() => {
      setActiveIdx(prev => (prev + 1) % profiles.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [profiles.length]);

  if (profiles.length === 0) return null;

  return (
    <div className="relative w-full h-[70vh] overflow-hidden group">
      {profiles.map((p, idx) => (
        <div 
          key={p.id}
          className={cn(
            "absolute inset-0 transition-all duration-1000 ease-in-out",
            idx === activeIdx ? "opacity-100 scale-100" : "opacity-0 scale-110 pointer-events-none"
          )}
        >
          <Image 
            src={p.bannerImageUrl || p.imageUrl} 
            alt={p.name} 
            fill 
            className="object-cover" 
            priority={idx === 0}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
          
          <div className="absolute bottom-20 left-12 md:left-24 max-w-2xl space-y-6">
             <div className="flex items-center gap-3 animate-fade-in">
                <span className="px-3 py-1 bg-primary text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-sm">VOGUE X APHRODITE</span>
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Automne/Hiver 2024</span>
             </div>
             <h2 className="text-6xl md:text-8xl font-black italic uppercase tracking-tighter text-white leading-[0.8] animate-fade-in drop-shadow-2xl">
               {p.name}
             </h2>
             <p className="text-sm md:text-lg text-white/60 font-medium italic line-clamp-2 max-w-lg leading-relaxed animate-fade-in">
               "{p.bio?.split('.')[0]}..."
             </p>
             <button className="flex items-center gap-4 bg-white text-black px-8 py-4 rounded-full font-black uppercase tracking-widest text-xs hover:scale-105 transition-all shadow-2xl">
               Lire le Dossier <ArrowRight className="h-4 w-4" />
             </button>
          </div>
        </div>
      ))}

      {/* Pagination Dot Indicator */}
      <div className="absolute bottom-12 right-12 flex gap-3 z-30">
        {profiles.map((_, idx) => (
          <button 
            key={idx}
            onClick={() => setActiveIdx(idx)}
            className={cn(
              "h-1.5 transition-all rounded-full",
              idx === activeIdx ? "w-12 bg-primary shadow-[0_0_10px_rgba(229,9,20,0.5)]" : "w-4 bg-white/20 hover:bg-white/40"
            )}
          />
        ))}
      </div>

      {/* Overlay Texture */}
      <div className="absolute inset-0 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
    </div>
  );
}

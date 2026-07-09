
"use client";

import * as React from "react";
import Image from "next/image";
import type { Profile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ArrowRight, Sparkles, ShoppingBag } from "lucide-react";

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
    <div className="relative w-full h-[80vh] overflow-hidden group bg-black">
      {profiles.map((p, idx) => (
        <div 
          key={p.id}
          className={cn(
            "absolute inset-0 transition-all duration-1000 ease-in-out",
            idx === activeIdx ? "opacity-100 scale-100" : "opacity-0 scale-110 pointer-events-none"
          )}
        >
          {/* Main Media */}
          <Image 
            src={p.bannerImageUrl || p.imageUrl} 
            alt={p.name} 
            fill 
            className="object-cover" 
            priority={idx === 0}
            unoptimized={p.imageUrl.endsWith('.gif')}
          />
          
          {/* Overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
          
          {/* Exclusive Ribbon (Top Right) */}
          <div className="absolute top-10 right-[-50px] rotate-45 z-50">
             <div className="bg-primary text-white text-[12px] font-black uppercase tracking-[0.4em] px-20 py-2 shadow-2xl border-y border-white/20">
               Exclusive
             </div>
          </div>

          {/* Content Box */}
          <div className="absolute bottom-24 left-12 md:left-24 max-w-2xl space-y-8">
             <div className="space-y-2 animate-fade-in">
                <div className="flex items-center gap-3">
                   <span className="h-px w-8 bg-primary"></span>
                   <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">Nouvelle Collection</span>
                </div>
                <h2 className="text-7xl md:text-9xl font-black italic uppercase tracking-tighter text-white leading-[0.8] drop-shadow-2xl">
                  {p.name}
                </h2>
             </div>
             
             <div className="flex items-center gap-6 animate-fade-in">
                <button className="flex items-center gap-4 bg-white text-black px-10 py-5 rounded-none font-black uppercase tracking-[0.2em] text-[10px] hover:bg-primary hover:text-white transition-all shadow-2xl group">
                  Explorer le Look <ShoppingBag className="h-4 w-4 group-hover:scale-110 transition-transform" />
                </button>
                <div className="h-12 w-px bg-white/20"></div>
                <span className="text-[9px] font-bold text-white/40 uppercase tracking-widest italic">Édition Limitée • 2024</span>
             </div>
          </div>
        </div>
      ))}

      {/* Pagination Dot Indicator */}
      <div className="absolute bottom-12 right-12 flex gap-4 z-30">
        {profiles.map((_, idx) => (
          <button 
            key={idx}
            onClick={() => setActiveIdx(idx)}
            className={cn(
              "h-1 transition-all rounded-full",
              idx === activeIdx ? "w-16 bg-primary shadow-[0_0_15px_rgba(229,9,20,0.6)]" : "w-6 bg-white/10 hover:bg-white/30"
            )}
          />
        ))}
      </div>

      {/* Luxury Texture */}
      <div className="absolute inset-0 pointer-events-none border-[30px] border-black/10 z-10" />
      <div className="absolute inset-0 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.04] mix-blend-overlay" />
    </div>
  );
}

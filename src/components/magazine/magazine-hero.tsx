
"use client";

import * as React from "react";
import Image from "next/image";
import type { EditorialPost } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ShoppingBag } from "lucide-react";

export default function MagazineHero({ posts }: { posts: EditorialPost[] }) {
  const [activeIdx, setActiveIdx] = React.useState(0);

  React.useEffect(() => {
    if (posts.length < 2) return;
    const interval = setInterval(() => {
      setActiveIdx(prev => (prev + 1) % posts.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [posts.length]);

  if (!posts || posts.length === 0) {
    return (
      <div className="relative w-full h-[60vh] bg-[#050505] flex items-center justify-center overflow-hidden">
        <div className="text-center space-y-6 opacity-20">
          <ShoppingBag className="h-20 w-20 mx-auto text-white" />
          <p className="text-[12px] font-black uppercase tracking-[0.5em] text-white">En attente de contenu exclusif</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[85vh] overflow-hidden group bg-black">
      {posts.map((post, idx) => (
        <div 
          key={post.id}
          className={cn(
            "absolute inset-0 transition-all duration-1000 ease-in-out",
            idx === activeIdx ? "opacity-100 scale-100" : "opacity-0 scale-110 pointer-events-none"
          )}
        >
          {/* Main Media */}
          <Image 
            src={post.imageUrl} 
            alt={post.caption} 
            fill 
            className="object-cover" 
            priority={idx === 0}
            unoptimized={post.imageUrl.toLowerCase().endsWith('.gif')}
          />
          
          {/* Overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-black/80" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
          
          {/* Exclusive Ribbons (Corner Effects) */}
          <div className="absolute top-12 left-[-45px] -rotate-45 z-50">
             <div className="bg-primary text-white text-[10px] font-black uppercase tracking-[0.4em] px-20 py-2 shadow-2xl border-y border-white/10">
               EXCLUSIVE
             </div>
          </div>
          
          <div className="absolute bottom-12 right-[-45px] rotate-45 z-50">
             <div className="bg-white text-black text-[10px] font-black uppercase tracking-[0.4em] px-20 py-2 shadow-2xl border-y border-black/10">
               COLLECTION
             </div>
          </div>

          {/* Content Box */}
          <div className="absolute bottom-32 left-12 md:left-24 max-w-2xl space-y-8">
             <div className="space-y-4 animate-fade-in">
                <div className="flex items-center gap-3">
                   <span className="h-px w-12 bg-primary"></span>
                   <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">Pièce de Maître</span>
                </div>
                <h2 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter text-white leading-tight drop-shadow-2xl">
                  {post.caption}
                </h2>
             </div>
             
             <div className="flex items-center gap-6 animate-fade-in">
                <button className="flex items-center gap-4 bg-white text-black px-10 py-5 rounded-none font-black uppercase tracking-[0.2em] text-[10px] hover:bg-primary hover:text-white transition-all shadow-2xl group">
                  Détails du Produit <ShoppingBag className="h-4 w-4 group-hover:scale-110 transition-transform" />
                </button>
                <div className="h-12 w-px bg-white/20"></div>
                <div className="flex flex-col">
                   <span className="text-[9px] font-bold text-white/40 uppercase tracking-widest italic">Catalogue 2024</span>
                   <span className="text-[10px] font-black text-white/80 uppercase tracking-widest">Édition Limitée</span>
                </div>
             </div>
          </div>
        </div>
      ))}

      {/* Pagination Dot Indicator */}
      <div className="absolute bottom-12 right-12 flex gap-4 z-[60]">
        {posts.map((_, idx) => (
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
      <div className="absolute inset-0 pointer-events-none border-[40px] border-black/20 z-10" />
      <div className="absolute inset-0 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.04] mix-blend-overlay" />
    </div>
  );
}

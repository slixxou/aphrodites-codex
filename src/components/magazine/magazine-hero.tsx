
"use client";

import * as React from "react";
import Image from "next/image";
import type { EditorialPost, Profile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Play, Pause, ChevronLeft, ChevronRight, Info, Diamond, Edit2, Trash2 } from "lucide-react";

export default function MagazineHero({ 
  posts, 
  profiles,
  onEdit,
  onDelete
}: { 
  posts: EditorialPost[], 
  profiles: Profile[],
  onEdit: (post: EditorialPost) => void,
  onDelete: (postId: string) => void
}) {
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [showInfo, setShowInfo] = React.useState(false);

  React.useEffect(() => {
    if (posts.length < 2 || isPaused) return;
    const interval = setInterval(() => {
      setActiveIdx(prev => (prev + 1) % posts.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [posts.length, isPaused]);

  // Reset showInfo when switching posts
  React.useEffect(() => {
    setShowInfo(false);
  }, [activeIdx]);

  const handleNext = () => setActiveIdx(prev => (prev + 1) % posts.length);
  const handlePrev = () => setActiveIdx(prev => (prev - 1 + posts.length) % posts.length);

  if (!posts || posts.length === 0) {
    return (
      <div className="relative w-full h-[60vh] bg-[#050505] flex items-center justify-center overflow-hidden">
        <div className="text-center space-y-6 opacity-20">
          <div className="h-20 w-20 mx-auto border-4 border-dashed border-white rounded-full flex items-center justify-center">
             <Info className="h-10 w-10 text-white" />
          </div>
          <p className="text-[12px] font-black uppercase tracking-[0.5em] text-white">Initialisation du Catalogue Exclusive</p>
        </div>
      </div>
    );
  }

  const activePost = posts[activeIdx];
  const linkedProfile = profiles.find(p => p.id === activePost.profileId);
  const displayName = linkedProfile ? linkedProfile.name : (activePost.customName || "Curation Exclusive");

  const isVideo = activePost.imageUrl.toLowerCase().endsWith('.mp4') || activePost.imageUrl.toLowerCase().endsWith('.webm');

  return (
    <div className="relative w-full h-[85vh] overflow-hidden group bg-black">
      {posts.map((post, idx) => {
        const slideIsVideo = post.imageUrl.toLowerCase().endsWith('.mp4') || post.imageUrl.toLowerCase().endsWith('.webm');
        return (
          <div 
            key={post.id}
            className={cn(
              "absolute inset-0 transition-all duration-1000 ease-in-out",
              idx === activeIdx ? "opacity-100 scale-100" : "opacity-0 scale-110 pointer-events-none"
            )}
          >
            {/* Background Blur layer */}
            <div className="absolute inset-0 z-0">
              {slideIsVideo ? (
                <video src={post.imageUrl} className="object-cover w-full h-full blur-3xl opacity-40 scale-110" autoPlay loop muted playsInline />
              ) : (
                <Image 
                  src={post.imageUrl} 
                  alt="" 
                  fill 
                  className="object-cover blur-3xl opacity-40 scale-110" 
                  unoptimized={post.imageUrl.toLowerCase().includes('.gif') || post.imageUrl.startsWith('data:image/gif')}
                />
              )}
            </div>

            {/* Main Content with respect for aspect ratio */}
            <div className="relative z-10 w-full h-full flex items-center justify-center">
              {slideIsVideo ? (
                <video 
                  src={post.imageUrl} 
                  className="w-full h-full object-contain" 
                  autoPlay loop muted playsInline
                />
              ) : (
                <Image 
                  src={post.imageUrl} 
                  alt="Editorial" 
                  fill 
                  className="object-contain" 
                  priority={idx === 0}
                  unoptimized={post.imageUrl.toLowerCase().includes('.gif') || post.imageUrl.startsWith('data:image/gif')}
                />
              )}
            </div>
            
            <div className="absolute inset-0 z-20 bg-gradient-to-r from-black/60 via-transparent to-black/60" />
            <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
            
            <div className="absolute top-12 left-[-45px] -rotate-45 z-50">
               <div className="bg-primary text-white text-[10px] font-black uppercase tracking-[0.4em] px-20 py-2 shadow-2xl border-y border-white/10">
                 EXCLUSIVE
               </div>
            </div>
          </div>
        );
      })}

      {/* Controls Overlay */}
      <div className="absolute inset-0 z-[60] flex items-center justify-between px-8 md:px-24 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500">
         <button onClick={handlePrev} className="h-14 w-14 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-primary transition-all pointer-events-auto">
            <ChevronLeft className="h-8 w-8" />
         </button>
         <button onClick={handleNext} className="h-14 w-14 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-primary transition-all pointer-events-auto">
            <ChevronRight className="h-8 w-8" />
         </button>
      </div>

      {/* Bottom Interface */}
      <div className="absolute bottom-32 left-12 md:left-24 z-[70] space-y-6">
         <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowInfo(!showInfo)}
              className={cn(
                "flex items-center gap-3 backdrop-blur-xl px-6 py-3 rounded-full border transition-all group",
                showInfo ? "bg-primary border-primary text-white" : "bg-white/10 border-white/20 text-white hover:bg-white/20"
              )}
            >
               <Info className={cn("h-4 w-4 transition-transform", showInfo ? "scale-110" : "group-hover:scale-110")} />
               <span className="text-[10px] font-black uppercase tracking-widest">Détails Muse</span>
            </button>

            <button 
              onClick={() => onEdit(activePost)}
              className="h-11 w-11 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white hover:bg-primary hover:border-primary transition-all pointer-events-auto"
              title="Modifier la Chronique"
            >
               <Edit2 className="h-4 w-4" />
            </button>
            
            <button 
              onClick={() => onDelete(activePost.id)}
              className="h-11 w-11 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center text-destructive/80 hover:bg-destructive hover:text-white hover:border-destructive transition-all pointer-events-auto"
              title="Supprimer la Chronique"
            >
               <Trash2 className="h-4 w-4" />
            </button>

            <div className="h-11 w-px bg-white/10 mx-2"></div>
            
            <button 
              onClick={() => setIsPaused(!isPaused)}
              className="h-11 w-11 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all pointer-events-auto"
            >
               {isPaused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
            </button>
         </div>

         {showInfo && (
           <div className="animate-fade-in bg-black/80 backdrop-blur-2xl border border-primary/30 p-8 rounded-2xl shadow-[0_0_50px_rgba(229,9,20,0.2)] max-w-sm border-l-4 border-l-primary">
              <div className="flex items-center gap-4 mb-2">
                 <Diamond className="h-4 w-4 text-primary fill-primary animate-pulse" />
                 <h4 className="text-3xl font-black italic uppercase tracking-tighter text-white">{displayName}</h4>
              </div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30">Identité confirmée dans le catalogue Aphrodite</p>
           </div>
         )}
      </div>

      <div className="absolute bottom-12 right-12 flex gap-4 z-[60]">
        {posts.map((_, idx) => (
          <button 
            key={idx}
            onClick={() => setActiveIdx(idx)}
            className={cn(
              "h-1 transition-all rounded-full pointer-events-auto",
              idx === activeIdx ? "w-16 bg-primary shadow-[0_0_15px_rgba(229,9,20,0.6)]" : "w-6 bg-white/10 hover:bg-white/30"
            )}
          />
        ))}
      </div>

      <div className="absolute inset-0 pointer-events-none border-[40px] border-black/10 z-10" />
      <div className="absolute inset-0 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.04] mix-blend-overlay" />
    </div>
  );
}

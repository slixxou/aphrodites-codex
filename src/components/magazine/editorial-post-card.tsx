
"use client";

import * as React from "react";
import type { EditorialPost, Profile } from "@/lib/types";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { Heart, Diamond, Eye, Trash2, Edit2, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

export default function EditorialPostCard({ 
  post, 
  profile,
  onEdit,
  onDelete
}: { 
  post: EditorialPost, 
  profile?: Profile,
  onEdit: (post: EditorialPost) => void,
  onDelete: (postId: string) => void
}) {
  const [liked, setLiked] = React.useState(false);
  
  const date = post.createdAt?.seconds ? new Date(post.createdAt.seconds * 1000) : null;
  const displayName = profile ? profile.name : (post.customName || "CURATION");
  
  const isVideo = post.imageUrl.toLowerCase().endsWith('.mp4') || post.imageUrl.toLowerCase().endsWith('.webm');

  return (
    <article className="space-y-6 group bg-black/40 p-6 border border-white/5 rounded-none hover:border-primary/20 transition-all duration-500 shadow-xl relative overflow-hidden h-fit">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-none border border-white/10 p-[1px]">
             <div className="h-full w-full rounded-none overflow-hidden relative grayscale hover:grayscale-0 transition-all bg-[#111]">
                {profile && <Image src={profile.imageUrl} alt="" fill className="object-cover" />}
             </div>
          </div>
          <div>
             <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
               {displayName}
               <Diamond className="h-2 w-2 text-primary" />
             </h5>
             <span className="text-[8px] text-white/20 uppercase tracking-widest">
               {date ? formatDistanceToNow(date, { addSuffix: true, locale: fr }) : "À l'instant"}
             </span>
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex items-center gap-2">
           <button 
             onClick={() => onEdit(post)}
             className="p-2 bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition-all rounded-sm"
             title="Modifier"
           >
              <Edit2 className="h-3 w-3" />
           </button>
           <button 
             onClick={() => onDelete(post.id)}
             className="p-2 bg-white/5 border border-white/10 text-destructive/40 hover:text-destructive hover:bg-destructive/10 transition-all rounded-sm"
             title="Supprimer"
           >
              <Trash2 className="h-3 w-3" />
           </button>
        </div>
      </div>

      {/* Media Container - ADAPTIVE */}
      <div className="relative w-full overflow-hidden shadow-2xl bg-[#050505] border border-white/5">
        {isVideo ? (
          <video 
            src={post.imageUrl} 
            className="w-full h-auto max-h-[85vh] block transition-transform duration-1000 group-hover:scale-105"
            autoPlay loop muted playsInline
          />
        ) : (
          <img 
            src={post.imageUrl} 
            alt="" 
            className="w-full h-auto max-h-[85vh] block transition-transform duration-1000 group-hover:scale-105" 
          />
        )}
        
        {/* Ribbon Overlay */}
        <div className="absolute top-6 left-[-35px] -rotate-45 z-20">
           <div className="bg-primary text-white text-[8px] font-black uppercase tracking-widest px-10 py-1.5 shadow-xl border-y border-white/10">
             EXCLUSIVE
           </div>
        </div>

        {/* Hover Action */}
        <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col items-center justify-center gap-6">
           <button 
             onClick={() => setLiked(!liked)}
             className={cn("h-16 w-16 rounded-full border border-white/20 flex items-center justify-center transition-all hover:bg-primary hover:border-primary", liked && "bg-primary border-primary")}
           >
             <Heart className={cn("h-6 w-6", liked ? "fill-white text-white" : "text-white")} />
           </button>
           <button className="flex items-center gap-3 px-8 py-3 bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] hover:bg-primary hover:text-white transition-all">
             <Eye className="h-4 w-4" /> Voir Plus
           </button>
        </div>
      </div>

      {/* Decorative Footer */}
      <div className="flex items-center gap-4 opacity-5 pt-4">
         <div className="h-px flex-1 bg-white"></div>
         <ShoppingBag className="h-3 w-3" />
         <div className="h-px flex-1 bg-white"></div>
      </div>
    </article>
  );
}

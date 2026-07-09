
"use client";

import * as React from "react";
import type { EditorialPost, Profile } from "@/lib/types";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Instagram, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export default function EditorialPostCard({ post, profile }: { post: EditorialPost, profile?: Profile }) {
  const [liked, setLiked] = React.useState(false);
  
  return (
    <article className="space-y-6 group">
      {/* Header */}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-yellow-500 via-red-500 to-purple-500 p-[2px]">
            <div className="h-full w-full rounded-full bg-[#0a0a0a] p-[2px]">
               <div className="h-full w-full rounded-full overflow-hidden relative">
                  {profile && <Image src={profile.imageUrl} alt="" fill className="object-cover" />}
               </div>
            </div>
          </div>
          <div>
             <h5 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
               {profile?.name || "Muse Inconnue"}
               <Sparkles className="h-3 w-3 text-primary" />
             </h5>
             <span className="text-[10px] text-white/30 uppercase tracking-tighter">
               {post.createdAt ? formatDistanceToNow(new Date(post.createdAt.seconds * 1000), { addSuffix: true, locale: fr }) : "À l'instant"}
             </span>
          </div>
        </div>
        <MoreHorizontal className="h-5 w-5 text-white/40 cursor-pointer hover:text-white transition-colors" />
      </div>

      {/* Image Container */}
      <div className="relative aspect-[4/5] w-full rounded-xl overflow-hidden shadow-2xl bg-white/5 border border-white/5">
        <Image src={post.imageUrl} alt="" fill className="object-cover" />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
           <Heart className={cn("h-20 w-20 transition-all", liked ? "text-primary fill-primary scale-110" : "text-white/20")} />
        </div>
      </div>

      {/* Interactions */}
      <div className="space-y-4 px-2">
         <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
               <Heart 
                 className={cn("h-7 w-7 cursor-pointer transition-all active:scale-125", liked ? "text-primary fill-primary" : "text-white hover:text-primary")} 
                 onClick={() => setLiked(!liked)} 
               />
               <MessageCircle className="h-7 w-7 text-white hover:text-white/60 cursor-pointer transition-colors" />
               <Send className="h-7 w-7 text-white hover:text-white/60 cursor-pointer transition-colors" />
            </div>
            <Bookmark className="h-7 w-7 text-white hover:text-primary cursor-pointer transition-colors" />
         </div>

         <div className="space-y-2">
            <p className="text-sm leading-relaxed">
               <span className="font-bold uppercase tracking-widest mr-2">{profile?.name}</span>
               <span className="text-white/80">{post.caption}</span>
            </p>
            <div className="flex flex-wrap gap-3">
               {post.tags?.map(tag => (
                 <span key={tag} className="text-[10px] font-black text-primary uppercase tracking-[0.2em] cursor-pointer hover:underline">
                    #{tag}
                 </span>
               ))}
            </div>
         </div>
      </div>

      {/* Footer Decoration */}
      <div className="h-px w-full bg-white/5" />
    </article>
  );
}

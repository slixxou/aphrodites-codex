
"use client";

import * as React from "react";
import type { Album, Profile } from "@/lib/types";
import Image from "next/image";
import { FolderHeart, MoreVertical, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AlbumCard({ album, profiles }: { album: Album, profiles: Profile[] }) {
  const albumProfiles = profiles.filter(p => album.profileIds.includes(p.id));

  return (
    <div className="group relative bg-[#141414] rounded-3xl overflow-hidden border border-white/5 hover:border-primary/20 transition-all duration-500 hover:shadow-[0_20px_50px_rgba(229,9,20,0.1)]">
      <div className="aspect-[4/5] relative overflow-hidden">
        <Image src={album.coverUrl} alt={album.title} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
        
        <div className="absolute top-6 left-6 flex items-center gap-3">
           <div className="h-10 w-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10">
              <FolderHeart className="h-5 w-5 text-primary" />
           </div>
           <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-[9px] font-black uppercase tracking-widest text-white">
              {album.profileIds.length} Muses
           </span>
        </div>

        <button className="absolute top-6 right-6 h-10 w-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all text-white hover:bg-primary transition-colors">
          <MoreVertical className="h-5 w-5" />
        </button>

        <div className="absolute bottom-8 left-8 right-8 space-y-2 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
           <h4 className="text-3xl font-black italic uppercase tracking-tighter text-white drop-shadow-md">{album.title}</h4>
           <p className="text-xs text-white/50 font-medium line-clamp-2 uppercase tracking-wide">{album.description || "Collection éditée avec passion."}</p>
        </div>
      </div>

      <div className="p-6 flex items-center justify-between border-t border-white/5 bg-black/20">
         <div className="flex -space-x-3 overflow-hidden">
            {albumProfiles.slice(0, 4).map(p => (
              <div key={p.id} className="inline-block h-8 w-8 rounded-full ring-2 ring-black overflow-hidden relative">
                <Image src={p.imageUrl} alt="" fill className="object-cover" />
              </div>
            ))}
            {albumProfiles.length > 4 && (
              <div className="flex items-center justify-center h-8 w-8 rounded-full ring-2 ring-black bg-[#2a2a2a] text-[10px] font-black">
                +{albumProfiles.length - 4}
              </div>
            )}
         </div>
         <button className="text-[10px] font-black uppercase tracking-[0.2em] text-primary hover:underline flex items-center gap-2">
           <LayoutGrid className="h-3 w-3" /> Explorer
         </button>
      </div>
    </div>
  );
}

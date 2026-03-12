
"use client";

import Image from "next/image";
import { Star, Eye, Plus, Check, Edit2, Trash2 } from "lucide-react";
import type { Profile } from "@/lib/types";
import { formatAttribute } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useSound } from "@/hooks/use-sound";
import { getCountryByCode } from "@/lib/countries";

type ProfileCardProps = {
  profile: Profile;
  onTogglePotential: (id: string, currentPotential: boolean) => void;
  onEdit: (profile: Profile) => void;
  onDelete: (profile: Profile) => void;
};

export default function ProfileCard({
  profile,
  onTogglePotential,
  onEdit,
  onDelete,
}: ProfileCardProps) {
  const playClickSound = useSound();
  const country = profile.countryCode ? getCountryByCode(profile.countryCode) : null;

  return (
    <div className="relative group cursor-pointer">
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md border border-white/5">
        <Image
          src={profile.imageUrl}
          alt={profile.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          sizes="(max-width: 640px) 160px, (max-width: 1024px) 260px, 300px"
        />
        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/40 transition-colors" />
        
        {/* Overlay Info on Hover */}
        <div className="absolute inset-0 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-t from-black via-black/40 to-transparent">
          <div className="space-y-3 translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
             <div className="flex gap-2">
                <button 
                   className="h-8 w-8 rounded-full bg-white flex items-center justify-center text-black hover:bg-white/80 transition-colors"
                   onClick={(e) => { e.stopPropagation(); playClickSound(); onEdit(profile); }}
                   title="Consulter"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button 
                   className="h-8 w-8 rounded-full bg-black/60 border border-white/40 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                   onClick={(e) => { e.stopPropagation(); playClickSound(); onTogglePotential(profile.id, profile.potential); }}
                   title="Ajouter aux favoris"
                >
                  {profile.potential ? <Check className="h-4 w-4 text-primary" /> : <Plus className="h-4 w-4" />}
                </button>
                <button 
                   className="h-8 w-8 rounded-full bg-black/60 border border-white/40 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                   onClick={(e) => { e.stopPropagation(); onEdit(profile); }}
                   title="Modifier"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button 
                   className="h-8 w-8 rounded-full bg-black/60 border border-white/40 flex items-center justify-center text-white hover:bg-destructive transition-colors"
                   onClick={(e) => { e.stopPropagation(); onDelete(profile); }}
                   title="Supprimer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
             </div>

             <div className="space-y-1">
                <h3 className="text-white font-headline text-lg font-bold truncate">{profile.name}</h3>
                <div className="flex flex-wrap gap-1 items-center">
                   {profile.attributes.slice(0, 2).map(attr => (
                      <span key={attr} className="text-[10px] text-white/70 uppercase tracking-tighter">
                         {formatAttribute(attr)}
                      </span>
                   ))}
                   {country && (
                      <>
                        <span className="text-[10px] text-white/50">•</span>
                        <span className="text-[10px] text-white/70 uppercase">{country.name}</span>
                      </>
                   )}
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

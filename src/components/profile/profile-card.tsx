
"use client";

import Image from "next/image";
import { Eye, Plus, Check, Edit2, Trash2 } from "lucide-react";
import type { Profile } from "@/lib/types";
import { formatAttribute } from "@/lib/types";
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
    <div className="relative group cursor-pointer netflix-card">
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md shadow-lg">
        <Image
          src={profile.imageUrl}
          alt={profile.name}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 160px, (max-width: 1024px) 260px, 300px"
        />
        
        {/* Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute inset-0 p-4 flex flex-col justify-end">
             <div className="flex gap-2 mb-4">
                <button 
                   className="h-9 w-9 rounded-full bg-white flex items-center justify-center text-black hover:bg-white/80 transition-all scale-90 group-hover:scale-100"
                   onClick={(e) => { e.stopPropagation(); playClickSound(); onEdit(profile); }}
                >
                  <Eye className="h-5 w-5" />
                </button>
                <button 
                   className="h-9 w-9 rounded-full bg-[#2a2a2a] border border-white/20 flex items-center justify-center text-white hover:border-white transition-all scale-90 group-hover:scale-100"
                   onClick={(e) => { e.stopPropagation(); playClickSound(); onTogglePotential(profile.id, profile.potential); }}
                >
                  {profile.potential ? <Check className="h-5 w-5 text-primary" /> : <Plus className="h-5 w-5" />}
                </button>
                <button 
                   className="h-9 w-9 rounded-full bg-[#2a2a2a] border border-white/20 flex items-center justify-center text-white hover:border-white transition-all scale-90 group-hover:scale-100"
                   onClick={(e) => { e.stopPropagation(); onEdit(profile); }}
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button 
                   className="h-9 w-9 rounded-full bg-[#2a2a2a] border border-white/20 flex items-center justify-center text-white hover:bg-destructive transition-all scale-90 group-hover:scale-100"
                   onClick={(e) => { e.stopPropagation(); onDelete(profile); }}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
             </div>

             <div className="space-y-1">
                <h3 className="text-white font-bold text-base truncate">{profile.name}</h3>
                <div className="flex flex-wrap gap-2 items-center">
                   {profile.attributes.slice(0, 1).map(attr => (
                      <span key={attr} className="text-[10px] text-primary font-bold uppercase tracking-wider">
                         {formatAttribute(attr)}
                      </span>
                   ))}
                   {country && (
                      <span className="text-[10px] text-white/60 uppercase">{country.name}</span>
                   )}
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

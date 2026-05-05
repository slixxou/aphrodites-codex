"use client";

import Image from "next/image";
import { Eye, Plus, Check, Edit2, Trash2, ScanSearch, Loader2, Copy, Instagram, Link2, Diamond, Shield } from "lucide-react";
import type { Profile } from "@/lib/types";
import { formatAttribute, isProfilePerfect } from "@/lib/types";
import { useSound } from "@/hooks/use-sound";
import { getCountryByCode } from "@/lib/countries";
import * as React from "react";
import { findSimilarMuses } from "@/ai/flows/style-radar-flow";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { decryptData } from "@/lib/crypto-vault";

type ProfileCardProps = {
  profile: Profile;
  allProfiles?: Profile[];
  onTogglePotential: (id: string, currentPotential: boolean) => void;
  onEdit: (profile: Profile) => void;
  onDelete: (profile: Profile) => void;
  onHover?: (id: string | null) => void;
};

export default function ProfileCard({
  profile,
  allProfiles = [],
  onTogglePotential,
  onEdit,
  onDelete,
  onHover
}: ProfileCardProps) {
  const playClickSound = useSound();
  const [isRadaring, setIsRadaring] = React.useState(false);
  const [decryptedName, setDecryptedName] = React.useState(profile.name);
  const [isShadow, setIsShadow] = React.useState(false);
  
  const perfect = isProfilePerfect(profile);
  const country = profile.countryCode ? getCountryByCode(profile.countryCode) : null;
  const secondaryCountry = profile.secondaryCountryCode ? getCountryByCode(profile.secondaryCountryCode) : null;

  React.useEffect(() => {
    const checkShadow = async () => {
      const isEncrypted = profile.name.length > 20 && !profile.name.includes(" ");
      setIsShadow(isEncrypted);
      
      if (isEncrypted) {
        const key = localStorage.getItem('shadow_vault_key');
        if (key) {
          const dec = await decryptData(profile.name, key);
          setDecryptedName(dec);
        } else {
          setDecryptedName("••••••••");
        }
      } else {
        setDecryptedName(profile.name);
      }
    };
    checkShadow();
    window.addEventListener('vault-status-change', checkShadow);
    return () => window.removeEventListener('vault-status-change', checkShadow);
  }, [profile.name]);

  const handleCopyName = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    navigator.clipboard.writeText(decryptedName);
    toast({ title: "Copié !", description: `Le nom "${decryptedName}" est dans le presse-papier.` });
    playClickSound();
  };

  const handleCopySocial = (e: React.MouseEvent, type: 'instagram' | 'simpcity') => {
    e.stopPropagation();
    let url = "";
    if (type === 'instagram' && profile.instagram) {
      url = profile.instagram.startsWith('http') ? profile.instagram : `https://instagram.com/${profile.instagram.replace('@', '')}`;
    } else if (type === 'simpcity' && profile.simpcity) {
      url = profile.simpcity.startsWith('http') ? profile.simpcity : `https://${profile.simpcity}`;
    }
    if (url) {
      navigator.clipboard.writeText(url);
      toast({ title: "Lien copié !", description: `Lien ${type === 'instagram' ? 'Instagram' : 'Simpcity'} copié.` });
      playClickSound();
    }
  };

  const handleStyleRadar = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (allProfiles.length < 2) return;
    setIsRadaring(true);
    try {
      const result = await findSimilarMuses({
        targetMuse: { id: profile.id, name: profile.name, bio: profile.bio || '', attributes: profile.attributes },
        allMuses: allProfiles.map(p => ({ id: p.id, name: p.name, bio: p.bio || '', attributes: p.attributes }))
      });
      toast({ title: `Radar : ${result.aestheticMatch}`, description: `Similitudes trouvées.` });
    } catch (error) {
      console.error(error);
    } finally {
      setIsRadaring(false);
    }
  };

  return (
    <div 
      className="relative group cursor-pointer netflix-card"
      onMouseEnter={() => onHover?.(profile.id)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md shadow-lg border border-white/5 bg-black">
        <Image 
          src={profile.imageUrl} 
          alt={decryptedName} 
          fill 
          className="object-cover transition-all duration-700" 
          style={{ filter: 'url(#argentique-grain) url(#halation)' }}
          sizes="(max-width: 640px) 160px, (max-width: 1024px) 260px, 300px" 
        />
        
        {perfect && (
          <div className="absolute top-2 right-2 z-30 animate-pulse">
            <div className="bg-black/60 backdrop-blur-md p-1.5 rounded-full border border-primary/50 shadow-[0_0_10px_rgba(229,9,20,0.5)]">
              <Diamond className="h-3 w-3 text-primary fill-primary" />
            </div>
          </div>
        )}

        {isShadow && (
          <div className="absolute top-2 left-2 z-30">
            <div className="bg-emerald-500/20 backdrop-blur-md p-1 rounded-full border border-emerald-500/50">
              <Shield className="h-2 w-2 text-emerald-500" />
            </div>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute inset-0 p-4 flex flex-col justify-end">
             <div className="flex flex-wrap gap-2 mb-4">
                <button className="h-8 w-8 rounded-full bg-white flex items-center justify-center text-black hover:bg-white/80 transition-all scale-90 group-hover:scale-100" onClick={(e) => { e.stopPropagation(); playClickSound(); onEdit(profile); }}><Eye className="h-4 w-4" /></button>
                <button className="h-8 w-8 rounded-full bg-[#2a2a2a] border border-white/20 flex items-center justify-center text-white hover:border-white transition-all scale-90 group-hover:scale-100" onClick={(e) => { e.stopPropagation(); playClickSound(); onTogglePotential(profile.id, profile.potential); }}>{profile.potential ? <Check className="h-4 w-4 text-primary" /> : <Plus className="h-4 w-4" />}</button>
                <button className="h-8 w-8 rounded-full bg-[#2a2a2a] border border-white/20 flex items-center justify-center text-white hover:border-white transition-all scale-90 group-hover:scale-100" onClick={handleStyleRadar} disabled={isRadaring}>{isRadaring ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanSearch className="h-4 w-4" />}</button>
                <button className="h-8 w-8 rounded-full bg-[#2a2a2a] border border-white/20 flex items-center justify-center text-white hover:border-white transition-all scale-90 group-hover:scale-100" onClick={() => handleCopyName()}><Copy className="h-4 w-4" /></button>
                <button className="h-8 w-8 rounded-full bg-[#2a2a2a] border border-white/20 flex items-center justify-center text-white hover:border-white transition-all scale-90 group-hover:scale-100" onClick={(e) => { e.stopPropagation(); onDelete(profile); }}><Trash2 className="h-4 w-4" /></button>
             </div>
             <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-white font-bold text-sm truncate">{decryptedName}</h3>
                  <div className="flex gap-1">
                    {profile.instagram && (
                      <button onClick={e => handleCopySocial(e, 'instagram')} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                        <Instagram className="h-3 w-3 text-white/40 hover:text-white" />
                      </button>
                    )}
                    {profile.simpcity && (
                      <button onClick={e => handleCopySocial(e, 'simpcity')} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                        <Link2 className="h-3 w-3 text-white/40 hover:text-white" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 items-center">
                   {profile.attributes.slice(0, 1).map(attr => (<span key={attr} className="text-[9px] text-primary font-bold uppercase tracking-wider">{formatAttribute(attr)}</span>))}
                   <div className="flex items-center gap-1">
                    {country && (
                      <div className="flex items-center gap-1">
                        <img src={`https://flagcdn.com/w20/${country.code.toLowerCase()}.png`} alt="" className="h-2 w-auto rounded-[1px]" />
                        <span className="text-[9px] text-white/60 uppercase">{country.name}</span>
                      </div>
                    )}
                    {secondaryCountry && (
                      <>
                        <span className="text-white/20">/</span>
                        <div className="flex items-center gap-1">
                          <img src={`https://flagcdn.com/w20/${secondaryCountry.code.toLowerCase()}.png`} alt="" className="h-2 w-auto rounded-[1px]" />
                          <span className="text-[9px] text-white/60 uppercase">{secondaryCountry.name}</span>
                        </div>
                      </>
                    )}
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

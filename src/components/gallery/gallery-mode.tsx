'use client';

import * as React from 'react';
import type { Profile } from '@/lib/types';
import Image from 'next/image';
import { getCountryByCode } from '@/lib/countries';
import { cn } from '@/lib/utils';

function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export default function GalleryMode({ profiles }: { profiles: Profile[] }) {
  const [shuffledProfiles, setShuffledProfiles] = React.useState<Profile[]>([]);

  React.useEffect(() => {
    setShuffledProfiles(shuffleArray([...profiles]));
  }, [profiles]);

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#1A1A1A] py-24 px-8 md:px-24">
      <div className="max-w-7xl mx-auto space-y-32">
        <header className="space-y-4 border-b border-[#1A1A1A]/10 pb-12">
          <h1 className="text-6xl font-headline tracking-tight">Exposition Aphrodite</h1>
          <p className="text-sm uppercase tracking-[0.3em] font-medium opacity-60">Catalogue de l'élégance • Vol. I (Ordre Aléatoire)</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-32">
          {shuffledProfiles.map((profile, idx) => {
            const country = profile.countryCode ? getCountryByCode(profile.countryCode) : null;
            const secondaryCountry = profile.secondaryCountryCode ? getCountryByCode(profile.secondaryCountryCode) : null;
            
            return (
              <div key={profile.id} className={cn("group space-y-8", idx % 2 === 0 ? "pt-0" : "md:pt-24")}>
                <div className="relative aspect-[3/4] w-full bg-white shadow-sm overflow-hidden border-[16px] border-white transition-all duration-700 group-hover:shadow-2xl">
                  <Image
                    src={profile.imageUrl}
                    alt={profile.name}
                    fill
                    className="object-cover transition-all duration-700 scale-105 group-hover:scale-100"
                  />
                </div>
                <div className="space-y-4 px-4">
                  <div className="flex justify-between items-end">
                    <h2 className="text-3xl font-headline italic">{profile.name}</h2>
                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-40">№ {idx + 1}</span>
                  </div>
                  <div className="flex gap-4 items-center opacity-60">
                    <span className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                      {country && (
                        <div className="flex items-center gap-1.5">
                          <img src={`https://flagcdn.com/w20/${country.code.toLowerCase()}.png`} alt="" className="h-3 w-auto rounded-[1px]" />
                          <span>{country.name}</span>
                        </div>
                      )}
                      {secondaryCountry && (
                        <>
                          <span>•</span>
                          <div className="flex items-center gap-1.5">
                            <img src={`https://flagcdn.com/w20/${secondaryCountry.code.toLowerCase()}.png`} alt="" className="h-3 w-auto rounded-[1px]" />
                            <span>{secondaryCountry.name}</span>
                          </div>
                        </>
                      )}
                      {!country && !secondaryCountry && 'Origine Inconnue'}
                    </span>
                    <div className="h-px w-8 bg-[#1A1A1A]/20" />
                    <span className="text-[10px] font-medium italic">
                      {profile.attributes[0] || 'Inspirante'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed opacity-80 font-body line-clamp-3">
                    {profile.bio || "Une présence capturée dans l'éternité du Codex, révélant une grâce singulière."}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

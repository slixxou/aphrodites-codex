
'use client';

import * as React from 'react';
import type { Profile } from '@/lib/types';
import { COUNTRIES, getCountryByCode } from '@/lib/countries';
import { cn } from '@/lib/utils';
import { Globe, Users, Trophy } from 'lucide-react';

export default function WorldMap({ profiles }: { profiles: Profile[] }) {
  const countryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    profiles.forEach((p) => {
      if (p.countryCode) {
        counts[p.countryCode] = (counts[p.countryCode] || 0) + 1;
      }
    });
    return counts;
  }, [profiles]);

  const sortedCountries = React.useMemo(() => {
    return Object.entries(countryCounts)
      .map(([code, count]) => ({
        ...getCountryByCode(code),
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [countryCounts]);

  const maxCount = Math.max(...Object.values(countryCounts), 1);

  return (
    <div className="space-y-12 animate-fade-in">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-4xl font-black uppercase tracking-tighter italic flex items-center gap-4">
            <Globe className="h-10 w-10 text-primary animate-pulse" />
            Expansion Géographique
          </h2>
          <p className="text-sm text-white/40 font-bold uppercase tracking-widest">Répartition des Muses à travers le globe</p>
        </div>
        <div className="flex gap-4">
          <div className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
            <Users className="h-5 w-5 text-primary" />
            <span className="text-xl font-black italic">{profiles.length}</span>
            <span className="text-[10px] font-bold uppercase opacity-40">Muses</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* List of top countries */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-6 flex items-center gap-2">
            <Trophy className="h-3 w-3" /> Classement des Nations
          </h3>
          <div className="space-y-2">
            {sortedCountries.slice(0, 15).map((c, idx) => (
              <div 
                key={c.code}
                className="group flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 hover:border-primary/30 transition-all cursor-default"
              >
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{c.flag}</span>
                  <div className="flex flex-col">
                    <span className="text-xs font-black uppercase tracking-widest">{c.name}</span>
                    <span className="text-[9px] text-white/30 font-bold uppercase italic">Zone {idx + 1}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                   <div 
                    className="h-1 w-12 bg-white/5 rounded-full overflow-hidden"
                   >
                     <div 
                        className="h-full bg-primary transition-all duration-1000"
                        style={{ width: `${(c.count / maxCount) * 100}%` }}
                     />
                   </div>
                   <span className="text-sm font-black italic text-primary">{c.count}</span>
                </div>
              </div>
            ))}
            {sortedCountries.length === 0 && (
              <div className="py-20 text-center text-white/20 italic text-[10px] uppercase tracking-widest">
                Aucune nation enregistrée dans le Codex
              </div>
            )}
          </div>
        </div>

        {/* The "Map" Visualization (Simplified Interactive Grid) */}
        <div className="lg:col-span-2 bg-black/40 border border-white/5 rounded-3xl p-8 relative overflow-hidden group">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
             <div className="h-full w-full bg-[radial-gradient(circle_at_center,_var(--primary)_0%,_transparent_70%)] blur-3xl" />
          </div>

          <div className="relative z-10 h-full flex flex-col">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-8">
              Cartographie d'Influence
            </h3>
            
            <div className="flex-1 grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
              {COUNTRIES.map((c) => {
                const count = countryCounts[c.code] || 0;
                const intensity = count / maxCount;
                
                return (
                  <div 
                    key={c.code}
                    className={cn(
                      "aspect-square rounded-lg flex flex-col items-center justify-center transition-all duration-500 border border-white/5",
                      count > 0 
                        ? "bg-primary/20 scale-105 border-primary/40 shadow-[0_0_20px_rgba(229,9,20,0.1)]" 
                        : "bg-white/5 opacity-20 hover:opacity-40"
                    )}
                    title={`${c.name}: ${count} muses`}
                  >
                    <span className={cn("text-xl mb-1", count > 0 ? "animate-bounce" : "")}>{c.flag}</span>
                    {count > 0 && <span className="text-[9px] font-black text-white">{count}</span>}
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex items-center justify-center gap-8 border-t border-white/5 pt-8 text-[9px] font-bold uppercase tracking-widest text-white/20">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary" /> Influence Majeure
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary/20" /> Présence
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-white/10" /> Territoire Vierge
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

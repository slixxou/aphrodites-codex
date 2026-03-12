
'use client';

import * as React from 'react';
import type { Profile } from '@/lib/types';
import { formatAttribute } from '@/lib/types';
import Image from 'next/image';
import { X, ArrowRightLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CompareMuses({ profiles }: { profiles: Profile[] }) {
  const [leftId, setLeftId] = React.useState<string | null>(null);
  const [rightId, setRightId] = React.useState<string | null>(null);

  const leftProfile = profiles.find((p) => p.id === leftId);
  const rightProfile = profiles.find((p) => p.id === rightId);

  return (
    <div className="space-y-12 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-4xl font-black uppercase tracking-tighter italic">Studio de Comparaison</h2>
        <div className="flex gap-4">
           <select 
             className="bg-white/5 border border-white/10 rounded px-4 py-2 text-sm text-white focus:outline-none focus:border-primary"
             onChange={(e) => setLeftId(e.target.value)}
             value={leftId || ''}
           >
             <option value="">Muse Alpha...</option>
             {profiles.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
           </select>
           <ArrowRightLeft className="h-8 w-8 text-primary self-center opacity-50" />
           <select 
             className="bg-white/5 border border-white/10 rounded px-4 py-2 text-sm text-white focus:outline-none focus:border-primary"
             onChange={(e) => setRightId(e.target.value)}
             value={rightId || ''}
           >
             <option value="">Muse Bêta...</option>
             {profiles.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
           </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 h-[70vh]">
        {/* Left Panel */}
        <div className="relative overflow-hidden rounded-3xl bg-white/5 border border-white/10 group">
          {leftProfile ? (
            <>
              <Image src={leftProfile.imageUrl} alt={leftProfile.name} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
              <div className="absolute bottom-10 left-10 space-y-4">
                <h3 className="text-6xl font-black text-white italic tracking-tighter uppercase">{leftProfile.name}</h3>
                <div className="flex flex-wrap gap-2">
                  {leftProfile.attributes.map(attr => (
                    <span key={attr} className="px-3 py-1 bg-primary text-white text-[10px] font-bold uppercase tracking-widest rounded-sm">
                      {formatAttribute(attr)}
                    </span>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-white/20 uppercase font-black tracking-widest italic">Sélectionner une Muse</div>
          )}
        </div>

        {/* Right Panel */}
        <div className="relative overflow-hidden rounded-3xl bg-white/5 border border-white/10 group">
          {rightProfile ? (
            <>
              <Image src={rightProfile.imageUrl} alt={rightProfile.name} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
              <div className="absolute bottom-10 left-10 space-y-4">
                <h3 className="text-6xl font-black text-white italic tracking-tighter uppercase">{rightProfile.name}</h3>
                <div className="flex flex-wrap gap-2">
                  {rightProfile.attributes.map(attr => (
                    <span key={attr} className="px-3 py-1 bg-white text-black text-[10px] font-bold uppercase tracking-widest rounded-sm">
                      {formatAttribute(attr)}
                    </span>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-white/20 uppercase font-black tracking-widest italic">Sélectionner une Muse</div>
          )}
        </div>
      </div>
    </div>
  );
}

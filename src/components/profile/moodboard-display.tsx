
'use client';

import * as React from 'react';
import { Sparkles, Music, Loader2, Palette } from 'lucide-react';
import { generateMoodboard, type MoodboardOutput } from '@/ai/flows/moodboard-flow';
import type { Profile } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function MoodboardDisplay({ profile }: { profile: Profile }) {
  const [moodboard, setMoodboard] = React.useState<MoodboardOutput | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const result = await generateMoodboard({
        name: profile.name,
        attributes: profile.attributes,
        bio: profile.bio || ''
      });
      setMoodboard(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 p-8 bg-white/5 rounded-3xl border border-white/5 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-black uppercase tracking-tighter italic flex items-center gap-3">
          <Palette className="h-5 w-5 text-primary" />
          Moodboard IA
        </h3>
        <button 
          onClick={handleGenerate}
          disabled={isLoading}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full transition-all"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Générer l'Ambiance
        </button>
      </div>

      {moodboard ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in">
          <div className="space-y-6">
             <div className="flex gap-2">
                {moodboard.colors.map(color => (
                  <div 
                    key={color} 
                    className="h-16 flex-1 rounded-xl shadow-2xl border border-white/10" 
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
             </div>
             <div className="flex flex-wrap gap-2">
                {moodboard.moodWords.map(word => (
                  <span key={word} className="px-3 py-1 bg-white/10 text-white/60 text-[10px] font-bold uppercase tracking-widest rounded-full border border-white/5">
                    {word}
                  </span>
                ))}
             </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-primary">
              <Music className="h-5 w-5" />
              <span className="text-xs font-black uppercase tracking-widest">{moodboard.suggestedMusic}</span>
            </div>
            <p className="text-sm text-white/60 italic leading-relaxed">
              "{moodboard.description}"
            </p>
          </div>
        </div>
      ) : (
        <div className="py-12 text-center text-white/20 italic uppercase tracking-widest text-[10px]">
          L'IA attend votre commande pour révéler l'essence de cette muse.
        </div>
      )}
    </div>
  );
}

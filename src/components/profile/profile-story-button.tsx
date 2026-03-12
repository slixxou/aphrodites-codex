
'use client';

import * as React from 'react';
import { Volume2, Loader2, Play, Pause } from 'lucide-react';
import { speakBio } from '@/ai/flows/tts-flow';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

type ProfileStoryButtonProps = {
  text: string;
  className?: string;
};

export default function ProfileStoryButton({ text, className }: ProfileStoryButtonProps) {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  const handlePlay = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
      return;
    }

    if (audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
      return;
    }

    setIsLoading(true);
    try {
      const { audioDataUri } = await speakBio({ text });
      const audio = new Audio(audioDataUri);
      audioRef.current = audio;
      
      audio.onended = () => setIsPlaying(false);
      audio.play();
      setIsPlaying(true);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Erreur Audio',
        description: "Impossible d'écouter le récit pour le moment.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handlePlay}
      disabled={isLoading}
      className={cn(
        "group relative flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 bg-black/40 backdrop-blur-md transition-all hover:bg-white/10",
        className
      )}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
      ) : isPlaying ? (
        <Pause className="h-4 w-4 text-primary fill-primary" />
      ) : (
        <Play className="h-4 w-4 text-white fill-white group-hover:text-primary group-hover:fill-primary transition-colors" />
      )}
      <span className="text-[10px] font-black uppercase tracking-widest text-white/80 group-hover:text-white">
        L'Oracle
      </span>
    </button>
  );
}

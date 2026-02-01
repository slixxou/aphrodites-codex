
'use client';

import { useCallback, useEffect, useState } from 'react';

// A silent WAV file encoded in Base64. You can replace this with your desired click sound.
// Find a short .wav file, convert it to Base64, and paste it here.
const defaultSound = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

export function useSound(soundUrl: string = defaultSound, { volume = 0.5 } = {}) {
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audioEl = new Audio(soundUrl);
    audioEl.volume = volume;
    setAudio(audioEl);

    return () => {
      audioEl.pause();
    }
  }, [soundUrl, volume]);

  const play = useCallback(() => {
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(e => console.error("Could not play sound: ", e));
    }
  }, [audio]);

  return play;
}

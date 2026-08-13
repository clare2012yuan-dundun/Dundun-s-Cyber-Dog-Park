import { useEffect, useRef } from 'react';

export function AmbientAudio({ src, volume }) {
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;
    audio.volume = volume;
    // A browser may block unprompted sound; artwork always continues silently.
    audio.play().catch(() => {});
    return () => audio.pause();
  }, [volume]);

  return <audio ref={audioRef} src={src} loop preload="auto" aria-hidden="true" />;
}

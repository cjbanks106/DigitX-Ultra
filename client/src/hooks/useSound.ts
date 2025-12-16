import { useState, useCallback, useRef, useEffect } from 'react';

export function useSound() {
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const initAudio = () => {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
    };
    document.addEventListener('click', initAudio, { once: true });
    return () => document.removeEventListener('click', initAudio);
  }, []);

  const getContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    return audioContextRef.current;
  }, []);

  // "Ding" sound for wins - High pitch, short, clear
  const playWinSound = useCallback(() => {
    if (!isSoundEnabled) return;
    try {
      const ctx = getContext();
      const now = ctx.currentTime;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      // C7 = 2093.00 Hz, nice bright ding
      osc.frequency.setValueAtTime(2093.00, now);
      
      // Instant attack, exponential decay
      gain.gain.setValueAtTime(0.5, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.5);
    } catch (e) {
      console.warn('Win sound failed:', e);
    }
  }, [isSoundEnabled, getContext]);

  // "Beep" sound for losses - Low frequency, short
  const playLossSound = useCallback(() => {
    if (!isSoundEnabled) return;
    try {
      const ctx = getContext();
      const now = ctx.currentTime;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sawtooth'; // Sawtooth cuts through better for a "beep"/error sound
      // A2 = 110 Hz, low beep
      osc.frequency.setValueAtTime(110, now);
      
      // Short duration, slight fade out
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.linearRampToValueAtTime(0.3, now + 0.1);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.15);
    } catch (e) {
      console.warn('Loss sound failed:', e);
    }
  }, [isSoundEnabled, getContext]);

  const toggleSound = useCallback(() => {
    setIsSoundEnabled(prev => !prev);
  }, []);

  return {
    isSoundEnabled,
    toggleSound,
    playWinSound,
    playLossSound,
  };
}

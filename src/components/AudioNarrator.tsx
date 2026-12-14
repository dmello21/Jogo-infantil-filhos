import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { tts } from '../services/ttsService';

interface AudioNarratorProps {
  text: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  autoSpeakOnMount?: boolean;
}

export const AudioNarrator: React.FC<AudioNarratorProps> = ({
  text,
  label = 'Ouvir',
  size = 'md',
  autoSpeakOnMount = false
}) => {
  const [isSpeakingThis, setIsSpeakingThis] = useState(false);

  useEffect(() => {
    if (autoSpeakOnMount) {
      const timer = setTimeout(() => {
        handleSpeak();
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [text, autoSpeakOnMount]);

  const handleSpeak = () => {
    setIsSpeakingThis(true);
    tts.speak(text, {
      onEnd: () => setIsSpeakingThis(false)
    });
  };

  const handleStop = (e: React.MouseEvent) => {
    e.stopPropagation();
    tts.stop();
    setIsSpeakingThis(false);
  };

  const sizeClasses = {
    sm: 'p-1.5 text-xs gap-1',
    md: 'p-2.5 text-sm gap-2',
    lg: 'p-3 text-base gap-2.5'
  }[size];

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24
  }[size];

  return (
    <button
      onClick={isSpeakingThis ? handleStop : handleSpeak}
      title={isSpeakingThis ? 'Parar narração' : 'Clique para ouvir a voz'}
      className={`inline-flex items-center font-bold rounded-full transition-all transform active:scale-95 shadow-sm ${sizeClasses} ${
        isSpeakingThis
          ? 'bg-amber-400 text-amber-950 ring-4 ring-amber-200 animate-pulse'
          : 'bg-sky-100 hover:bg-sky-200 text-sky-800'
      }`}
    >
      {isSpeakingThis ? (
        <VolumeX size={iconSizes} className="animate-wiggle" />
      ) : (
        <Volume2 size={iconSizes} className="text-sky-600" />
      )}
      {label && <span>{label}</span>}
    </button>
  );
};

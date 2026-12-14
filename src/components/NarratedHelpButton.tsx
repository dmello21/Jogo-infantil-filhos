import React, { useState } from 'react';
import { HelpCircle, Volume2, Sparkles, X } from 'lucide-react';
import { tts } from '../services/ttsService';
import { audio } from '../services/audioService';

interface NarratedHelpButtonProps {
  title: string;
  explanation: string;
  characterName?: string;
}

export const NarratedHelpButton: React.FC<NarratedHelpButtonProps> = ({
  title,
  explanation,
  characterName = 'Enfermeira Mel'
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleTriggerHelp = () => {
    audio.playChime();
    setIsOpen(true);
    tts.speak(`${title}! ${explanation}`);
  };

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    tts.stop();
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block">
      <button
        onClick={handleTriggerHelp}
        title="Ajuda Narrada: Clique para ouvir o objetivo da fase"
        className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-black flex items-center justify-center shadow-md transform hover:scale-105 active:scale-95 transition ring-2 ring-amber-200"
      >
        <span className="text-xl sm:text-2xl font-black">?</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-12 z-50 w-72 sm:w-80 bg-white rounded-3xl p-4 shadow-2xl border-3 border-amber-300 animate-in fade-in zoom-in duration-200">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-amber-800">
              <span className="text-xl">🩺</span>
              <div>
                <h4 className="text-xs font-black uppercase text-amber-800 tracking-wider">
                  Ajuda da {characterName}
                </h4>
                <span className="text-xs font-bold text-slate-800 block">{title}</span>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X size={16} />
            </button>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed bg-amber-50/70 p-3 rounded-2xl border border-amber-200">
            {explanation}
          </p>

          <div className="mt-3 flex items-center justify-between">
            <button
              onClick={() => tts.speak(explanation)}
              className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-xs flex items-center gap-1.5"
            >
              <Volume2 size={14} />
              <span>Ouvir de novo</span>
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="text-xs font-bold text-slate-500 hover:text-slate-700"
            >
              Entendi!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

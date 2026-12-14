import React, { useState, useEffect } from 'react';
import { HealthTip } from '../types';
import { tts } from '../services/ttsService';
import { audio } from '../services/audioService';
import { Volume2, Sparkles, RefreshCw, Heart, Apple, Droplets, Smile, BedDouble, Activity } from 'lucide-react';

const HEALTH_TIPS: HealthTip[] = [
  {
    id: 'tip-1',
    title: 'Água é Super Poder!',
    text: 'Beba bastante água fresca durante o dia! A água deixa seu cérebro espertinho, dá energia para brincar e limpa o corpinho por dentro!',
    category: 'water',
    emoji: '💧',
    author: 'Enfermeira Mel'
  },
  {
    id: 'tip-2',
    title: 'O Arco-Íris no Prato!',
    text: 'Tente colocar muitas cores no seu prato no almoço: vermelho do tomate, verde do brócolis e laranja da cenoura. Quanto mais colorido, mais forte você fica!',
    category: 'nutrition',
    emoji: '🥗',
    author: 'Tia Mel'
  },
  {
    id: 'tip-3',
    title: 'Sorriso de Campeão!',
    text: 'Escove os dentes fazendo bolinhas na frente e trenzinho no fundo por dois minutinhos. Dente limpinho não deixa a dona cárie fazer morada!',
    category: 'teeth',
    emoji: '🦷',
    author: 'Tia Mel'
  },
  {
    id: 'tip-4',
    title: 'Mãozinhas Sempre Limpas!',
    text: 'Lave as mãos com bastante sabão antes de comer e depois de ir ao banheiro! Esfregue entre os dedinhos enquanto canta parabéns pra você!',
    category: 'hygiene',
    emoji: '🧼',
    author: 'Professora Clara'
  },
  {
    id: 'tip-5',
    title: 'Hora do Sono Mágico!',
    text: 'Dormir cedo faz você crescer e ter sonhos lindos! Desligue as telinhas antes de deitar para descansar seus olhinhos e acordar pronto para a aventura!',
    category: 'sleep',
    emoji: '🌙',
    author: 'Amiguinho Rafa'
  },
  {
    id: 'tip-6',
    title: 'Corpinho em Movimento!',
    text: 'Pular corda, dançar e correr no quintal fortalecem o coração e deixam os ossinhos fortes. Brincar ao ar livre é pura saúde e alegria!',
    category: 'activity',
    emoji: '🏃‍♂️',
    author: 'Amiguinho Rafa'
  },
  {
    id: 'tip-7',
    title: 'Frutinha Docinha!',
    text: 'Quando der aquela vontade de um docinho, escolha uma banana, melancia ou uva! Frutas têm vitaminas especiais que protegem você de resfriados!',
    category: 'nutrition',
    emoji: '🍓',
    author: 'Tia Mel'
  }
];

export const HealthTipOfTheDay: React.FC = () => {
  // Use day of year or random tip
  const [tipIndex, setTipIndex] = useState(() => {
    const today = new Date().getDate();
    return today % HEALTH_TIPS.length;
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const currentTip = HEALTH_TIPS[tipIndex];

  useEffect(() => {
    const unsub = tts.subscribeState((speaking) => {
      setIsPlaying(speaking);
    });
    return unsub;
  }, []);

  const handleListenTip = () => {
    audio.playBubblePop();
    const narratorName = tts.getVoiceName();
    const fullText = `Dica de Saúde do Dia com a ${narratorName}: ${currentTip.title}! ${currentTip.text}`;
    tts.speak(fullText, { forceServer: true });
  };

  const handleNextTip = () => {
    audio.playBubblePop();
    tts.stop();
    setTipIndex((prev) => (prev + 1) % HEALTH_TIPS.length);
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-600 rounded-3xl p-5 sm:p-6 text-white shadow-xl border-4 border-emerald-200">
      {/* Decorative background glow */}
      <div className="absolute -top-12 -right-12 w-40 h-40 bg-white/15 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-emerald-300/20 rounded-full blur-xl pointer-events-none" />

      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Left: Tip badge and text */}
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl shadow-inner shrink-0 border border-white/30 transform hover:scale-105 transition">
            {currentTip.emoji}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/25 text-[11px] font-black uppercase tracking-wider text-emerald-100 backdrop-blur-xs">
                <Sparkles size={12} className="text-amber-300" />
                Dica de Saúde do Dia
              </span>
              <span className="text-[11px] font-medium text-emerald-100 opacity-90 hidden sm:inline">
                · Dica {tipIndex + 1} de {HEALTH_TIPS.length}
              </span>
            </div>

            <h3 className="text-lg sm:text-xl font-black text-white tracking-tight leading-snug">
              {currentTip.title}
            </h3>

            <p className="text-xs sm:text-sm text-emerald-50 font-medium mt-1 leading-relaxed line-clamp-2 sm:line-clamp-none">
              {currentTip.text}
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
          <button
            onClick={handleListenTip}
            className={`py-3 px-4 sm:px-5 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg transition transform active:scale-95 ${
              isPlaying
                ? 'bg-amber-400 text-slate-900 ring-4 ring-amber-300/50 animate-pulse'
                : 'bg-white text-emerald-800 hover:bg-emerald-50 hover:shadow-xl'
            }`}
          >
            <Volume2 size={18} className={isPlaying ? 'animate-bounce text-slate-900' : 'text-emerald-600'} />
            <span>{isPlaying ? 'Ouvindo...' : `Ouvir com ${tts.getVoiceName()}`}</span>
          </button>

          <button
            onClick={handleNextTip}
            title="Ver outra dica divertida"
            className="p-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white backdrop-blur-md border border-white/20 transition transform active:scale-95"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

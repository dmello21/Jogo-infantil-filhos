import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { audio } from '../../services/audioService';
import { tts } from '../../services/ttsService';
import { storage } from '../../services/storageService';
import { AudioNarrator } from '../AudioNarrator';
import { Sparkles, RotateCcw, Droplets, ShieldCheck, CheckCircle2, ArrowLeft, ArrowRight, ListFilter, X } from 'lucide-react';
import { NarratedHelpButton } from '../NarratedHelpButton';
import { CelebrationModal } from '../CelebrationModal';

interface Germ {
  id: number;
  x: number;
  y: number;
  color: string;
  name: string;
  popped: boolean;
  emoji: string;
}

interface HandWashPhase {
  id: number;
  title: string;
  themeEmoji: string;
  scenario: string;
  germCount: number;
}

const HAND_PHASES: HandWashPhase[] = [
  { id: 1, title: 'Fase 1: Lavar Após Brincar na Terra', themeEmoji: '🪴', scenario: 'Mãozinhas cheias de terrinha do jardim! Água e sabão nelas!', germCount: 4 },
  { id: 2, title: 'Fase 2: Antes do Lanche Gostoso', themeEmoji: '🥪', scenario: 'Antes de comer o sanduíche, mãos 100% limpinhas!', germCount: 4 },
  { id: 3, title: 'Fase 3: Após o Recreio no Parquinho', themeEmoji: '🛝', scenario: 'Brincamos no balanço e escorregador, hora da espuma!', germCount: 5 },
  { id: 4, title: 'Fase 4: Depois de Espirrar ou Tossir', themeEmoji: '🤧', scenario: 'Usou o lencinho? Agora água e sabão para mandar vírus embora!', germCount: 5 },
  { id: 5, title: 'Fase 5: Após Brincar com o Cachorrinho', themeEmoji: '🐶', scenario: 'Fez carinho no pet? Mãozinha limpa para não ter bactérias!', germCount: 4 },
  { id: 6, title: 'Fase 6: Depois de Pintar com Guache', themeEmoji: '🎨', scenario: 'Dedinhos coloridos de tinta! Muita espuma para tirar tudo!', germCount: 6 },
  { id: 7, title: 'Fase 7: Chegando da Rua em Casa', themeEmoji: '🏡', scenario: 'Regra de ouro: chegou da rua, corre para a pia!', germCount: 5 },
  { id: 8, title: 'Fase 8: Antes do Almoço em Família', themeEmoji: '🍽️', scenario: 'Mesa posta! Mão limpa para segurar o garfinho!', germCount: 4 },
  { id: 9, title: 'Fase 9: Depois de Usar o Banheiro', themeEmoji: '🚽', scenario: 'Hábito campeão indispensável de todos os dias!', germCount: 6 },
  { id: 10, title: 'Fase 10: Após Andar de Bicicletinha', themeEmoji: '🚲', scenario: 'Segurou o guidão na praça? Vamos borbulhar o sabão!', germCount: 5 },
  { id: 11, title: 'Fase 11: Depois de Mexer com Massinha', themeEmoji: '🧸', scenario: 'Massinha colorida deixa resíduos nos dedinhos!', germCount: 5 },
  { id: 12, title: 'Fase 12: Lavar Antes de Tomar Frutinha', themeEmoji: '🍎', scenario: 'Segurar a maçã com mãos imaculadas!', germCount: 4 },
  { id: 13, title: 'Fase 13: Após o Jogo de Futebol na Grama', themeEmoji: '⚽', scenario: 'Correu atrás da bola e tocou na grama!', germCount: 6 },
  { id: 14, title: 'Fase 14: Depois de Montar Blocos de Montar', themeEmoji: '🧱', scenario: 'Brinquedos compartilhados exigem mãozinhas cheirosas!', germCount: 5 },
  { id: 15, title: 'Fase 15: Antes de Dormir no Quarto', themeEmoji: '🌙', scenario: 'Dormir limpinho para ter os sonhos mais doces!', germCount: 4 },
  { id: 16, title: 'Fase 16: Após a Praia e Castelo de Areia', themeEmoji: '🏖️', scenario: 'Areia da praia esconde micróbios invisíveis!', germCount: 6 },
  { id: 17, title: 'Fase 17: Depois de Visitar o Dentista', themeEmoji: '🦷', scenario: 'Higiene bucal e das mãos andam sempre juntas!', germCount: 4 },
  { id: 18, title: 'Fase 18: Após Trocar de Roupa', themeEmoji: '👕', scenario: 'Roupa nova e mãozinhas frescas!', germCount: 4 },
  { id: 19, title: 'Fase 19: Depois de Brincar com o Gatinho', themeEmoji: '🐱', scenario: 'Pelinhos e patinhas do gato pedem água e sabão!', germCount: 5 },
  { id: 20, title: 'Fase 20: Antes de Cozinhar com a Mamãe', themeEmoji: '👩‍🍳', scenario: 'Pequeno chef lava as mãos antes de mexer na massa!', germCount: 5 },
  { id: 21, title: 'Fase 21: Desafio das 6 Super Bactérias', themeEmoji: '🦠', scenario: 'Bactérias gigantes tentam invadir! Use seu superpoder!', germCount: 6 },
  { id: 22, title: 'Fase 22: Espuma Mágica de Morango', themeEmoji: '🍓', scenario: 'Sabonete com cheirinho doce de fruta!', germCount: 5 },
  { id: 23, title: 'Fase 23: Secando Entre os Dedinhos', themeEmoji: '🧖', scenario: 'Secar bem com a toalha evita fungos e frieiras!', germCount: 5 },
  { id: 24, title: 'Fase 24: Lição da Enfermeira Mel', themeEmoji: '👩‍⚕️', scenario: 'A técnica correta dos 20 segundos de cantiga!', germCount: 6 },
  { id: 25, title: 'Fase 25: Guardião Supremo da Espuma', themeEmoji: '🏆', scenario: 'Você se tornou o herói mestre da higiene mundial!', germCount: 6 },
];

export const HandWashGame: React.FC = () => {
  const [currentPhaseIdx, setCurrentPhaseIdx] = useState(0);
  const currentPhase = HAND_PHASES[currentPhaseIdx] || HAND_PHASES[0];

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1); // 1: água, 2: sabão, 3: esfregar/estourar, 4: secar
  const [germs, setGerms] = useState<Germ[]>([]);
  const [foamLevel, setFoamLevel] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showPhaseModal, setShowPhaseModal] = useState(false);

  useEffect(() => {
    loadPhase(currentPhaseIdx);
  }, [currentPhaseIdx]);

  const loadPhase = (idx: number) => {
    const phase = HAND_PHASES[idx] || HAND_PHASES[0];
    setStep(1);
    setFoamLevel(0);
    setIsCompleted(false);

    // Generate germs
    const names = ['Gripito', 'Sujeirinha', 'Poeirito', 'Bacterinha', 'Micróbio Rex', 'Gordurito'];
    const emojis = ['🦠', '👾', '🪱', '🐛', '🦠', '🤧'];
    const colors = ['text-purple-600', 'text-emerald-600', 'text-amber-600', 'text-rose-600', 'text-indigo-600', 'text-teal-600'];
    const positions = [
      { x: 28, y: 38 },
      { x: 38, y: 55 },
      { x: 25, y: 70 },
      { x: 72, y: 38 },
      { x: 62, y: 55 },
      { x: 75, y: 70 },
    ];

    const generatedGerms: Germ[] = Array.from({ length: phase.germCount }).map((_, i) => ({
      id: i + 1,
      x: positions[i % positions.length].x,
      y: positions[i % positions.length].y,
      color: colors[i % colors.length],
      name: names[i % names.length],
      emoji: emojis[i % emojis.length],
      popped: false,
    }));

    setGerms(generatedGerms);
    tts.speak(`${phase.title}! ${phase.scenario} Primeiro, abra a torneira para molhar com água pura!`);
  };

  const handleStepWater = () => {
    audio.playBrushSwish();
    setStep(2);
    tts.speak('Muito bem! Mãos molhadinhas. Agora aperte no sabonete para fazer muita espuma cheirosa!');
  };

  const handleStepSoap = () => {
    audio.playBubblePop();
    const nextFoam = foamLevel + 35;
    setFoamLevel(nextFoam);
    if (nextFoam >= 60) {
      setStep(3);
      tts.speak('Olha quanta espuminha! Agora esfregue e estoure todos os micróbios com o dedinho!');
    } else {
      tts.speak('Mais um pouquinho de sabão!');
    }
  };

  const handlePopGerm = (germId: number) => {
    const germ = germs.find(g => g.id === germId);
    if (!germ || germ.popped) return;

    audio.playBubblePop();
    const updated = germs.map(g => (g.id === germId ? { ...g, popped: true } : g));
    setGerms(updated);

    const remaining = updated.filter(g => !g.popped).length;
    if (remaining === 0) {
      setStep(4);
      audio.playChime();
      tts.speak('Parabéns! Todos os micróbios sumiram! Agora pegue a toalha fofinha para secar bem!');
    }
  };

  const handleStepDry = () => {
    audio.playBrushSwish();
    setIsCompleted(true);
    storage.recordActivityCompleted('hands');
    storage.unlockSticker('hand_clean');
    tts.speak(
      `Incrível! Você concluiu a ${currentPhase.title}! Mãos limpíssimas, perfumadas e protegidas contra qualquer bichinho!`
    );
  };

  const handleNextPhase = () => {
    const next = (currentPhaseIdx + 1) % HAND_PHASES.length;
    setCurrentPhaseIdx(next);
  };

  const handlePrevPhase = () => {
    const prev = currentPhaseIdx > 0 ? currentPhaseIdx - 1 : HAND_PHASES.length - 1;
    setCurrentPhaseIdx(prev);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg border-3 border-teal-300 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-black text-teal-950">
              Lavar as Mãozinhas com Sabão 🧼
            </h2>
            <NarratedHelpButton
              title="Super-Herói da Higiene"
              explanation="Siga os 4 passos: molhe com água, aperte o sabonete para fazer espuma, estoure todos os micróbios e seque bem com a toalha!"
            />
          </div>
          <p className="text-xs sm:text-sm font-semibold text-teal-700 mt-1">
            25 Fases de higiene e proteção para derrotar qualquer bactéria!
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPhaseModal(true)}
            className="p-2.5 rounded-2xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-xs flex items-center gap-1.5 border border-teal-200 transition"
          >
            <ListFilter size={16} />
            <span>25 Fases</span>
          </button>

          <button
            onClick={() => loadPhase(currentPhaseIdx)}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition"
          >
            <RotateCcw size={16} />
            <span>Recomeçar</span>
          </button>
        </div>
      </div>

      {/* Phase Navigator Banner */}
      <div className="bg-white/90 rounded-2xl p-3 border border-teal-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-teal-500 text-white font-black text-sm flex items-center justify-center shadow-sm">
            {currentPhase.id}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg">{currentPhase.themeEmoji}</span>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight">
                {currentPhase.title}
              </h3>
            </div>
            <p className="text-[11px] text-teal-700 font-semibold">{currentPhase.scenario}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevPhase}
            className="py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-teal-50 text-slate-700 font-bold text-xs border border-slate-200"
          >
            ◀ Anterior
          </button>

          <div className="bg-teal-100 px-3 py-1 rounded-xl text-center">
            <span className="text-xs font-black text-teal-900">Passo {step} de 4</span>
          </div>

          <button
            onClick={handleNextPhase}
            className="py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-teal-50 text-slate-700 font-bold text-xs border border-slate-200"
          >
            Próxima ▶
          </button>
        </div>
      </div>

      {/* 4 Steps Indicator Bar */}
      <div className="grid grid-cols-4 gap-2 bg-white rounded-2xl p-2.5 shadow-md border-2 border-teal-100">
        {[
          { num: 1, label: '1. Água', icon: '💧' },
          { num: 2, label: '2. Sabão', icon: '🧼' },
          { num: 3, label: '3. Esfregar', icon: '🫧' },
          { num: 4, label: '4. Secar', icon: '🧖' },
        ].map(s => (
          <div
            key={s.num}
            className={`py-2 px-1 rounded-xl text-center text-xs font-bold transition flex flex-col sm:flex-row items-center justify-center gap-1 ${
              step === s.num
                ? 'bg-teal-500 text-white shadow-md ring-2 ring-teal-200 font-black'
                : step > s.num
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-slate-50 text-slate-400'
            }`}
          >
            <span>{s.icon}</span>
            <span className="text-[11px] sm:text-xs">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Handwashing Stage */}
      <div className="bg-gradient-to-br from-sky-50 to-teal-50 rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-teal-200 flex flex-col items-center justify-center relative overflow-hidden min-h-[380px]">
        {/* Hands Container */}
        <div className="relative w-72 h-64 sm:w-88 sm:h-72 bg-amber-50 rounded-[3rem] border-4 border-amber-200 shadow-xl flex items-center justify-around p-4">
          {/* Left Hand Silhouette */}
          <div className="w-28 h-48 bg-amber-200/80 rounded-3xl border-3 border-amber-300 relative flex items-center justify-center shadow-inner">
            <span className="text-4xl select-none">🖐️</span>
          </div>

          {/* Right Hand Silhouette */}
          <div className="w-28 h-48 bg-amber-200/80 rounded-3xl border-3 border-amber-300 relative flex items-center justify-center shadow-inner">
            <span className="text-4xl select-none scale-x-[-1]">🖐️</span>
          </div>

          {/* Foam Overlay when soap applied */}
          {foamLevel > 0 && (
            <div
              className="absolute inset-0 bg-white/70 backdrop-blur-[2px] rounded-[3rem] pointer-events-none flex items-center justify-center transition-all duration-500"
              style={{ opacity: foamLevel / 100 }}
            >
              <span className="text-5xl animate-bounce">🫧 🫧 🫧</span>
            </div>
          )}

          {/* Interactive Germs */}
          {step === 3 &&
            germs.map(germ => {
              if (germ.popped) return null;
              return (
                <button
                  key={germ.id}
                  onClick={() => handlePopGerm(germ.id)}
                  style={{ left: `${germ.x}%`, top: `${germ.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/95 border-2 border-rose-300 shadow-lg flex flex-col items-center justify-center transition transform hover:scale-125 active:scale-90 animate-bounce cursor-pointer z-20"
                >
                  <span className="text-2xl">{germ.emoji}</span>
                  <span className="text-[8px] font-black text-rose-700 leading-none">{germ.name}</span>
                </button>
              );
            })}
        </div>

        {/* Step Action Buttons */}
        <div className="mt-6 flex flex-wrap justify-center gap-3 w-full max-w-md">
          {step === 1 && (
            <button
              onClick={handleStepWater}
              className="w-full py-4 px-6 rounded-2xl bg-sky-500 hover:bg-sky-600 active:scale-95 text-white font-black text-base shadow-lg transition flex items-center justify-center gap-2 border-2 border-sky-400"
            >
              <Droplets size={24} />
              <span>Abrir Torneira e Molhar as Mãos 💧</span>
            </button>
          )}

          {step === 2 && (
            <button
              onClick={handleStepSoap}
              className="w-full py-4 px-6 rounded-2xl bg-teal-500 hover:bg-teal-600 active:scale-95 text-white font-black text-base shadow-lg transition flex items-center justify-center gap-2 border-2 border-teal-400"
            >
              <Sparkles size={24} />
              <span>Apertar Sabonete e Fazer Espuma 🧼</span>
            </button>
          )}

          {step === 3 && (
            <div className="w-full text-center bg-teal-100 text-teal-900 py-3 px-4 rounded-2xl font-black text-sm">
              Toque nos {germs.filter(g => !g.popped).length} monstrinhos da sujeira para estourá-los!
            </div>
          )}

          {step === 4 && (
            <button
              onClick={handleStepDry}
              className="w-full py-4 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-black text-base shadow-lg transition flex items-center justify-center gap-2 border-2 border-emerald-400"
            >
              <CheckCircle2 size={24} />
              <span>Secar Mãozinhas na Toalha Macia 🧖</span>
            </button>
          )}
        </div>
      </div>

      {/* 25 Phases Modal */}
      {showPhaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border-4 border-teal-300 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-teal-900">
                <ShieldCheck size={24} />
                <h3 className="text-xl font-black">25 Fases da Higiene das Mãos</h3>
              </div>
              <button
                onClick={() => setShowPhaseModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 p-1">
              {HAND_PHASES.map((p, idx) => {
                const isCurrent = currentPhaseIdx === idx;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setCurrentPhaseIdx(idx);
                      setShowPhaseModal(false);
                    }}
                    className={`p-3 rounded-2xl border-2 text-left transition flex items-center gap-2.5 ${
                      isCurrent
                        ? 'border-teal-500 bg-teal-50 font-bold'
                        : 'border-slate-200 hover:border-teal-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-2xl">{p.themeEmoji}</span>
                    <div className="truncate">
                      <span className="block text-xs font-black truncate">{p.title}</span>
                      <span className="text-[10px] text-slate-500">{p.germCount} micróbios</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowPhaseModal(false)}
                className="py-2 px-5 rounded-xl bg-teal-500 text-white font-bold text-xs shadow-md"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory Celebration Modal */}
      <CelebrationModal
        isOpen={isCompleted}
        title="Mãos Limpas e Protegidas! 🧼✨"
        subtitle={`Você concluiu com perfeição a ${currentPhase.title}! Nenhum micróbio sobrou para contar história!`}
        badgeEmoji="🧼"
        starsEarned={3}
        onPlayAgain={() => loadPhase(currentPhaseIdx)}
        onContinue={handleNextPhase}
      />
    </div>
  );
};

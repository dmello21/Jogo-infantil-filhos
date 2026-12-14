import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { storage } from '../services/storageService';
import { tts } from '../services/ttsService';
import { audio } from '../services/audioService';
import { X, CheckCircle2, Sparkles, Star, Trophy, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

interface DailyChallengesModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProfile: UserProfile;
  onRewardClaimed: () => void;
}

interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  emoji: string;
  rewardStars: number;
}

const DAILY_CHALLENGES: ChallengeItem[] = [
  {
    id: 'challenge_water',
    title: 'Beber 3 Copos de Água 💧',
    description: 'Mantenha seu corpinho hidratado e cheio de energia o dia todo!',
    emoji: '🥤',
    rewardStars: 5,
  },
  {
    id: 'challenge_hands',
    title: 'Lavar as Mãozinhas 🧼',
    description: 'Lave bem as mãos com água e sabão antes das refeições.',
    emoji: '🧼',
    rewardStars: 5,
  },
  {
    id: 'challenge_teeth',
    title: 'Escovar os Dentinhos 🦷',
    description: 'Escove os dentes após acordar e depois de comer para ter um sorriso brilhante.',
    emoji: '🪥',
    rewardStars: 5,
  },
  {
    id: 'challenge_fruit',
    title: 'Comer uma Frutinha 🍎',
    description: 'Saboreie uma fruta deliciosa e colorida no seu lanche.',
    emoji: '🍓',
    rewardStars: 5,
  },
];

export const DailyChallengesModal: React.FC<DailyChallengesModalProps> = ({
  isOpen,
  onClose,
  activeProfile,
  onRewardClaimed,
}) => {
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const todayKey = `saude_kids_daily_challenges_${activeProfile.id}_${new Date().toDateString()}`;
      const saved = localStorage.getItem(todayKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (isOpen) {
      tts.speak(`Olá, ${activeProfile.name}! Vamos conferir os Desafios Diários de Saúde de hoje e ganhar estrelinhas?`);
    }
  }, [isOpen, activeProfile.name]);

  if (!isOpen) return null;

  const handleCompleteChallenge = (challenge: ChallengeItem) => {
    if (completedIds.includes(challenge.id)) return;

    audio.playVictoryFanfare();
    try {
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    } catch {}

    const nextCompleted = [...completedIds, challenge.id];
    setCompletedIds(nextCompleted);

    try {
      const todayKey = `saude_kids_daily_challenges_${activeProfile.id}_${new Date().toDateString()}`;
      localStorage.setItem(todayKey, JSON.stringify(nextCompleted));
    } catch {}

    storage.addStar(challenge.rewardStars);
    onRewardClaimed();

    tts.speak(`Parabéns, ${activeProfile.name}! Você completou o desafio ${challenge.title} e ganhou ${challenge.rewardStars} estrelinhas!`);
  };

  const allCompleted = completedIds.length === DAILY_CHALLENGES.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border-4 border-emerald-300 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-emerald-800">
            <Trophy size={28} className="text-amber-500 animate-bounce" />
            <h3 className="text-xl sm:text-2xl font-black">Desafios Diários de Saúde</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X size={24} />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 mb-5 font-medium leading-relaxed">
          Complete as missões de hoje para cuidar da saúde, ganhar XP e encher seu álbum de figurinhas com estrelas!
        </p>

        {/* Progress Bar */}
        <div className="mb-6 p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between gap-4">
          <div>
            <span className="text-xs font-black uppercase text-emerald-800 tracking-wider">
              Progresso de Hoje: {completedIds.length} / {DAILY_CHALLENGES.length} Concluídos
            </span>
            <div className="w-full bg-emerald-200/60 rounded-full h-3 mt-2 overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${(completedIds.length / DAILY_CHALLENGES.length) * 100}%` }}
              />
            </div>
          </div>
          {allCompleted && (
            <div className="flex items-center gap-1 bg-amber-400 text-amber-950 font-black text-xs px-3 py-2 rounded-xl shrink-0 shadow-sm animate-bounce">
              <Award size={16} />
              <span>BÔNUS MÁXIMO!</span>
            </div>
          )}
        </div>

        {/* Challenges List */}
        <div className="space-y-3 mb-6">
          {DAILY_CHALLENGES.map(ch => {
            const isDone = completedIds.includes(ch.id);
            return (
              <div
                key={ch.id}
                className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-4 transition-all ${
                  isDone
                    ? 'bg-emerald-50/80 border-emerald-300 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-emerald-200'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="text-3xl p-2 bg-slate-100 rounded-2xl shrink-0 shadow-inner">{ch.emoji}</span>
                  <div className="min-w-0">
                    <h4 className="font-black text-slate-900 text-sm sm:text-base">{ch.title}</h4>
                    <p className="text-xs text-slate-600 mt-0.5 leading-snug">{ch.description}</p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 mt-1">
                      <Star size={12} fill="currentColor" /> Recompensa: +{ch.rewardStars} Estrelas
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleCompleteChallenge(ch)}
                  disabled={isDone}
                  className={`py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm shrink-0 transition flex items-center gap-1.5 shadow-sm ${
                    isDone
                      ? 'bg-emerald-600 text-white cursor-default'
                      : 'bg-amber-500 hover:bg-amber-600 text-white transform active:scale-95'
                  }`}
                >
                  {isDone ? (
                    <>
                      <CheckCircle2 size={16} />
                      <span>Feito! ✓</span>
                    </>
                  ) : (
                    <span>Concluir (+{ch.rewardStars} ⭐)</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <button
          onClick={onClose}
          className="w-full py-3.5 px-4 rounded-2xl font-black text-white bg-emerald-600 hover:bg-emerald-700 shadow-md text-sm transition"
        >
          Voltar aos Jogos 🚀
        </button>
      </div>
    </div>
  );
};

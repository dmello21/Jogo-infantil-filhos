import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { audio } from '../../services/audioService';
import { tts } from '../../services/ttsService';
import { storage } from '../../services/storageService';
import { AudioNarrator } from '../AudioNarrator';
import { Sparkles, RotateCcw, Award, CheckCircle, Clock, ArrowLeft, ArrowRight, ListFilter, X } from 'lucide-react';
import { ASSETS } from '../../assets/images';
import { NarratedHelpButton } from '../NarratedHelpButton';
import { CelebrationModal } from '../CelebrationModal';

interface ToothSpot {
  id: number;
  toothIndex: number;
  type: 'candy' | 'veggie' | 'plaque';
  clean: boolean;
  x: number;
  y: number;
}

interface TeethPhase {
  id: number;
  title: string;
  patientEmoji: string;
  patientName: string;
  tip: string;
  spotConfigs: Array<{ toothIndex: number; type: 'candy' | 'veggie' | 'plaque'; x: number; y: number }>;
}

const TEETH_PHASES: TeethPhase[] = [
  {
    id: 1,
    title: 'Fase 1: Escovação da Manhã',
    patientEmoji: '🦷',
    patientName: 'Dentinho Mel',
    tip: 'Escove a sujeirinha da noite para acordar com um sorriso brilhante!',
    spotConfigs: [
      { toothIndex: 1, type: 'plaque', x: 38, y: 32 },
      { toothIndex: 2, type: 'candy', x: 62, y: 32 },
      { toothIndex: 5, type: 'plaque', x: 42, y: 68 },
      { toothIndex: 6, type: 'veggie', x: 58, y: 68 },
    ],
  },
  {
    id: 2,
    title: 'Fase 2: Dentes Superiores',
    patientEmoji: '✨',
    patientName: 'Arco de Cima',
    tip: 'Passe a escova em cima com movimentos circulares suaves!',
    spotConfigs: [
      { toothIndex: 0, type: 'candy', x: 22, y: 35 },
      { toothIndex: 1, type: 'plaque', x: 38, y: 32 },
      { toothIndex: 2, type: 'veggie', x: 62, y: 32 },
      { toothIndex: 3, type: 'candy', x: 78, y: 35 },
      { toothIndex: 5, type: 'plaque', x: 42, y: 68 },
    ],
  },
  {
    id: 3,
    title: 'Fase 3: Dentes Inferiores',
    patientEmoji: '🫧',
    patientName: 'Arco de Baixo',
    tip: 'Limpe a parte de baixo com bastante espuminha!',
    spotConfigs: [
      { toothIndex: 4, type: 'plaque', x: 25, y: 65 },
      { toothIndex: 5, type: 'veggie', x: 42, y: 68 },
      { toothIndex: 6, type: 'candy', x: 58, y: 68 },
      { toothIndex: 7, type: 'plaque', x: 75, y: 65 },
      { toothIndex: 1, type: 'plaque', x: 38, y: 32 },
    ],
  },
  {
    id: 4,
    title: 'Fase 4: Molares Mastigadores',
    patientEmoji: '🦷',
    patientName: 'Dentes do Fundo',
    tip: 'Escove os dentes do fundo onde a comidinha mais se esconde!',
    spotConfigs: [
      { toothIndex: 0, type: 'candy', x: 22, y: 35 },
      { toothIndex: 3, type: 'candy', x: 78, y: 35 },
      { toothIndex: 4, type: 'plaque', x: 25, y: 65 },
      { toothIndex: 7, type: 'plaque', x: 75, y: 65 },
      { toothIndex: 2, type: 'veggie', x: 62, y: 32 },
      { toothIndex: 6, type: 'candy', x: 58, y: 68 },
    ],
  },
  {
    id: 5,
    title: 'Fase 5: Dentinho do Leãozinho Rei',
    patientEmoji: '🦁',
    patientName: 'Leãozinho Léo',
    tip: 'O rei da floresta adora dentes afiados e branquinhos!',
    spotConfigs: [
      { toothIndex: 0, type: 'candy', x: 22, y: 35 },
      { toothIndex: 1, type: 'plaque', x: 38, y: 32 },
      { toothIndex: 2, type: 'veggie', x: 62, y: 32 },
      { toothIndex: 5, type: 'plaque', x: 42, y: 68 },
      { toothIndex: 6, type: 'candy', x: 58, y: 68 },
    ],
  },
  {
    id: 6,
    title: 'Fase 6: Dente do Dinossauro Dino',
    patientEmoji: '🦖',
    patientName: 'Dino Rex',
    tip: 'Escovação pré-histórica para o dinossauro sorrir!',
    spotConfigs: [
      { toothIndex: 1, type: 'plaque', x: 38, y: 32 },
      { toothIndex: 3, type: 'candy', x: 78, y: 35 },
      { toothIndex: 4, type: 'plaque', x: 25, y: 65 },
      { toothIndex: 6, type: 'candy', x: 58, y: 68 },
      { toothIndex: 7, type: 'plaque', x: 75, y: 65 },
      { toothIndex: 2, type: 'veggie', x: 62, y: 32 },
    ],
  },
  {
    id: 7,
    title: 'Fase 7: Dente do Ursinho Teddy',
    patientEmoji: '🐻',
    patientName: 'Ursinho Teddy',
    tip: 'Ursinho comeu mel e agora quer dentes limpinhos!',
    spotConfigs: [
      { toothIndex: 0, type: 'candy', x: 22, y: 35 },
      { toothIndex: 2, type: 'candy', x: 62, y: 32 },
      { toothIndex: 5, type: 'plaque', x: 42, y: 68 },
      { toothIndex: 7, type: 'plaque', x: 75, y: 65 },
    ],
  },
  {
    id: 8,
    title: 'Fase 8: Dente da Princesa Encantada',
    patientEmoji: '👑',
    patientName: 'Princesa Sofia',
    tip: 'Um sorriso digno de castelo real com brilho radiante!',
    spotConfigs: [
      { toothIndex: 0, type: 'plaque', x: 22, y: 35 },
      { toothIndex: 1, type: 'veggie', x: 38, y: 32 },
      { toothIndex: 2, type: 'candy', x: 62, y: 32 },
      { toothIndex: 3, type: 'plaque', x: 78, y: 35 },
      { toothIndex: 5, type: 'veggie', x: 42, y: 68 },
    ],
  },
  {
    id: 9,
    title: 'Fase 9: Dente do Coelhinho Saltitante',
    patientEmoji: '🐰',
    patientName: 'Coelhinho Zazá',
    tip: 'Comeu muita cenoura e agora vai deixar os dentões perfeitos!',
    spotConfigs: [
      { toothIndex: 1, type: 'veggie', x: 38, y: 32 },
      { toothIndex: 2, type: 'veggie', x: 62, y: 32 },
      { toothIndex: 4, type: 'plaque', x: 25, y: 65 },
      { toothIndex: 7, type: 'plaque', x: 75, y: 65 },
    ],
  },
  {
    id: 10,
    title: 'Fase 10: Fio Dental Entre os Dentes',
    patientEmoji: '🧵',
    patientName: 'Dra. Fio Dental',
    tip: 'Use o fio dental para tirar o que a escova não pega!',
    spotConfigs: [
      { toothIndex: 0, type: 'plaque', x: 22, y: 35 },
      { toothIndex: 1, type: 'plaque', x: 38, y: 32 },
      { toothIndex: 2, type: 'plaque', x: 62, y: 32 },
      { toothIndex: 3, type: 'plaque', x: 78, y: 35 },
      { toothIndex: 4, type: 'plaque', x: 25, y: 65 },
      { toothIndex: 5, type: 'plaque', x: 42, y: 68 },
    ],
  },
  {
    id: 11,
    title: 'Fase 11: Limpeza da Língua Rosinha',
    patientEmoji: '👅',
    patientName: 'Língua Saudável',
    tip: 'Limpar a língua deixa o hálito fresquinho como menta!',
    spotConfigs: [
      { toothIndex: 1, type: 'plaque', x: 38, y: 32 },
      { toothIndex: 2, type: 'plaque', x: 62, y: 32 },
      { toothIndex: 5, type: 'plaque', x: 42, y: 68 },
      { toothIndex: 6, type: 'plaque', x: 58, y: 68 },
    ],
  },
  {
    id: 12,
    title: 'Fase 12: Enxágue com Água Pura',
    patientEmoji: '💧',
    patientName: 'Gotinha Limpa',
    tip: 'Enxágue bem a boquinha com água limpinha!',
    spotConfigs: [
      { toothIndex: 0, type: 'candy', x: 22, y: 35 },
      { toothIndex: 3, type: 'candy', x: 78, y: 35 },
      { toothIndex: 4, type: 'veggie', x: 25, y: 65 },
      { toothIndex: 7, type: 'veggie', x: 75, y: 65 },
    ],
  },
  {
    id: 13,
    title: 'Fase 13: Dente do Tubarãozinho Amigo',
    patientEmoji: '🦈',
    patientName: 'Tubarão Tubi',
    tip: 'Muitos dentinhos brancos embaixo do mar!',
    spotConfigs: [
      { toothIndex: 0, type: 'plaque', x: 22, y: 35 },
      { toothIndex: 1, type: 'candy', x: 38, y: 32 },
      { toothIndex: 2, type: 'veggie', x: 62, y: 32 },
      { toothIndex: 3, type: 'plaque', x: 78, y: 35 },
      { toothIndex: 6, type: 'candy', x: 58, y: 68 },
      { toothIndex: 7, type: 'plaque', x: 75, y: 65 },
    ],
  },
  {
    id: 14,
    title: 'Fase 14: Dente do Astronauta no Espaço',
    patientEmoji: '🚀',
    patientName: 'Astronauta Leo',
    tip: 'Na estação espacial, a escovação é supersônica!',
    spotConfigs: [
      { toothIndex: 1, type: 'candy', x: 38, y: 32 },
      { toothIndex: 2, type: 'candy', x: 62, y: 32 },
      { toothIndex: 4, type: 'plaque', x: 25, y: 65 },
      { toothIndex: 5, type: 'veggie', x: 42, y: 68 },
      { toothIndex: 7, type: 'plaque', x: 75, y: 65 },
    ],
  },
  {
    id: 15,
    title: 'Fase 15: Dente do Panda Alegre',
    patientEmoji: '🐼',
    patientName: 'Panda Pompom',
    tip: 'Depois de comer folhinhas de bambu, hora de escovar!',
    spotConfigs: [
      { toothIndex: 0, type: 'veggie', x: 22, y: 35 },
      { toothIndex: 3, type: 'veggie', x: 78, y: 35 },
      { toothIndex: 5, type: 'veggie', x: 42, y: 68 },
      { toothIndex: 6, type: 'plaque', x: 58, y: 68 },
    ],
  },
  {
    id: 16,
    title: 'Fase 16: Dente do Cachorrinho Bob',
    patientEmoji: '🐶',
    patientName: 'Cãozinho Bob',
    tip: 'Cachorrinho feliz não deixa sujeira no sorriso!',
    spotConfigs: [
      { toothIndex: 1, type: 'candy', x: 38, y: 32 },
      { toothIndex: 3, type: 'plaque', x: 78, y: 35 },
      { toothIndex: 4, type: 'plaque', x: 25, y: 65 },
      { toothIndex: 6, type: 'candy', x: 58, y: 68 },
    ],
  },
  {
    id: 17,
    title: 'Fase 17: Dente da Gatinha Mel',
    patientEmoji: '🐱',
    patientName: 'Gatinha Mel',
    tip: 'Miau! Dentes afiados e cheirosinhos!',
    spotConfigs: [
      { toothIndex: 0, type: 'plaque', x: 22, y: 35 },
      { toothIndex: 2, type: 'candy', x: 62, y: 32 },
      { toothIndex: 5, type: 'veggie', x: 42, y: 68 },
      { toothIndex: 7, type: 'plaque', x: 75, y: 65 },
    ],
  },
  {
    id: 18,
    title: 'Fase 18: Pós-Almoço Colorido',
    patientEmoji: '🥗',
    patientName: 'Refeição Saudável',
    tip: 'Comemos salada e arroz com feijão, agora escovamos com atenção!',
    spotConfigs: [
      { toothIndex: 1, type: 'veggie', x: 38, y: 32 },
      { toothIndex: 2, type: 'veggie', x: 62, y: 32 },
      { toothIndex: 4, type: 'veggie', x: 25, y: 65 },
      { toothIndex: 5, type: 'veggie', x: 42, y: 68 },
      { toothIndex: 6, type: 'veggie', x: 58, y: 68 },
    ],
  },
  {
    id: 19,
    title: 'Fase 19: Escovação dos Bons Sonhos',
    patientEmoji: '🌙',
    patientName: 'Noite de Paz',
    tip: 'A mais importante escovação do dia para dormir protegido!',
    spotConfigs: [
      { toothIndex: 0, type: 'plaque', x: 22, y: 35 },
      { toothIndex: 1, type: 'candy', x: 38, y: 32 },
      { toothIndex: 2, type: 'candy', x: 62, y: 32 },
      { toothIndex: 3, type: 'plaque', x: 78, y: 35 },
      { toothIndex: 4, type: 'candy', x: 25, y: 65 },
      { toothIndex: 7, type: 'plaque', x: 75, y: 65 },
    ],
  },
  {
    id: 20,
    title: 'Fase 20: Troca da Escovinha Nova',
    patientEmoji: '🪥',
    patientName: 'Escova Novinha',
    tip: 'Cerdas macias e novinhas limpam muito melhor!',
    spotConfigs: [
      { toothIndex: 1, type: 'plaque', x: 38, y: 32 },
      { toothIndex: 2, type: 'plaque', x: 62, y: 32 },
      { toothIndex: 4, type: 'plaque', x: 25, y: 65 },
      { toothIndex: 6, type: 'plaque', x: 58, y: 68 },
    ],
  },
  {
    id: 21,
    title: 'Fase 21: Desafio das 8 Bactérias',
    patientEmoji: '🦠',
    patientName: 'Xô Bactérias',
    tip: 'Limpe todos os oito cantinhos da boca com super velocidade!',
    spotConfigs: [
      { toothIndex: 0, type: 'candy', x: 22, y: 35 },
      { toothIndex: 1, type: 'plaque', x: 38, y: 32 },
      { toothIndex: 2, type: 'veggie', x: 62, y: 32 },
      { toothIndex: 3, type: 'candy', x: 78, y: 35 },
      { toothIndex: 4, type: 'plaque', x: 25, y: 65 },
      { toothIndex: 5, type: 'veggie', x: 42, y: 68 },
      { toothIndex: 6, type: 'candy', x: 58, y: 68 },
      { toothIndex: 7, type: 'plaque', x: 75, y: 65 },
    ],
  },
  {
    id: 22,
    title: 'Fase 22: Brilho de Diamante Buco-Dental',
    patientEmoji: '💎',
    patientName: 'Sorriso Precioso',
    tip: 'Dentes tão limpos que parecem pedras preciosas!',
    spotConfigs: [
      { toothIndex: 0, type: 'plaque', x: 22, y: 35 },
      { toothIndex: 2, type: 'plaque', x: 62, y: 32 },
      { toothIndex: 3, type: 'plaque', x: 78, y: 35 },
      { toothIndex: 5, type: 'plaque', x: 42, y: 68 },
      { toothIndex: 7, type: 'plaque', x: 75, y: 65 },
    ],
  },
  {
    id: 23,
    title: 'Fase 23: Dentinho de Leite Forte',
    patientEmoji: '🥛',
    patientName: 'Dentinho de Leite',
    tip: 'Cuidar do dente de leite prepara dentes permanentes perfeitos!',
    spotConfigs: [
      { toothIndex: 1, type: 'candy', x: 38, y: 32 },
      { toothIndex: 2, type: 'candy', x: 62, y: 32 },
      { toothIndex: 5, type: 'candy', x: 42, y: 68 },
      { toothIndex: 6, type: 'candy', x: 58, y: 68 },
    ],
  },
  {
    id: 24,
    title: 'Fase 24: Visita ao Consultório da Enfermeira Mel',
    patientEmoji: '👩‍⚕️',
    patientName: 'Consultório Amigo',
    tip: 'Parabéns por cuidar da sua boca com tanto amor e dedicação!',
    spotConfigs: [
      { toothIndex: 0, type: 'veggie', x: 22, y: 35 },
      { toothIndex: 2, type: 'veggie', x: 62, y: 32 },
      { toothIndex: 4, type: 'veggie', x: 25, y: 65 },
      { toothIndex: 6, type: 'veggie', x: 58, y: 68 },
    ],
  },
  {
    id: 25,
    title: 'Fase 25: Mestre Supremo do Sorriso Nota 10',
    patientEmoji: '🏆',
    patientName: 'Campeão da Saúde Bucal',
    tip: 'A grande conquista final da saúde bucal! Sorriso perfeito!',
    spotConfigs: [
      { toothIndex: 0, type: 'candy', x: 22, y: 35 },
      { toothIndex: 1, type: 'plaque', x: 38, y: 32 },
      { toothIndex: 2, type: 'veggie', x: 62, y: 32 },
      { toothIndex: 3, type: 'candy', x: 78, y: 35 },
      { toothIndex: 4, type: 'plaque', x: 25, y: 65 },
      { toothIndex: 5, type: 'veggie', x: 42, y: 68 },
      { toothIndex: 6, type: 'candy', x: 58, y: 68 },
      { toothIndex: 7, type: 'plaque', x: 75, y: 65 },
    ],
  },
];

export const TeethBrushingGame: React.FC = () => {
  const [currentPhaseIdx, setCurrentPhaseIdx] = useState(0);
  const currentPhase = TEETH_PHASES[currentPhaseIdx] || TEETH_PHASES[0];

  const [spots, setSpots] = useState<ToothSpot[]>([]);
  const [activeTool, setActiveTool] = useState<'brush' | 'paste' | 'floss' | 'water'>('brush');
  const [bubbles, setBubbles] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showPhaseModal, setShowPhaseModal] = useState(false);

  useEffect(() => {
    loadPhase(currentPhaseIdx);
  }, [currentPhaseIdx]);

  const loadPhase = (idx: number) => {
    const phase = TEETH_PHASES[idx] || TEETH_PHASES[0];
    const generated: ToothSpot[] = phase.spotConfigs.map((sc, index) => ({
      id: index + 1,
      toothIndex: sc.toothIndex,
      type: sc.type,
      clean: false,
      x: sc.x,
      y: sc.y,
    }));
    setSpots(generated);
    setBubbles([]);
    setIsCompleted(false);

    tts.speak(`${phase.title}! ${phase.tip}`);
  };

  const cleanCount = spots.filter(s => s.clean).length;
  const progressPercent = spots.length > 0 ? Math.round((cleanCount / spots.length) * 100) : 0;

  const handleCleanSpot = (spotId: number) => {
    const spot = spots.find(s => s.id === spotId);
    if (!spot || spot.clean) return;

    audio.playBrushSwish();

    const newBubbles = Array.from({ length: 3 }).map((_, i) => ({
      id: Date.now() + i,
      x: spot.x + (Math.random() * 8 - 4),
      y: spot.y + (Math.random() * 8 - 4),
    }));
    setBubbles(prev => [...prev.slice(-10), ...newBubbles]);

    setSpots(prev =>
      prev.map(s => (s.id === spotId ? { ...s, clean: true } : s))
    );

    if (cleanCount + 1 >= spots.length) {
      handleVictory();
    }
  };

  const handleVictory = () => {
    setIsCompleted(true);
    storage.recordActivityCompleted('teeth');
    storage.unlockSticker('dentist_hero');
    tts.speak(`Sensacional! Você concluiu a ${currentPhase.title}! Os dentinhos estão brilhando como estrelas!`);
  };

  const handleReset = () => {
    loadPhase(currentPhaseIdx);
  };

  const handleNextPhase = () => {
    const nextIdx = (currentPhaseIdx + 1) % TEETH_PHASES.length;
    setCurrentPhaseIdx(nextIdx);
  };

  const handlePrevPhase = () => {
    const prevIdx = currentPhaseIdx > 0 ? currentPhaseIdx - 1 : TEETH_PHASES.length - 1;
    setCurrentPhaseIdx(prevIdx);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg border-3 border-sky-300 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-black text-sky-900">
              Escovação dos Dentes 🦷
            </h2>
            <NarratedHelpButton
              title="Escovação dos Dentinhos"
              explanation="Toque nos pontinhos de sujeira e bichinhos nos dentes com a escovinha mágica! Limpe todos os cantinhos para deixar os dentinhos brilhando!"
            />
          </div>
          <p className="text-xs sm:text-sm font-semibold text-sky-700 mt-1">
            25 Fases divertidas com personagens, diferentes dentes e desafios!
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPhaseModal(true)}
            className="p-2.5 rounded-2xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold text-xs flex items-center gap-1.5 border border-sky-200 transition"
          >
            <ListFilter size={16} />
            <span>25 Fases</span>
          </button>

          <button
            onClick={handleReset}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition flex items-center gap-1.5 text-xs"
          >
            <RotateCcw size={16} />
            <span>Recomeçar</span>
          </button>
        </div>
      </div>

      {/* Phase Navigator Banner */}
      <div className="bg-white/90 rounded-2xl p-3 border border-sky-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-sky-500 text-white font-black text-sm flex items-center justify-center shadow-sm">
            {currentPhase.id}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg">{currentPhase.patientEmoji}</span>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight">
                {currentPhase.title}
              </h3>
            </div>
            <p className="text-[11px] text-sky-700 font-semibold">{currentPhase.tip}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevPhase}
            className="py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-sky-50 text-slate-700 font-bold text-xs border border-slate-200"
          >
            ◀ Anterior
          </button>

          <div className="bg-sky-100 px-3 py-1 rounded-xl text-center">
            <span className="text-xs font-black text-sky-900">{progressPercent}% Limpo</span>
          </div>

          <button
            onClick={handleNextPhase}
            className="py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-sky-50 text-slate-700 font-bold text-xs border border-slate-200"
          >
            Próxima ▶
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-stretch">
        {/* Tool selector panel */}
        <div className="lg:col-span-1 bg-white rounded-3xl p-4 shadow-lg border-3 border-sky-200">
          <h4 className="text-xs uppercase tracking-wider font-extrabold text-slate-500 mb-2.5">
            Ferramentas da Saúde
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-2.5">
            <button
              onClick={() => {
                setActiveTool('brush');
                audio.playBubblePop();
                tts.speak('Escovinha macia selecionada!');
              }}
              className={`p-3 rounded-2xl font-bold flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${
                activeTool === 'brush'
                  ? 'bg-sky-500 text-white shadow-lg ring-4 ring-sky-200'
                  : 'bg-sky-50 text-sky-800 hover:bg-sky-100'
              }`}
            >
              <span className="text-3xl">🪥</span>
              <span className="text-xs">Escova Mágica</span>
            </button>

            <button
              onClick={() => {
                setActiveTool('paste');
                audio.playBubblePop();
                tts.speak('Pasta cremosa com flúor protetor!');
              }}
              className={`p-3 rounded-2xl font-bold flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${
                activeTool === 'paste'
                  ? 'bg-emerald-500 text-white shadow-lg ring-4 ring-emerald-200'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              <span className="text-3xl">🧴</span>
              <span className="text-xs">Pasta Dental</span>
            </button>

            <button
              onClick={() => {
                setActiveTool('floss');
                audio.playBubblePop();
                tts.speak('Fio dental para limpar o meio dos dentes!');
              }}
              className={`p-3 rounded-2xl font-bold flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${
                activeTool === 'floss'
                  ? 'bg-amber-500 text-white shadow-lg ring-4 ring-amber-200'
                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              <span className="text-3xl">🧵</span>
              <span className="text-xs">Fio Dental</span>
            </button>

            <button
              onClick={() => {
                setActiveTool('water');
                audio.playBrushSwish();
                tts.speak('Enxágue refrescante tchibum!');
              }}
              className={`p-3 rounded-2xl font-bold flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${
                activeTool === 'water'
                  ? 'bg-teal-500 text-white shadow-lg ring-4 ring-teal-200'
                  : 'bg-teal-50 text-teal-800 hover:bg-teal-100'
              }`}
            >
              <span className="text-3xl">💧</span>
              <span className="text-xs">Água Fresca</span>
            </button>
          </div>
        </div>

        {/* Teeth Mouth Arena (3 cols) */}
        <div className="lg:col-span-3 bg-gradient-to-b from-rose-100 via-rose-50 to-pink-100 rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-rose-300 flex flex-col items-center justify-center relative overflow-hidden min-h-[360px]">
          {/* Big smiling mouth graphic */}
          <div className="w-full max-w-md bg-rose-200/90 rounded-[4rem] p-5 sm:p-7 border-4 border-rose-400 shadow-inner relative">
            {/* Upper Teeth Row */}
            <div className="flex justify-center gap-2 sm:gap-3 mb-6">
              {[0, 1, 2, 3].map(idx => (
                <div
                  key={`top-${idx}`}
                  className="w-14 h-18 sm:w-18 sm:h-22 bg-white rounded-b-3xl rounded-t-lg shadow-md border-2 border-slate-200 flex items-center justify-center relative group"
                >
                  <span className="text-xs opacity-20 font-bold">🦷</span>
                </div>
              ))}
            </div>

            {/* Tongue & Mouth interior */}
            <div className="w-48 h-12 bg-rose-400 rounded-full mx-auto mb-6 shadow-inner flex items-center justify-center text-xs font-black text-rose-100">
              {currentPhase.patientName}
            </div>

            {/* Lower Teeth Row */}
            <div className="flex justify-center gap-2 sm:gap-3">
              {[4, 5, 6, 7].map(idx => (
                <div
                  key={`bot-${idx}`}
                  className="w-14 h-18 sm:w-18 sm:h-22 bg-white rounded-t-3xl rounded-b-lg shadow-md border-2 border-slate-200 flex items-center justify-center relative group"
                >
                  <span className="text-xs opacity-20 font-bold">🦷</span>
                </div>
              ))}
            </div>

            {/* Plaque / Germ Interactive Spots */}
            {spots.map(spot => {
              if (spot.clean) return null;
              return (
                <button
                  key={spot.id}
                  onClick={() => handleCleanSpot(spot.id)}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center cursor-pointer transition transform hover:scale-125 active:scale-90 animate-bounce-slow"
                >
                  <span className="text-2xl sm:text-3xl drop-shadow-md">
                    {spot.type === 'candy' ? '🍭' : spot.type === 'veggie' ? '🥦' : '🦠'}
                  </span>
                </button>
              );
            })}

            {/* Foam / Soap Bubbles Effect */}
            {bubbles.map(b => (
              <span
                key={b.id}
                style={{ left: `${b.x}%`, top: `${b.y}%` }}
                className="absolute text-xl pointer-events-none animate-ping"
              >
                🫧
              </span>
            ))}
          </div>

          <div className="mt-4 text-xs font-bold text-rose-950 flex items-center gap-2">
            <span>Toque nos pontinhos de sujeira com o dedinho para escovar!</span>
          </div>
        </div>
      </div>

      {/* 25 Phases Modal */}
      {showPhaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border-4 border-sky-300 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-sky-900">
                <Award size={24} />
                <h3 className="text-xl font-black">25 Fases do Doutor Dentinho</h3>
              </div>
              <button
                onClick={() => setShowPhaseModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-1">
              {TEETH_PHASES.map((p, idx) => {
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
                        ? 'border-sky-500 bg-sky-50 font-bold'
                        : 'border-slate-200 hover:border-sky-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-2xl">{p.patientEmoji}</span>
                    <div className="truncate">
                      <span className="block text-xs font-black truncate">{p.title}</span>
                      <span className="text-[10px] text-slate-500">{p.spotConfigs.length} manchinhas</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowPhaseModal(false)}
                className="py-2 px-5 rounded-xl bg-sky-500 text-white font-bold text-xs shadow-md"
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
        title="Sorriso Nota 10! 🦷✨"
        subtitle={`Você concluiu com sucesso a ${currentPhase.title}! Todos os dentinhos estão limpinhos!`}
        badgeEmoji="🦷"
        starsEarned={3}
        onPlayAgain={handleReset}
        onContinue={handleNextPhase}
      />
    </div>
  );
};

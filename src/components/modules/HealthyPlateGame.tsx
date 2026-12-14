import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { audio } from '../../services/audioService';
import { tts } from '../../services/ttsService';
import { storage } from '../../services/storageService';
import { Sparkles, RotateCcw, Heart, Droplets, Check, Plus, ArrowLeft, ArrowRight, ListFilter, X, Utensils } from 'lucide-react';
import { ASSETS } from '../../assets/images';
import { NarratedHelpButton } from '../NarratedHelpButton';
import { CelebrationModal } from '../CelebrationModal';

interface FoodItem {
  id: string;
  name: string;
  emoji: string;
  category: 'fruit_veg' | 'protein' | 'grain' | 'water' | 'treat';
  isHealthy: boolean;
  benefit: string;
}

interface PlatePhase {
  id: number;
  title: string;
  emoji: string;
  goalDescription: string;
  targetCount: number; // minimum healthy foods required
  availableFoods: FoodItem[];
}

const ALL_FOOD_ITEMS: FoodItem[] = [
  { id: 'apple', name: 'Maçã Vermelha', emoji: '🍎', category: 'fruit_veg', isHealthy: true, benefit: 'Docinha, limpa os dentes e tem fibras ótimas!' },
  { id: 'carrot', name: 'Cenoura Crocante', emoji: '🥕', category: 'fruit_veg', isHealthy: true, benefit: 'Vitamina A para os olhinhos enxergarem bem longe!' },
  { id: 'broccoli', name: 'Brócolis Mágico', emoji: '🥦', category: 'fruit_veg', isHealthy: true, benefit: 'Parece uma mini árvore mágica que fortalece os ossos!' },
  { id: 'banana', name: 'Banana Gostosa', emoji: '🍌', category: 'fruit_veg', isHealthy: true, benefit: 'Dá muita energia natural para correr e brincar!' },
  { id: 'strawberry', name: 'Moranguinho', emoji: '🍓', category: 'fruit_veg', isHealthy: true, benefit: 'Cheio de vitamina C que protege contra resfriados!' },
  { id: 'orange', name: 'Laranja Suculenta', emoji: '🍊', category: 'fruit_veg', isHealthy: true, benefit: 'Suco natural delicioso com defesa imunológica!' },
  { id: 'grapes', name: 'Uva Roxinha', emoji: '🍇', category: 'fruit_veg', isHealthy: true, benefit: 'Uvinhas doces e refrescantes!' },
  { id: 'watermelon', name: 'Melancia Fresca', emoji: '🍉', category: 'fruit_veg', isHealthy: true, benefit: 'Muita água e doçura para os dias de calor!' },
  { id: 'tomato', name: 'Tomatinho', emoji: '🍅', category: 'fruit_veg', isHealthy: true, benefit: 'Vermelhinho e rico em antioxidantes do coração!' },
  { id: 'lettuce', name: 'Alface Crocante', emoji: '🥬', category: 'fruit_veg', isHealthy: true, benefit: 'Folhas verdes bem lavadinhas para a digestão!' },
  { id: 'corn', name: 'Milho Amarelinho', emoji: '🌽', category: 'fruit_veg', isHealthy: true, benefit: 'Cereal doce e cheio de energia!' },
  { id: 'fish', name: 'Peixinho', emoji: '🐟', category: 'protein', isHealthy: true, benefit: 'Proteína do bem para o cérebro pensar rápido e crescer!' },
  { id: 'egg', name: 'Ovo Cozido', emoji: '🥚', category: 'protein', isHealthy: true, benefit: 'Cheio de nutrientes para os músculos ficarem fortes!' },
  { id: 'chicken', name: 'Franguinho', emoji: '🍗', category: 'protein', isHealthy: true, benefit: 'Carne magra e saborosa para crescer forte!' },
  { id: 'beans', name: 'Feijão Caldoso', emoji: '🫘', category: 'protein', isHealthy: true, benefit: 'Ferro contra o cansaço e muita força!' },
  { id: 'cheese', name: 'Queijo Branco', emoji: '🧀', category: 'protein', isHealthy: true, benefit: 'Cálcio para dentinhos e ossos firmes!' },
  { id: 'rice', name: 'Arroz Soltinho', emoji: '🍚', category: 'grain', isHealthy: true, benefit: 'A base perfeita que dá energia para o dia todo!' },
  { id: 'bread', name: 'Pãozinho', emoji: '🍞', category: 'grain', isHealthy: true, benefit: 'Pão quentinho para o café da manhã!' },
  { id: 'soup', name: 'Sopinha Nutritiva', emoji: '🥣', category: 'grain', isHealthy: true, benefit: 'Sopa quentinha que abraça a barriguinha!' },
  { id: 'water', name: 'Água Fresca', emoji: '💧', category: 'water', isHealthy: true, benefit: 'O corpinho precisa de muita água pura para funcionar feliz!' },
  { id: 'coconut', name: 'Água de Coco', emoji: '🥥', category: 'water', isHealthy: true, benefit: 'Hidratação natural deliciosa!' },
  { id: 'lollipop', name: 'Pirulito Doce', emoji: '🍭', category: 'treat', isHealthy: false, benefit: 'Muito açúcar para os dentinhos! Coma só de vez em quando.' },
  { id: 'soda', name: 'Refrigerante', emoji: '🥤', category: 'treat', isHealthy: false, benefit: 'Refrigerante tem corante e açúcar. Prefira suquinho natural ou água pura!' },
  { id: 'candy', name: 'Balinha de Goma', emoji: '🍬', category: 'treat', isHealthy: false, benefit: 'Gruda nos dentes e causa cáries! Prefira frutinhas doces!' },
];

const PLATE_PHASES: PlatePhase[] = [
  { id: 1, title: 'Fase 1: Café da Manhã Energético', emoji: '🌅', goalDescription: 'Escolha pelo menos 3 alimentos saudáveis para acordar com disposição!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS.slice(0, 10) },
  { id: 2, title: 'Fase 2: Almoço Colorido do Campeão', emoji: '🍱', goalDescription: 'Monte arroz, feijão, proteína e salada!', targetCount: 4, availableFoods: ALL_FOOD_ITEMS.slice(2, 16) },
  { id: 3, title: 'Fase 3: Lanche Saudável da Tarde', emoji: '🥪', goalDescription: 'Frutinha, pãozinho e água fresca para o recreio!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS.slice(0, 12) },
  { id: 4, title: 'Fase 4: Jantar Leve dos Bons Sonhos', emoji: '🌙', goalDescription: 'Comida leve e gostosa para dormir tranquilo!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS.slice(6, 18) },
  { id: 5, title: 'Fase 5: Piquenique no Bosque Encantado', emoji: '🧺', goalDescription: 'Cesta com frutas coloridas e água de coco!', targetCount: 4, availableFoods: ALL_FOOD_ITEMS },
  { id: 6, title: 'Fase 6: Prato Verde dos Vegetais', emoji: '🥦', goalDescription: 'Encha o prato com brócolis, alface e cenoura!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 7, title: 'Fase 7: Tigela de Frutas Vermelhas', emoji: '🍓', goalDescription: 'Morango, maçã e melancia!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 8, title: 'Fase 8: Sopa Quentinha Nutritiva', emoji: '🥣', goalDescription: 'Legumes na tigela quentinha!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 9, title: 'Fase 9: Prato da Força Muscular', emoji: '💪', goalDescription: 'Ovo, feijão e peixe para os músculos!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 10, title: 'Fase 10: Smoothie Tropical de Verão', emoji: '🍹', goalDescription: 'Bebidas saudáveis e frutas frescas!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 11, title: 'Fase 11: Café da Manhã com a Vovó', emoji: '🏡', goalDescription: 'Pão, queijinho, banana e água fresca!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 12, title: 'Fase 12: Salada Crocante da Horta', emoji: '🥗', goalDescription: 'Folhas e tomatinhos colhidos na hora!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 13, title: 'Fase 13: Lanche do Recreio da Escola', emoji: '🎒', goalDescription: 'Marmita com alimentos cheios de vida!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 14, title: 'Fase 14: Prato do Super Atleta', emoji: '🏃', goalDescription: 'Comida boa para quem não para de brincar!', targetCount: 4, availableFoods: ALL_FOOD_ITEMS },
  { id: 15, title: 'Fase 15: Almoço Tropical na Praia', emoji: '🏖️', goalDescription: 'Peixinho, água de coco e melancia!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 16, title: 'Fase 16: Piquenique com o Ursinho Ted', emoji: '🧸', goalDescription: 'Lanche fofinho e nutritivo!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 17, title: 'Fase 17: Jantarzinho da Serenidade', emoji: '🕊️', goalDescription: 'Prato leve antes da historinha de dormir!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 18, title: 'Fase 18: Festival das Frutas Cítricas', emoji: '🍊', goalDescription: 'Laranja e frutas com vitamina C!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 19, title: 'Fase 19: Prato dos Ossinhos Fortes', emoji: '🦴', goalDescription: 'Queijo, ovo e brócolis cheios de cálcio!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 20, title: 'Fase 20: Almoço de Domingo com a Família', emoji: '👨‍👩‍👧‍👦', goalDescription: 'Mesa cheia de cores, amor e saúde!', targetCount: 4, availableFoods: ALL_FOOD_ITEMS },
  { id: 21, title: 'Fase 21: Salada de Frutas dos Amiguinhos', emoji: '🍉', goalDescription: 'Misture maçã, banana, morango e uva!', targetCount: 4, availableFoods: ALL_FOOD_ITEMS },
  { id: 22, title: 'Fase 22: Marmita Saudável do Parquinho', emoji: '🛝', goalDescription: 'Comida prática e saudável para passear!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 23, title: 'Fase 23: Sopa da Imunidade Nota Dez', emoji: '🛡️', goalDescription: 'Legumes que blindam o corpinho contra gripes!', targetCount: 3, availableFoods: ALL_FOOD_ITEMS },
  { id: 24, title: 'Fase 24: O Prato do Arco-Íris Nutritivo', emoji: '🌈', goalDescription: 'Coloque pelo menos 4 cores diferentes no prato!', targetCount: 4, availableFoods: ALL_FOOD_ITEMS },
  { id: 25, title: 'Fase 25: O Grande Banquete da Saúde Plena', emoji: '🏆', goalDescription: 'Conquiste o troféu Chef da Natureza montando a melhor refeição!', targetCount: 5, availableFoods: ALL_FOOD_ITEMS },
];

export const HealthyPlateGame: React.FC = () => {
  const [currentPhaseIdx, setCurrentPhaseIdx] = useState(0);
  const currentPhase = PLATE_PHASES[currentPhaseIdx] || PLATE_PHASES[0];

  const [plateFoods, setPlateFoods] = useState<FoodItem[]>([]);
  const [energyScore, setEnergyScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [feedbackTip, setFeedbackTip] = useState(currentPhase.goalDescription);
  const [showPhaseModal, setShowPhaseModal] = useState(false);

  useEffect(() => {
    loadPhase(currentPhaseIdx);
  }, [currentPhaseIdx]);

  const loadPhase = (idx: number) => {
    const phase = PLATE_PHASES[idx] || PLATE_PHASES[0];
    setPlateFoods([]);
    setEnergyScore(0);
    setIsCompleted(false);
    setFeedbackTip(phase.goalDescription);
    tts.speak(`${phase.title}! ${phase.goalDescription}`);
  };

  const handleToggleFood = (food: FoodItem) => {
    if (!food.isHealthy) {
      audio.playBoing();
      setFeedbackTip(`⚠️ ${food.name}: ${food.benefit}`);
      tts.speak(food.benefit);
      return;
    }

    const alreadyInPlate = plateFoods.some(f => f.id === food.id);

    if (alreadyInPlate) {
      const remaining = plateFoods.filter(f => f.id !== food.id);
      setPlateFoods(remaining);
      audio.playBubblePop();
      setEnergyScore(Math.max(0, remaining.length * 20));
      setFeedbackTip(`Retirou ${food.name} do pratinho.`);
    } else {
      if (plateFoods.length >= 6) {
        tts.speak('O pratinho já está bem recheado e equilibrado!');
        return;
      }

      audio.playBubblePop();
      const updated = [...plateFoods, food];
      setPlateFoods(updated);

      const nextEnergy = Math.min(100, updated.length * 20);
      setEnergyScore(nextEnergy);
      setFeedbackTip(`Muito bem! Adicionou ${food.name}. ${food.benefit}`);
      tts.speak(`Adicionou ${food.name}! ${food.benefit}`);

      // Check phase completion
      if (updated.length >= currentPhase.targetCount) {
        setTimeout(() => {
          setIsCompleted(true);
          storage.recordActivityCompleted('plate');
          storage.unlockSticker('chef_nature');
          tts.speak(
            `Sensacional! Você concluiu a ${currentPhase.title}! Seu pratinho está colorido, equilibrado e delicioso!`
          );
        }, 400);
      }
    }
  };

  const handleReset = () => {
    loadPhase(currentPhaseIdx);
  };

  const handleNextPhase = () => {
    const nextIdx = (currentPhaseIdx + 1) % PLATE_PHASES.length;
    setCurrentPhaseIdx(nextIdx);
  };

  const handlePrevPhase = () => {
    const prevIdx = currentPhaseIdx > 0 ? currentPhaseIdx - 1 : PLATE_PHASES.length - 1;
    setCurrentPhaseIdx(prevIdx);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg border-3 border-emerald-300 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-black text-emerald-950">
              Nutrição Mágica & Prato Colorido 🍎
            </h2>
            <NarratedHelpButton
              title="Nutrição & Prato Saudável"
              explanation="Toque nos alimentos saudáveis como frutas, legumes, proteínas e água para colocar no prato. Cuidado com doces e refrigerantes!"
            />
          </div>
          <p className="text-xs sm:text-sm font-semibold text-emerald-700 mt-1">
            25 Fases de culinária e nutrição para crescer forte e inteligente!
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPhaseModal(true)}
            className="p-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1.5 border border-emerald-200 transition"
          >
            <ListFilter size={16} />
            <span>25 Fases</span>
          </button>

          <button
            onClick={handleReset}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition flex items-center gap-1.5 text-xs"
          >
            <RotateCcw size={16} />
            <span>Limpar Prato</span>
          </button>
        </div>
      </div>

      {/* Phase Navigator Banner */}
      <div className="bg-white/90 rounded-2xl p-3 border border-emerald-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-emerald-500 text-white font-black text-sm flex items-center justify-center shadow-sm">
            {currentPhase.id}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg">{currentPhase.emoji}</span>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight">
                {currentPhase.title}
              </h3>
            </div>
            <p className="text-[11px] text-emerald-700 font-semibold">{currentPhase.goalDescription}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevPhase}
            className="py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 font-bold text-xs border border-slate-200"
          >
            ◀ Anterior
          </button>

          <div className="bg-emerald-100 px-3 py-1 rounded-xl text-center">
            <span className="text-xs font-black text-emerald-900">
              {plateFoods.length} / {currentPhase.targetCount} Alimentos
            </span>
          </div>

          <button
            onClick={handleNextPhase}
            className="py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 font-bold text-xs border border-slate-200"
          >
            Próxima ▶
          </button>
        </div>
      </div>

      {/* Main Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* The Plate Visual Area (col-span-7) */}
        <div className="lg:col-span-7 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-emerald-300 flex flex-col items-center justify-center relative">
          {/* Energy Bar */}
          <div className="w-full bg-white/90 rounded-2xl p-3 border border-emerald-200 mb-6 shadow-sm">
            <div className="flex justify-between items-center text-xs font-bold text-slate-700 mb-1.5">
              <span className="flex items-center gap-1.5">
                <Heart size={16} className="text-rose-500" fill="currentColor" />
                <span>Energia Nutritiva da Refeição</span>
              </span>
              <span className="text-emerald-700 font-black">{energyScore}%</span>
            </div>
            <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-green-500 rounded-full transition-all duration-500"
                style={{ width: `${energyScore}%` }}
              />
            </div>
          </div>

          {/* Plate Circle Container */}
          <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-white border-8 border-slate-200 shadow-2xl flex items-center justify-center relative p-4 group">
            {/* Plate rim division */}
            <div className="w-full h-full rounded-full border-4 border-dashed border-emerald-100 flex items-center justify-center relative">
              {plateFoods.length === 0 ? (
                <div className="text-center p-4">
                  <Utensils size={36} className="mx-auto text-emerald-300 mb-2" />
                  <span className="text-xs font-bold text-slate-400 block">
                    Prato Vazio! Escolha as comidinhas ao lado para preencher.
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:gap-3 p-2">
                  {plateFoods.map(food => (
                    <button
                      key={food.id}
                      onClick={() => handleToggleFood(food)}
                      className="w-14 h-14 sm:w-18 sm:h-18 rounded-2xl bg-emerald-50 hover:bg-rose-50 border-2 border-emerald-200 flex flex-col items-center justify-center transition transform active:scale-90"
                      title="Clique para retirar"
                    >
                      <span className="text-2xl sm:text-3xl">{food.emoji}</span>
                      <span className="text-[9px] font-bold text-slate-700 truncate w-full text-center px-1">
                        {food.name.split(' ')[0]}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <p className="text-xs font-bold text-emerald-800 text-center mt-4 bg-white/70 px-4 py-2 rounded-xl">
            {feedbackTip}
          </p>
        </div>

        {/* Available Foods Market (col-span-5) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-5 shadow-lg border-3 border-emerald-200 flex flex-col">
          <h4 className="text-xs uppercase tracking-wider font-extrabold text-slate-500 mb-3 flex items-center justify-between">
            <span>Feirinha da Saúde</span>
            <span className="text-[10px] text-emerald-600 font-bold">Toque para colocar no prato</span>
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 overflow-y-auto max-h-[380px] p-1">
            {currentPhase.availableFoods.map(food => {
              const isInPlate = plateFoods.some(f => f.id === food.id);
              return (
                <button
                  key={food.id}
                  onClick={() => handleToggleFood(food)}
                  className={`p-2.5 rounded-2xl border-2 text-center transition flex flex-col items-center justify-center gap-1 active:scale-95 ${
                    isInPlate
                      ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200'
                      : food.isHealthy
                      ? 'border-slate-200 hover:border-emerald-300 bg-white hover:bg-slate-50'
                      : 'border-rose-200 hover:border-rose-400 bg-rose-50/50'
                  }`}
                >
                  <span className="text-3xl">{food.emoji}</span>
                  <span className="text-xs font-bold text-slate-800 leading-tight block truncate w-full">
                    {food.name}
                  </span>
                  {isInPlate ? (
                    <span className="text-[10px] bg-emerald-500 text-white font-black px-2 py-0.5 rounded-full">
                      No Prato ✓
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-medium">Toque</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 25 Phases Modal */}
      {showPhaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border-4 border-emerald-300 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-emerald-900">
                <Utensils size={24} />
                <h3 className="text-xl font-black">25 Fases da Nutrição Mágica</h3>
              </div>
              <button
                onClick={() => setShowPhaseModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-1">
              {PLATE_PHASES.map((p, idx) => {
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
                        ? 'border-emerald-500 bg-emerald-50 font-bold'
                        : 'border-slate-200 hover:border-emerald-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-2xl">{p.emoji}</span>
                    <div className="truncate">
                      <span className="block text-xs font-black truncate">{p.title}</span>
                      <span className="text-[10px] text-slate-500">{p.targetCount} alimentos meta</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowPhaseModal(false)}
                className="py-2 px-5 rounded-xl bg-emerald-500 text-white font-bold text-xs shadow-md"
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
        title="Prato Saudável Concluído! 🥗✨"
        subtitle={`Você montou com sucesso o cardápio da "${currentPhase.title}"! Nutrição nota 10 para o corpo e mente!`}
        badgeEmoji={currentPhase.emoji}
        starsEarned={3}
        onPlayAgain={handleReset}
        onContinue={handleNextPhase}
      />
    </div>
  );
};

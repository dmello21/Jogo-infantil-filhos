import React, { useState, useEffect, useMemo } from 'react';
import { HEALTH_WORDS, WordItem } from '../../data/wordsData';
import { audio } from '../../services/audioService';
import { tts } from '../../services/ttsService';
import { storage } from '../../services/storageService';
import { NarratedHelpButton } from '../NarratedHelpButton';
import { CelebrationModal } from '../CelebrationModal';
import {
  Volume2,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Delete,
  CheckCircle2,
  ListFilter,
  Search,
  X,
  BookOpen,
} from 'lucide-react';

interface ScrambledOption {
  id: number;
  letter: string;
  used: boolean;
}

export const WordBuilderGame: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('todas');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedLetters, setSelectedLetters] = useState<string[]>([]);
  const [scrambledOptions, setScrambledOptions] = useState<ScrambledOption[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Filter words by category
  const filteredWords = useMemo(() => {
    if (selectedCategory === 'todas') return HEALTH_WORDS;
    return HEALTH_WORDS.filter(w => w.category === selectedCategory);
  }, [selectedCategory]);

  // Ensure valid index
  const safeIdx = Math.min(Math.max(0, currentIdx), filteredWords.length - 1);
  const currentChallenge: WordItem = filteredWords[safeIdx] || HEALTH_WORDS[0];

  useEffect(() => {
    setupWord(currentChallenge);
  }, [safeIdx, selectedCategory]);

  const setupWord = (challenge: WordItem) => {
    setSelectedLetters([]);
    setIsCompleted(false);

    // Split letters and shuffle them
    const letters = challenge.word.split('');
    const shuffled: ScrambledOption[] = letters
      .map((l, idx) => ({ id: idx, letter: l, used: false }))
      .sort(() => Math.random() - 0.5);

    // Ensure not already in identical order for words longer than 2 letters
    if (shuffled.map(s => s.letter).join('') === challenge.word && letters.length > 2) {
      shuffled.reverse();
    }

    setScrambledOptions(shuffled);
    tts.speak(
      `Palavra: ${challenge.displayWord}! É ${challenge.emoji}! Toque nas letrinhas para montar o nome!`
    );
  };

  const handlePickLetter = (item: ScrambledOption) => {
    if (item.used || isCompleted) return;

    audio.playBubblePop();
    tts.speak(item.letter);

    const nextSelected = [...selectedLetters, item.letter];
    setSelectedLetters(nextSelected);

    setScrambledOptions(prev =>
      prev.map(opt => (opt.id === item.id ? { ...opt, used: true } : opt))
    );

    // Check if word completed
    if (nextSelected.length === currentChallenge.word.length) {
      const spelled = nextSelected.join('');
      if (spelled === currentChallenge.word) {
        setTimeout(() => {
          setIsCompleted(true);
          storage.recordActivityCompleted('wordbuilder');
          tts.speak(`Sensacional! Você escreveu ${currentChallenge.displayWord}! ${currentChallenge.tip}`);
        }, 300);
      } else {
        setTimeout(() => {
          audio.playBubblePop();
          tts.speak('Quase lá! Vamos reorganizar as letrinhas para acertar!');
          handleReset();
        }, 800);
      }
    }
  };

  // Undo last selected letter or remove specific slot
  const handleUndoLetter = () => {
    if (selectedLetters.length === 0 || isCompleted) return;

    audio.playBubblePop();
    const lastLetter = selectedLetters[selectedLetters.length - 1];
    setSelectedLetters(prev => prev.slice(0, prev.length - 1));

    // Find the used option matching this letter and free it up
    let targetIdx = -1;
    for (let i = scrambledOptions.length - 1; i >= 0; i--) {
      if (scrambledOptions[i].used && scrambledOptions[i].letter === lastLetter) {
        targetIdx = i;
        break;
      }
    }
    if (targetIdx !== -1) {
      setScrambledOptions(prev =>
        prev.map((opt, i) => (i === targetIdx ? { ...opt, used: false } : opt))
      );
    }
  };

  const handleReset = () => {
    setupWord(currentChallenge);
  };

  const handlePrevWord = () => {
    if (safeIdx > 0) {
      setCurrentIdx(safeIdx - 1);
    } else {
      setCurrentIdx(filteredWords.length - 1);
    }
  };

  const handleNextWord = () => {
    if (safeIdx < filteredWords.length - 1) {
      setCurrentIdx(safeIdx + 1);
    } else {
      setCurrentIdx(0);
    }
  };

  const handleSelectSpecificWord = (globalIdx: number) => {
    setSelectedCategory('todas');
    setCurrentIdx(globalIdx);
    setShowCatalogModal(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg border-3 border-indigo-300 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-3xl font-extrabold text-indigo-950">
              Montar as Palavras da Saúde 🔠
            </h2>
            <NarratedHelpButton
              title="Reconhecimento de Palavras"
              explanation={`Veja o desenho ${currentChallenge.emoji} e monte a palavra ${currentChallenge.displayWord} tocando nas letrinhas na ordem certa para ler e aprender a soletrar!`}
            />
          </div>
          <p className="text-xs sm:text-sm font-semibold text-indigo-700 mt-1">
            Mais de 100 palavras saudáveis com sons humanizados, fonética e imagens!
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCatalogModal(true)}
            className="p-2.5 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold text-xs flex items-center gap-1.5 border border-indigo-200 transition"
          >
            <BookOpen size={16} />
            <span>Ver 120 Palavras</span>
          </button>

          <button
            onClick={handleReset}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition"
            title="Recomeçar letrinhas"
          >
            <RotateCcw size={16} />
            <span>Recomeçar</span>
          </button>
        </div>
      </div>

      {/* Category Pills & Phase Navigator */}
      <div className="bg-white/80 rounded-2xl p-3 border border-indigo-100 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'todas', label: 'Todas (120)', emoji: '🌟' },
            { id: 'frutas', label: 'Frutas & Nutrição (30)', emoji: '🍎' },
            { id: 'higiene', label: 'Higiene & Dentes (25)', emoji: '🧼' },
            { id: 'corpo', label: 'Corpo & Saúde (25)', emoji: '❤️' },
            { id: 'rotina', label: 'Rotina & Brincadeiras (20)', emoji: '🏃' },
            { id: 'natureza', label: 'Natureza (20)', emoji: '🌱' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                setCurrentIdx(0);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                selectedCategory === cat.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Phase Navigation Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevWord}
            className="p-2 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 font-bold text-xs flex items-center gap-1 border border-slate-200"
          >
            <ArrowLeft size={14} />
            <span>Anterior</span>
          </button>

          <span className="text-xs font-black px-3 py-1 bg-indigo-100 text-indigo-900 rounded-lg">
            Fase {safeIdx + 1} de {filteredWords.length}
          </span>

          <button
            onClick={handleNextWord}
            className="p-2 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 font-bold text-xs flex items-center gap-1 border border-slate-200"
          >
            <span>Próxima</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Main Spelling Arena */}
      <div className="bg-gradient-to-br from-indigo-50 to-sky-50 rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-indigo-200 flex flex-col items-center justify-center text-center">
        {/* Object Avatar & Voice Pronunciation */}
        <div className="relative mb-6">
          <div className="w-28 h-28 sm:w-36 sm:h-36 bg-white rounded-3xl shadow-xl border-4 border-indigo-200 flex items-center justify-center text-6xl sm:text-7xl animate-bounce-slow">
            {currentChallenge.emoji}
          </div>
          <button
            onClick={() => tts.speak(currentChallenge.displayWord)}
            className="absolute -bottom-3 -right-3 p-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg transition transform active:scale-90"
            title="Ouvir pronúncia humanizada da palavra"
          >
            <Volume2 size={22} />
          </button>
        </div>

        {/* Word Display Tip */}
        <div className="mb-4">
          <h3 className="text-2xl sm:text-3xl font-black text-indigo-950">
            {currentChallenge.displayWord}
          </h3>
          <p className="text-xs sm:text-sm font-semibold text-indigo-700 max-w-md mx-auto mt-1">
            {currentChallenge.tip}
          </p>
        </div>

        {/* Word Slot Boxes */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-6">
          {currentChallenge.word.split('').map((letter, idx) => {
            const filledLetter = selectedLetters[idx];
            return (
              <button
                key={idx}
                onClick={handleUndoLetter}
                title="Toque para remover letra"
                className={`w-13 h-16 sm:w-16 sm:h-20 rounded-2xl border-3 flex items-center justify-center text-2xl sm:text-4xl font-black transition-all ${
                  filledLetter
                    ? 'bg-indigo-600 text-white border-indigo-700 shadow-md scale-105 active:scale-95'
                    : 'bg-white border-dashed border-indigo-300 text-slate-300 shadow-inner'
                }`}
              >
                {filledLetter || '_'}
              </button>
            );
          })}
        </div>

        {/* Action Toolbar for letters (Undo / Tip) */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={handleUndoLetter}
            disabled={selectedLetters.length === 0 || isCompleted}
            className="py-2 px-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center gap-1.5 border border-rose-200 transition disabled:opacity-40"
          >
            <Delete size={16} />
            <span>Apagar Última Letra</span>
          </button>

          <button
            onClick={() => {
              const neededIdx = selectedLetters.length;
              if (neededIdx < currentChallenge.word.length) {
                const nextLetter = currentChallenge.word[neededIdx];
                tts.speak(`A próxima letrinha é a letra ${nextLetter}!`);
              }
            }}
            disabled={isCompleted || selectedLetters.length === currentChallenge.word.length}
            className="py-2 px-3.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs flex items-center gap-1.5 border border-amber-200 transition"
          >
            <Sparkles size={16} className="text-amber-500" />
            <span>Dica da Tia Mel</span>
          </button>
        </div>

        {/* Scrambled Letter Options */}
        <div className="space-y-3 w-full">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
            Toque nas letrinhas para encaixar na palavra:
          </span>

          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 max-w-lg mx-auto">
            {scrambledOptions.map(item => (
              <button
                key={item.id}
                onClick={() => handlePickLetter(item)}
                disabled={item.used || isCompleted}
                className={`w-14 h-16 sm:w-16 sm:h-20 rounded-2xl text-2xl sm:text-4xl font-black transition-all transform ${
                  item.used
                    ? 'bg-slate-200 text-slate-400 border-2 border-slate-300 cursor-not-allowed scale-90 opacity-40'
                    : 'bg-white hover:bg-indigo-500 hover:text-white text-indigo-900 border-3 border-indigo-300 shadow-lg active:scale-95 cursor-pointer ring-2 ring-indigo-100'
                }`}
              >
                {item.letter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Catalog Modal with all 120 words */}
      {showCatalogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl border-4 border-indigo-300 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-indigo-900">
                <BookOpen size={24} />
                <h3 className="text-xl font-black">Catálogo Completo das 120 Palavras</h3>
              </div>
              <button
                onClick={() => setShowCatalogModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            {/* Search Input */}
            <div className="relative mb-4">
              <Search className="absolute left-3.5 top-3 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Buscar palavra por nome ou fruta..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            {/* Words Grid */}
            <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-1">
              {HEALTH_WORDS.filter(w =>
                w.displayWord.toLowerCase().includes(searchTerm.toLowerCase()) ||
                w.word.toLowerCase().includes(searchTerm.toLowerCase())
              ).map(word => {
                const globalIndex = HEALTH_WORDS.findIndex(w => w.id === word.id);
                return (
                  <button
                    key={word.id}
                    onClick={() => handleSelectSpecificWord(globalIndex)}
                    className="p-3 rounded-2xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/60 text-left transition flex items-center gap-2.5"
                  >
                    <span className="text-2xl">{word.emoji}</span>
                    <div className="truncate">
                      <span className="block font-black text-xs text-slate-900 truncate">
                        {word.displayWord}
                      </span>
                      <span className="text-[10px] text-slate-500 font-semibold">
                        Fase {globalIndex + 1} • {word.categoryLabel}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowCatalogModal(false)}
                className="py-2.5 px-5 rounded-xl bg-indigo-600 text-white font-bold text-xs shadow-md"
              >
                Fechar Catálogo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Celebration Modal on Word Victory */}
      <CelebrationModal
        isOpen={isCompleted}
        title="Parabéns, Pequeno Leitor! 🌟"
        subtitle={`Você montou com perfeição a palavra "${currentChallenge.displayWord}"! Continue aprendendo e crescendo saudável!`}
        badgeEmoji={currentChallenge.emoji}
        starsEarned={3}
        onPlayAgain={handleReset}
        onContinue={handleNextWord}
      />
    </div>
  );
};

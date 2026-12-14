import React, { useRef, useState, useEffect } from 'react';
import { ALPHABET_GUIDES } from '../../data/gameData';
import { LetterGuide } from '../../types';
import { audio } from '../../services/audioService';
import { tts } from '../../services/ttsService';
import { storage } from '../../services/storageService';
import { AudioNarrator } from '../AudioNarrator';
import { NarratedHelpButton } from '../NarratedHelpButton';
import { CelebrationModal } from '../CelebrationModal';
import { Sparkles, RotateCcw, ArrowRight, ArrowLeft, Star, Volume2, Check } from 'lucide-react';

export const AlphabetTracingGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [currentLetterIdx, setCurrentLetterIdx] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [penColor, setPenColor] = useState('#0284c7'); // sky-600
  const [hitPoints, setHitPoints] = useState<number[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);

  const guide: LetterGuide = ALPHABET_GUIDES[currentLetterIdx] || ALPHABET_GUIDES[0];
  const requiredHits = Math.max(2, Math.floor(guide.points.length * 0.6));
  const progressPercent = Math.min(100, Math.round((hitPoints.length / requiredHits) * 100));

  useEffect(() => {
    initCanvas();
    announceCurrentLetter(guide);
  }, [currentLetterIdx]);

  const announceCurrentLetter = (letterGuide: LetterGuide) => {
    setHitPoints([]);
    setIsCompleted(false);
    tts.speak(
      `Vamos traçar a letra ${letterGuide.char}! ${letterGuide.char} de ${letterGuide.word}! ${letterGuide.strokeOrder}`
    );
  };

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Soft dashed guide of the letter
    ctx.font = 'bold 220px "Fredoka", "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 28;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeText(guide.char, canvas.width / 2, canvas.height / 2 + 10);

    // Inner lighter fill
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(guide.char, canvas.width / 2, canvas.height / 2 + 10);
  };

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsDrawing(true);
    const coords = getCanvasCoords(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    checkGuidePointHit(coords.x, coords.y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!isDrawing) return;
    const coords = getCanvasCoords(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = penColor;
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();

    checkGuidePointHit(coords.x, coords.y);
  };

  const stopDrawing = (e?: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (e) e.preventDefault();
    setIsDrawing(false);
  };

  const checkGuidePointHit = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const w = canvas.width;
    const h = canvas.height;

    guide.points.forEach((pt, index) => {
      if (hitPoints.includes(index)) return;
      const targetX = (pt.x / 100) * w;
      const targetY = (pt.y / 100) * h;
      const dist = Math.hypot(x - targetX, y - targetY);

      // Generous kid touch radius: 65px
      if (dist < 65) {
        audio.playBubblePop();
        setHitPoints(prev => {
          if (prev.includes(index)) return prev;
          const next = [...prev, index];
          if (next.length >= requiredHits && !isCompleted) {
            setTimeout(() => handleLetterVictory(), 600);
          }
          return next;
        });
      }
    });
  };

  const handlePointTap = (index: number) => {
    audio.playBubblePop();
    setHitPoints(prev => {
      if (prev.includes(index)) return prev;
      const next = [...prev, index];
      if (next.length >= requiredHits && !isCompleted) {
        setTimeout(() => handleLetterVictory(), 600);
      }
      return next;
    });
  };

  const handleLetterVictory = () => {
    if (isCompleted) return;
    setIsCompleted(true);
    storage.recordLetterCompleted(guide.char);
    storage.unlockSticker('letter_master');

    // Announce letter and word
    tts.speak(
      `Parabéns! Você traçou a letra ${guide.char}! ${guide.char} de ${guide.word}! ${guide.description}`
    );
  };

  const handleNextLetter = () => {
    const nextIdx = (currentLetterIdx + 1) % ALPHABET_GUIDES.length;
    setCurrentLetterIdx(nextIdx);
  };

  const handlePrevLetter = () => {
    const prevIdx = (currentLetterIdx - 1 + ALPHABET_GUIDES.length) % ALPHABET_GUIDES.length;
    setCurrentLetterIdx(prevIdx);
  };

  const handleClear = () => {
    initCanvas();
    setHitPoints([]);
    setIsCompleted(false);
    tts.speak(`Vamos tentar traçar a letra ${guide.char} de novo!`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg border-3 border-amber-300 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-3xl font-extrabold text-amber-950">
              Traçado do Alfabeto 🔤
            </h2>
            <NarratedHelpButton
              title={`Traçar a Letra ${guide.char}`}
              explanation={`Passe o dedinho ou lápis por cima dos pontos da letra ${guide.char}. Você pode levantar o dedo para fazer cada traço com calma. Quando terminar, vou falar o nome da letra para você!`}
            />
          </div>
          <p className="text-xs sm:text-sm font-semibold text-amber-700 mt-1">
            Você pode levantar o dedinho para fazer traços separados!
          </p>
        </div>

        {/* Letter Selector Chips */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevLetter}
            className="p-2 sm:p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
            title="Letra anterior"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="font-black text-amber-900 text-xl px-2">
            {guide.char}
          </span>
          <button
            onClick={handleNextLetter}
            className="p-2 sm:p-2.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold"
            title="Próxima letra"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-stretch">
        {/* Magic Crayon Box */}
        <div className="lg:col-span-1 bg-white rounded-3xl p-4 shadow-lg border-3 border-amber-200 flex flex-row lg:flex-col justify-around gap-2.5">
          <h4 className="hidden lg:block text-xs uppercase tracking-wider font-extrabold text-slate-500 mb-1">
            Lápis Mágico
          </h4>

          {[
            { color: '#0284c7', label: 'Azul Céu', icon: '💧' },
            { color: '#ec4899', label: 'Rosa Doce', icon: '🌸' },
            { color: '#10b981', label: 'Verde Vida', icon: '🍀' },
            { color: '#f59e0b', label: 'Amarelo Sol', icon: '⭐' },
            { color: '#8b5cf6', label: 'Roxo Estrela', icon: '✨' },
          ].map(c => (
            <button
              key={c.color}
              onClick={() => {
                setPenColor(c.color);
                audio.playBubblePop();
              }}
              className={`p-2 rounded-2xl font-bold flex items-center justify-center lg:justify-start gap-2 transition ${
                penColor === c.color ? 'ring-4 ring-amber-300 scale-105' : 'hover:bg-slate-100'
              }`}
              style={{ backgroundColor: `${c.color}20`, color: c.color }}
            >
              <span className="w-5 h-5 rounded-full border-2 border-white shadow-xs" style={{ backgroundColor: c.color }} />
              <span className="hidden lg:inline text-xs font-black">{c.label}</span>
            </button>
          ))}

          <button
            onClick={handleClear}
            className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <RotateCcw size={15} />
            <span className="hidden lg:inline">Apagar e Refazer</span>
          </button>
        </div>

        {/* Tracing Canvas Arena */}
        <div className="lg:col-span-3 bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-4 sm:p-6 shadow-xl border-4 border-amber-300 flex flex-col items-center justify-center relative select-none">
          {/* Health Word Badge */}
          <div className="mb-3 z-10 flex flex-wrap items-center justify-center gap-2 bg-white/95 px-4 py-2 rounded-2xl border-2 border-amber-200 shadow-sm">
            <span className="text-3xl font-black text-amber-500">{guide.char}</span>
            <span className="text-base sm:text-lg font-black text-slate-800">de {guide.word}</span>
            <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
              {guide.category}
            </span>
            <button
              onClick={() => tts.speak(`Letra ${guide.char}! ${guide.char} de ${guide.word}! ${guide.description}`)}
              className="p-1 rounded-full text-amber-600 hover:bg-amber-100"
              title="Ouvir descrição"
            >
              <Volume2 size={18} />
            </button>
          </div>

          {/* Interactive Tracing Canvas with touch-action none */}
          <div className="relative w-full max-w-[320px] sm:max-w-[360px] aspect-square bg-white rounded-3xl border-4 border-amber-200 shadow-2xl flex items-center justify-center overflow-hidden touch-none">
            <canvas
              ref={canvasRef}
              width={360}
              height={360}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="w-full h-full cursor-crosshair touch-none select-none"
            />

            {/* Guide Star Points */}
            {guide.points.map((pt, idx) => {
              const isHit = hitPoints.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handlePointTap(idx)}
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center text-xs font-black transition-all cursor-pointer ${
                    isHit
                      ? 'w-8 h-8 bg-amber-400 text-amber-950 scale-125 shadow-md ring-2 ring-white z-20'
                      : 'w-7 h-7 bg-white text-slate-700 border-2 border-amber-300 shadow-sm hover:scale-110 z-10'
                  }`}
                >
                  {isHit ? '⭐' : idx + 1}
                </button>
              );
            })}
          </div>

          {/* Progress & Finish Button bar */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 z-10 w-full max-w-sm">
            <div className="flex-1 bg-amber-100/90 rounded-2xl p-2 border border-amber-200 text-center">
              <span className="text-xs font-bold text-amber-900">
                Progresso: {hitPoints.length} / {guide.points.length} estrelas
              </span>
              <div className="w-full bg-amber-200 rounded-full h-2 mt-1 overflow-hidden">
                <div
                  className="bg-amber-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <button
              onClick={handleLetterVictory}
              className="py-2.5 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs sm:text-sm shadow-md flex items-center gap-1.5 transition active:scale-95"
            >
              <Check size={16} />
              <span>Concluir Traçado</span>
            </button>
          </div>
        </div>
      </div>

      {/* Vibrant Celebration Modal with framer-motion */}
      <CelebrationModal
        isOpen={isCompleted}
        title={`Letra ${guide.char} Concluída!`}
        subtitle={`${guide.char} de ${guide.word}! ${guide.description}`}
        badgeEmoji={guide.char}
        starsEarned={3}
        onPlayAgain={handleClear}
        onContinue={handleNextLetter}
      />
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { MAZE_LEVELS, MazeLevel, findShortestPath } from '../../data/mazeData';
import { audio } from '../../services/audioService';
import { tts } from '../../services/ttsService';
import { storage } from '../../services/storageService';
import { NarratedHelpButton } from '../NarratedHelpButton';
import { CelebrationModal } from '../CelebrationModal';
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Heart,
  Compass,
  Trophy,
  X,
  Footprints,
} from 'lucide-react';

export const HealthMazeGame: React.FC = () => {
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const currentMaze: MazeLevel = MAZE_LEVELS[currentLevelIdx] || MAZE_LEVELS[0];

  const [playerPos, setPlayerPos] = useState<{ row: number; col: number }>(currentMaze.start);
  const [collectedItems, setCollectedItems] = useState<Array<{ row: number; col: number }>>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [showHintPath, setShowHintPath] = useState(false);
  const [isMovingAlongPath, setIsMovingAlongPath] = useState(false);

  // Touch swipe support
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    loadLevel(currentLevelIdx);
  }, [currentLevelIdx]);

  const loadLevel = (idx: number) => {
    const maze = MAZE_LEVELS[idx] || MAZE_LEVELS[0];
    setPlayerPos(maze.start);
    setCollectedItems([]);
    setIsCompleted(false);
    setShowHintPath(false);
    setIsMovingAlongPath(false);
    tts.speak(
      `${maze.title}! Guie a gotinha pelos caminhos livres, colha as delícias saudáveis e chegue até o ${maze.goalName}!`
    );
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isCompleted || isMovingAlongPath) return;
      if (['ArrowUp', 'KeyW'].includes(e.code)) {
        e.preventDefault();
        moveStep(-1, 0);
      } else if (['ArrowDown', 'KeyS'].includes(e.code)) {
        e.preventDefault();
        moveStep(1, 0);
      } else if (['ArrowLeft', 'KeyA'].includes(e.code)) {
        e.preventDefault();
        moveStep(0, -1);
      } else if (['ArrowRight', 'KeyD'].includes(e.code)) {
        e.preventDefault();
        moveStep(0, 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerPos, isCompleted, isMovingAlongPath, currentMaze]);

  const canMoveTo = (r: number, c: number) => {
    if (r < 0 || r >= currentMaze.size || c < 0 || c >= currentMaze.size) return false;
    return currentMaze.grid[r][c] === 0;
  };

  const moveStep = (dr: number, dc: number) => {
    if (isCompleted || isMovingAlongPath) return;

    const newR = playerPos.row + dr;
    const newC = playerPos.col + dc;

    if (canMoveTo(newR, newC)) {
      audio.playBubblePop();
      setPlayerPos({ row: newR, col: newC });
      checkArrival(newR, newC);
    } else {
      // Soft audio feedback when bumping into a wall
      audio.playBoing();
    }
  };

  const checkArrival = (r: number, c: number) => {
    // Check collectible
    const hitItem = currentMaze.collectibles.find(
      item => item.row === r && item.col === c && !collectedItems.some(ci => ci.row === r && ci.col === c)
    );

    if (hitItem) {
      audio.playChime();
      setCollectedItems(prev => [...prev, { row: r, col: c }]);
      tts.speak(`${hitItem.name} coletado!`);
    }

    // Check goal reached
    if (r === currentMaze.goal.row && c === currentMaze.goal.col) {
      setTimeout(() => {
        setIsCompleted(true);
        storage.recordActivityCompleted('maze');
        tts.speak(
          `Sensacional! Você venceu a fase ${currentMaze.id} do labirinto e levou muita saúde e energia para o ${currentMaze.goalName}!`
        );
      }, 250);
    }
  };

  // Smart tap to move: if child taps any empty cell, smoothly walk there along the shortest path
  const handleCellTap = (r: number, c: number) => {
    if (isCompleted || isMovingAlongPath) return;
    if (currentMaze.grid[r][c] === 1) {
      audio.playBoing();
      return;
    }

    // If tapping direct neighbor
    const dr = r - playerPos.row;
    const dc = c - playerPos.col;
    if (Math.abs(dr) + Math.abs(dc) === 1) {
      moveStep(dr, dc);
      return;
    }

    // Otherwise find path and walk
    const path = findShortestPath(currentMaze, playerPos, { row: r, col: c });
    if (!path || path.length <= 1) return;

    setIsMovingAlongPath(true);
    let stepIdx = 1;

    const interval = setInterval(() => {
      if (stepIdx < path.length) {
        const next = path[stepIdx];
        audio.playBubblePop();
        setPlayerPos(next);
        checkArrival(next.row, next.col);
        stepIdx++;
      } else {
        clearInterval(interval);
        setIsMovingAlongPath(false);
      }
    }, 120);
  };

  // Touch Swipe Handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || isCompleted || isMovingAlongPath) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 30 || Math.abs(dy) > 30) {
      if (Math.abs(dx) > Math.abs(dy)) {
        moveStep(0, dx > 0 ? 1 : -1);
      } else {
        moveStep(dy > 0 ? 1 : -1, 0);
      }
    }
  };

  // Hint Path between player and goal
  const hintPathCells = React.useMemo(() => {
    if (!showHintPath) return [];
    const path = findShortestPath(currentMaze, playerPos, currentMaze.goal);
    return path || [];
  }, [showHintPath, currentMaze, playerPos]);

  const handleNextLevel = () => {
    const nextIdx = (currentLevelIdx + 1) % MAZE_LEVELS.length;
    setCurrentLevelIdx(nextIdx);
  };

  const handlePrevLevel = () => {
    const prevIdx = currentLevelIdx > 0 ? currentLevelIdx - 1 : MAZE_LEVELS.length - 1;
    setCurrentLevelIdx(prevIdx);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg border-3 border-emerald-300 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-black text-emerald-950">
              Labirinto da Coordenação 🌀
            </h2>
            <NarratedHelpButton
              title="Labirinto da Saúde"
              explanation="Toque nos caminhos livres, use as setinhas ou deslize o dedinho na tela para guiar a gotinha de água até a saída. Pegue todas as frutinhas no caminho!"
            />
          </div>
          <p className="text-xs sm:text-sm font-semibold text-emerald-700 mt-1">
            25 Labirintos com saídas 100% livres e caminhos divertidos!
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowLevelModal(true)}
            className="p-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1.5 border border-emerald-200 transition"
          >
            <Compass size={16} />
            <span>25 Fases</span>
          </button>

          <button
            onClick={() => loadLevel(currentLevelIdx)}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition"
            title="Reiniciar esta fase"
          >
            <RotateCcw size={16} />
            <span>Reiniciar</span>
          </button>
        </div>
      </div>

      {/* Level Title & Selector Banner */}
      <div className="bg-white/90 rounded-2xl p-3 border border-emerald-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-emerald-500 text-white font-black text-sm flex items-center justify-center shadow-sm">
            {currentMaze.id}
          </span>
          <div>
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight">
              {currentMaze.title}
            </h3>
            <p className="text-[11px] text-emerald-700 font-semibold">{currentMaze.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevLevel}
            className="py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 font-bold text-xs border border-slate-200"
          >
            ◀ Anterior
          </button>

          <button
            onClick={() => {
              setShowHintPath(!showHintPath);
              if (!showHintPath) {
                tts.speak('Caminho mágico ativado! Siga as pegadas brilhantes para chegar ao destino!');
              }
            }}
            className={`py-1.5 px-3 rounded-xl font-bold text-xs flex items-center gap-1 transition ${
              showHintPath
                ? 'bg-amber-400 text-amber-950 shadow-md ring-2 ring-amber-200'
                : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
            }`}
          >
            <Footprints size={14} />
            <span>{showHintPath ? 'Ocultar Dica' : 'Ver Caminho Mágico'}</span>
          </button>

          <button
            onClick={handleNextLevel}
            className="py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 font-bold text-xs border border-slate-200"
          >
            Próxima ▶
          </button>
        </div>
      </div>

      {/* Main Game Stage */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Maze Grid Display (col-span-8) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="md:col-span-8 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl p-4 sm:p-6 shadow-xl border-4 border-emerald-300 flex flex-col items-center justify-center select-none"
        >
          <div
            className="grid gap-2 sm:gap-2.5 p-3 bg-white/95 rounded-3xl shadow-inner border-2 border-emerald-200"
            style={{
              gridTemplateColumns: `repeat(${currentMaze.size}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: currentMaze.size }).map((_, r) =>
              Array.from({ length: currentMaze.size }).map((_, c) => {
                const isWall = currentMaze.grid[r][c] === 1;
                const isGoal = currentMaze.goal.row === r && currentMaze.goal.col === c;
                const isPlayer = playerPos.row === r && playerPos.col === c;
                const isHint = hintPathCells.some(hp => hp.row === r && hp.col === c && !isPlayer && !isGoal);

                const item = currentMaze.collectibles.find(
                  it => it.row === r && it.col === c && !collectedItems.some(ci => ci.row === r && ci.col === c)
                );

                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => handleCellTap(r, c)}
                    disabled={isWall}
                    className={`w-13 h-13 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl font-black transition-all relative ${
                      isWall
                        ? 'bg-slate-300 border-2 border-slate-400 cursor-not-allowed shadow-inner opacity-90'
                        : isPlayer
                        ? 'bg-sky-400 text-white ring-4 ring-sky-200 scale-105 shadow-xl z-10 animate-pulse'
                        : isGoal
                        ? 'bg-rose-100 border-2 border-rose-300 text-rose-600 ring-2 ring-rose-200 animate-bounce-slow'
                        : isHint
                        ? 'bg-amber-100 border-2 border-dashed border-amber-400 cursor-pointer shadow-sm'
                        : 'bg-emerald-50/80 hover:bg-emerald-100 border border-emerald-200 cursor-pointer'
                    }`}
                  >
                    {isPlayer ? (
                      '💧'
                    ) : item ? (
                      item.emoji
                    ) : isGoal ? (
                      currentMaze.goalEmoji
                    ) : isWall ? (
                      '🧱'
                    ) : isHint ? (
                      <span className="text-amber-500 text-sm">✨</span>
                    ) : (
                      ''
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Goal & Fruits Status Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-slate-700 bg-white/80 px-4 py-2 rounded-2xl border border-emerald-200">
            <span>
              Itens Coletados: {collectedItems.length} / {currentMaze.collectibles.length} 🍎
            </span>
            <span>•</span>
            <span>Objetivo: Chegar ao {currentMaze.goalName} {currentMaze.goalEmoji}</span>
          </div>
        </div>

        {/* Compact D-Pad Controls (col-span-4) - ALWAYS visible and accessible */}
        <div className="md:col-span-4 bg-white rounded-3xl p-5 shadow-lg border-3 border-emerald-200 flex flex-col items-center justify-center">
          <span className="text-xs font-black uppercase tracking-wider text-emerald-800 mb-3 text-center">
            Controle de Direção (Toque ou Setas)
          </span>

          <div className="flex flex-col items-center gap-2">
            <button
              onClick={() => moveStep(-1, 0)}
              className="w-16 h-16 rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white shadow-md flex items-center justify-center transition border-2 border-emerald-600"
              title="Para Cima"
            >
              <ArrowUp size={28} />
            </button>

            <div className="flex gap-2">
              <button
                onClick={() => moveStep(0, -1)}
                className="w-16 h-16 rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white shadow-md flex items-center justify-center transition border-2 border-emerald-600"
                title="Para Esquerda"
              >
                <ArrowLeft size={28} />
              </button>

              <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-xl font-black text-slate-400">
                💧
              </div>

              <button
                onClick={() => moveStep(0, 1)}
                className="w-16 h-16 rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white shadow-md flex items-center justify-center transition border-2 border-emerald-600"
                title="Para Direita"
              >
                <ArrowRight size={28} />
              </button>
            </div>

            <button
              onClick={() => moveStep(1, 0)}
              className="w-16 h-16 rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white shadow-md flex items-center justify-center transition border-2 border-emerald-600"
              title="Para Baixo"
            >
              <ArrowDown size={28} />
            </button>
          </div>

          <p className="text-[11px] text-slate-500 text-center font-medium mt-4">
            Dica: Você também pode <strong>tocar direto em qualquer casa livre</strong> ou <strong>deslizar o dedo</strong> na tela!
          </p>
        </div>
      </div>

      {/* 25 Levels Selection Modal */}
      {showLevelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border-4 border-emerald-300 max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-emerald-900">
                <Compass size={24} />
                <h3 className="text-xl font-black">Escolher entre os 25 Labirintos</h3>
              </div>
              <button
                onClick={() => setShowLevelModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-1">
              {MAZE_LEVELS.map((maze, idx) => {
                const isCurrent = currentLevelIdx === idx;
                return (
                  <button
                    key={maze.id}
                    onClick={() => {
                      setCurrentLevelIdx(idx);
                      setShowLevelModal(false);
                    }}
                    className={`p-3 rounded-2xl border-2 text-left transition flex items-center gap-2.5 ${
                      isCurrent
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold shadow-sm'
                        : 'border-slate-200 hover:border-emerald-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 font-black text-sm flex items-center justify-center shrink-0">
                      {maze.id}
                    </span>
                    <div className="truncate">
                      <span className="block text-xs font-black truncate">{maze.title.split(':')[1] || maze.title}</span>
                      <span className="text-[10px] text-slate-500">
                        {maze.collectibles.length} itens • {maze.goalEmoji}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowLevelModal(false)}
                className="py-2 px-5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-md"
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
        title="Labirinto Concluído! 🏆"
        subtitle={`Você completou com sucesso a fase ${currentMaze.id} e hidratou o ${currentMaze.goalName}!`}
        badgeEmoji={currentMaze.goalEmoji}
        starsEarned={3}
        onPlayAgain={() => loadLevel(currentLevelIdx)}
        onContinue={handleNextLevel}
      />
    </div>
  );
};

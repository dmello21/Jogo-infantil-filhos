import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { audio } from '../services/audioService';
import { tts } from '../services/ttsService';
import { Star, Trophy, Sparkles, ArrowRight, RotateCcw } from 'lucide-react';

interface CelebrationModalProps {
  isOpen: boolean;
  title: string;
  subtitle: string;
  badgeEmoji?: string;
  starsEarned?: number;
  onPlayAgain?: () => void;
  onContinue?: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  isOpen,
  title,
  subtitle,
  badgeEmoji = '🏆',
  starsEarned = 3,
  onPlayAgain,
  onContinue
}) => {
  useEffect(() => {
    if (isOpen) {
      audio.playVictoryFanfare();

      // Multi-stage colorful confetti bursts
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });

      const timer = setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0.2, y: 0.65 }
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 0.8, y: 0.65 }
        });
      }, 350);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
        <motion.div
          initial={{ scale: 0.6, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: 'spring', damping: 15, stiffness: 300 }}
          className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border-4 border-amber-300 text-center relative overflow-hidden"
        >
          {/* Animated decorative floating stars */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 20, ease: 'linear' }}
            className="absolute -top-12 -right-12 w-32 h-32 bg-amber-100 rounded-full blur-xl pointer-events-none"
          />

          {/* Big bouncing trophy badge */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 280, damping: 12 }}
            className="w-24 h-24 mx-auto rounded-full bg-gradient-to-tr from-amber-400 to-yellow-300 flex items-center justify-center text-5xl shadow-xl mb-4 border-4 border-white"
          >
            {badgeEmoji}
          </motion.div>

          <motion.h3
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="text-2xl sm:text-3xl font-black text-slate-900 mb-2 leading-tight"
          >
            {title}
          </motion.h3>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="text-sm font-semibold text-slate-600 mb-5 max-w-xs mx-auto"
          >
            {subtitle}
          </motion.p>

          {/* Stars earned strip */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-4 py-2 rounded-2xl mb-6 shadow-inner"
          >
            {Array.from({ length: starsEarned }).map((_, i) => (
              <motion.span
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.45 + i * 0.1, type: 'spring', stiffness: 300, damping: 10 }}
                className="text-xl inline-block"
              >
                ⭐
              </motion.span>
            ))}
            <span className="text-xs font-black text-amber-900 ml-1">
              +{starsEarned} Estrelas!
            </span>
          </motion.div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            {onPlayAgain && (
              <button
                onClick={onPlayAgain}
                className="flex-1 py-3 px-4 rounded-2xl font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition flex items-center justify-center gap-2"
              >
                <RotateCcw size={18} />
                <span>Jogar de Novo</span>
              </button>
            )}

            {onContinue && (
              <button
                onClick={onContinue}
                className="flex-1 py-3 px-5 rounded-2xl font-black text-white bg-amber-500 hover:bg-amber-600 shadow-md transition transform active:scale-95 flex items-center justify-center gap-2"
              >
                <span>Continuar</span>
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

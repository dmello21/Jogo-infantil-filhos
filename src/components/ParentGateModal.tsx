import React, { useState, useEffect } from 'react';
import { ShieldCheck, X, Check } from 'lucide-react';
import { storage } from '../services/storageService';
import { tts } from '../services/ttsService';

interface ParentGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  title?: string;
  subtitle?: string;
  promptVoice?: string;
}

export const ParentGateModal: React.FC<ParentGateModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  title = 'Bloqueio para Adultos',
  subtitle = 'Para garantir a segurança das crianças, resolva a continha matemática ou digite seu PIN parental:',
  promptVoice,
}) => {
  const [num1, setNum1] = useState(4);
  const [num2, setNum2] = useState(5);
  const [answer, setAnswer] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      const a = Math.floor(Math.random() * 6) + 4;
      const b = Math.floor(Math.random() * 5) + 3;
      setNum1(a);
      setNum2(b);
      setAnswer('');
      setErrorMsg('');
      tts.speak(promptVoice || 'Área para pais e professores. Por favor, resolva a conta para entrar.');
    }
  }, [isOpen, promptVoice]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const settings = storage.getSettings();
    const expectedSum = num1 + num2;
    const isSumCorrect = parseInt(answer.trim(), 10) === expectedSum;
    const isPinCorrect = answer.trim() === settings.parentPin;

    if (isSumCorrect || isPinCorrect) {
      onSuccess();
      onClose();
    } else {
      setErrorMsg('Resposta incorreta. Tente novamente ou use o PIN de segurança.');
      tts.speak('Número incorreto. Tente novamente.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border-4 border-amber-300">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-amber-700">
            <ShieldCheck size={28} />
            <h3 className="text-xl font-bold">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X size={24} />
          </button>
        </div>

        <p className="text-sm text-slate-600 mb-6">
          {subtitle}
        </p>

        <div className="bg-amber-50 rounded-2xl p-4 text-center mb-6 border border-amber-200">
          <span className="text-2xl font-black text-amber-900 tracking-wider">
            Quanto é {num1} + {num2} ?
          </span>
          <p className="text-xs text-amber-700 mt-1">(Ou digite seu PIN cadastrado)</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="number"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Digite o resultado..."
              autoFocus
              className="w-full text-center text-2xl font-bold py-3 px-4 rounded-xl border-2 border-slate-300 focus:border-amber-500 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="text-sm text-red-500 font-semibold text-center">{errorMsg}</p>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200"
            >
              Voltar ao Jogo
            </button>
            <button
              type="submit"
              className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-amber-500 hover:bg-amber-600 flex items-center justify-center gap-2 shadow-md"
            >
              <Check size={20} />
              Entrar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

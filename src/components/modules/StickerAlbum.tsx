import React from 'react';
import { STICKER_COLLECTION } from '../../data/gameData';
import { storage } from '../../services/storageService';
import { tts } from '../../services/ttsService';
import { audio } from '../../services/audioService';
import { AudioNarrator } from '../AudioNarrator';
import { Award, Star, Printer, Sparkles, CheckCircle2, Lock } from 'lucide-react';

export const StickerAlbum: React.FC = () => {
  const profile = storage.getActiveProfile();
  const unlocked = profile.stickersUnlocked || [];

  const handlePrintDiploma = () => {
    tts.speak(`Parabéns ao aluno ${profile.name}! Você completou a Mini Faculdade de Saúde com louvor!`);
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Bar */}
      <div className="bg-white rounded-3xl p-5 shadow-lg border-3 border-amber-300 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-amber-950">
              Álbum de Figurinhas & Medalhas 🏆
            </h2>
            <AudioNarrator text="Veja todas as figurinhas que você conquistou cuidando da saúde e traçando as letras! Conclua os desafios para desbloquear a coleção completa!" />
          </div>
          <p className="text-sm font-semibold text-amber-700 mt-1">
            {unlocked.length} de {STICKER_COLLECTION.length} figurinhas colecionadas por {profile.name}!
          </p>
        </div>

        <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-2xl border border-amber-200">
          <Star className="text-amber-500 fill-amber-500" size={24} />
          <span className="text-xl font-black text-amber-950">{profile.stars} Estrelas</span>
        </div>
      </div>

      {/* Stickers Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {STICKER_COLLECTION.map(sticker => {
          const isUnlocked = unlocked.includes(sticker.id);
          return (
            <div
              key={sticker.id}
              onClick={() => {
                if (isUnlocked) {
                  audio.playChime();
                  tts.speak(`Figurinha ${sticker.title}! ${sticker.desc}`);
                } else {
                  audio.playBubblePop();
                  tts.speak(`Figurinha bloqueada! ${sticker.desc}`);
                }
              }}
              className={`p-4 rounded-3xl border-3 transition-all transform cursor-pointer text-center flex flex-col items-center justify-between min-h-[170px] ${
                isUnlocked
                  ? 'bg-white border-amber-300 shadow-md hover:scale-105 active:scale-95'
                  : 'bg-slate-100/80 border-dashed border-slate-300 opacity-60'
              }`}
            >
              <div className="relative">
                <span className={`text-5xl block p-2 ${isUnlocked ? 'animate-bounce-slow' : 'grayscale'}`}>
                  {sticker.icon}
                </span>
                {!isUnlocked && (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-900/20 rounded-full">
                    <Lock size={20} className="text-slate-600" />
                  </div>
                )}
              </div>

              <div>
                <h4 className="font-extrabold text-sm text-slate-800 leading-tight">
                  {sticker.title}
                </h4>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                  {sticker.desc}
                </p>
              </div>

              {isUnlocked && (
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 flex items-center gap-1 mt-1">
                  <CheckCircle2 size={12} /> Desbloqueado
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Official Graduation Diploma from Nurse Mel */}
      <div className="bg-gradient-to-r from-amber-100 via-sky-50 to-pink-100 rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-amber-400 text-center relative overflow-hidden">
        <div className="max-w-xl mx-auto space-y-3">
          <span className="text-4xl block">🎓</span>
          <span className="text-xs uppercase font-extrabold tracking-widest text-amber-800">
            MINI FACULDADE DE SAÚDE INFANTIL DA ENFERMEIRA MEL
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
            DIPLOMA DE PEQUENO DOUTOR DA SAÚDE
          </h3>
          <p className="text-sm text-slate-700">
            Certificamos com muito carinho e orgulho que o(a) aluno(a):
          </p>
          <div className="text-3xl sm:text-4xl font-black text-sky-800 py-1 border-b-2 border-amber-400 inline-block px-8">
            {profile.name} ({profile.age} anos)
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            Aprendeu sobre higiene bucal, alimentação nutritiva, lavagem correta das mãos, superação de medos médicos e completou com sucesso o traçado do alfabeto!
          </p>

          <div className="flex justify-center gap-6 pt-3 text-xs font-bold text-slate-700">
            <div>
              <span className="block text-slate-400">Total de Estrelas:</span>
              <span className="text-base text-amber-600 font-black">{profile.stars} ⭐</span>
            </div>
            <div>
              <span className="block text-slate-400">Assinatura:</span>
              <span className="text-base text-sky-700 font-black">Enfermeira Mel 🩺</span>
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={handlePrintDiploma}
              className="py-3 px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm shadow-md inline-flex items-center gap-2 transform active:scale-95 transition"
            >
              <Printer size={18} />
              <span>Imprimir Certificado de Conquista</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { ModuleId, UserProfile } from '../types';
import { ASSETS } from '../assets/images';
import { AudioNarrator } from './AudioNarrator';
import { CharacterAvatar3D } from './CharacterAvatar3D';
import { DailyChallengesModal } from './DailyChallengesModal';
import { tts } from '../services/ttsService';
import { audio } from '../services/audioService';
import { Music, Award, Sparkles, Star, Heart, ArrowRight, Trophy } from 'lucide-react';

import { HealthTipOfTheDay } from './HealthTipOfTheDay';

interface HomeHubProps {
  onSelectModule: (mod: ModuleId) => void;
  activeProfile: UserProfile;
  allowedModules?: ModuleId[];
}

export const HomeHub: React.FC<HomeHubProps> = ({ onSelectModule, activeProfile, allowedModules }) => {
  const [isChallengesOpen, setIsChallengesOpen] = useState(false);

  useEffect(() => {
    const narrator = tts.getVoiceName();
    tts.speak(
      `Olá, ${activeProfile.name}! Sou a sua amiga ${narrator}. Escolha uma brincadeira para aprender sobre saúde e ganhar estrelinhas!`
    );
  }, [activeProfile.name]);

  const modules = [
    {
      id: 'teeth' as ModuleId,
      title: 'Escovar os Dentes',
      subtitle: '25 Fases de escovação e cuidados bucais',
      emoji: '🦷',
      color: 'bg-sky-500 hover:bg-sky-600',
      badgeBg: 'bg-sky-100 text-sky-800',
      tag: '25 Fases',
      voiceText: 'Jogo de escovar os dentes com 25 fases! Vamos deixar o sorriso branquinho!'
    },
    {
      id: 'plate' as ModuleId,
      title: 'O Pratinho Colorido',
      subtitle: '25 Fases de nutrição e pratos balanceados',
      emoji: '🥗',
      color: 'bg-emerald-500 hover:bg-emerald-600',
      badgeBg: 'bg-emerald-100 text-emerald-800',
      tag: '25 Fases',
      voiceText: 'O pratinho colorido com 25 fases! Escolha frutas e legumes para crescer saudável!'
    },
    {
      id: 'hands' as ModuleId,
      title: 'Lavar as Mãozinhas',
      subtitle: '25 Fases de espuma contra micróbios',
      emoji: '🧼',
      color: 'bg-teal-500 hover:bg-teal-600',
      badgeBg: 'bg-teal-100 text-teal-800',
      tag: '25 Fases',
      voiceText: 'Lavar as mãos com água e sabão em 25 fases e mandar os bichinhos embora!'
    },
    {
      id: 'doctor' as ModuleId,
      title: 'Consultório Amigo',
      subtitle: '25 Consultas de carinho e exames',
      emoji: '🩺',
      color: 'bg-rose-500 hover:bg-rose-600',
      badgeBg: 'bg-rose-100 text-rose-800',
      tag: '25 Consultas',
      voiceText: 'Consultório da Enfermeira Mel com 25 consultas! Ouça o coraçãozinho bater forte!'
    },
    {
      id: 'alphabet' as ModuleId,
      title: 'Traçado do Alfabeto',
      subtitle: '26 Letras mágicas (A a Z) com voz e estrelas',
      emoji: '🔤',
      color: 'bg-amber-500 hover:bg-amber-600',
      badgeBg: 'bg-amber-100 text-amber-800',
      tag: '26 Letras A-Z',
      voiceText: 'Bônus do alfabeto! Faça o contorno da letra com o dedo para ouvir a voz falar!'
    },
    {
      id: 'coloring' as ModuleId,
      title: 'Pintura Saudável',
      subtitle: '21 Desenhos de frutas e hábitos para colorir',
      emoji: '🎨',
      color: 'bg-pink-500 hover:bg-pink-600',
      badgeBg: 'bg-pink-100 text-pink-800',
      tag: '21 Telas',
      voiceText: 'Pintura saudável com 21 ilustrações lindas para colorir e salvar na galeria!'
    },
    {
      id: 'wordbuilder' as ModuleId,
      title: 'Montar as Palavras',
      subtitle: 'Mais de 100 palavras e fonética da saúde',
      emoji: '🔠',
      color: 'bg-indigo-500 hover:bg-indigo-600',
      badgeBg: 'bg-indigo-100 text-indigo-800',
      tag: '120 Palavras',
      voiceText: 'Montar as palavras da saúde! Mais de 100 palavras para formar nomes e ouvir a pronúncia!'
    },
    {
      id: 'maze' as ModuleId,
      title: 'Labirinto da Coordenação',
      subtitle: '25 Labirintos com saídas livres e itens',
      emoji: '🌀',
      color: 'bg-emerald-500 hover:bg-emerald-600',
      badgeBg: 'bg-emerald-100 text-emerald-800',
      tag: '25 Labirintos',
      voiceText: 'Labirinto da coordenação com 25 fases livres de travamento! Leve a água até o coração!'
    },
    {
      id: 'memory' as ModuleId,
      title: 'Jogo da Memória',
      subtitle: '25 Fases de associação figura e palavra',
      emoji: '🧠',
      color: 'bg-purple-500 hover:bg-purple-600',
      badgeBg: 'bg-purple-100 text-purple-800',
      tag: '25 Fases',
      voiceText: 'Jogo da memória com 25 fases! Vire as cartas e ache o par da figura com a palavra!'
    },
    {
      id: 'stories' as ModuleId,
      title: 'Historinhas & Audiobook',
      subtitle: '10 Histórias com finais felizes e respeito aos pais',
      emoji: '📚',
      color: 'bg-indigo-600 hover:bg-indigo-700',
      badgeBg: 'bg-indigo-100 text-indigo-800',
      tag: '10 Histórias',
      voiceText: 'Cantinho das Historinhas e Audiobook! 10 histórias ilustradas de 2 páginas com finais felizes e respeito aos pais! Aperte o play para ouvir!'
    },
    {
      id: 'songs' as ModuleId,
      title: 'Cantigas da Saúde',
      subtitle: '26 Músicas educativas e cantoria com voz',
      emoji: '🎵',
      color: 'bg-amber-500 hover:bg-amber-600',
      badgeBg: 'bg-amber-100 text-amber-800',
      tag: '26 Cantigas',
      voiceText: '26 Cantigas infantis com melodias automáticas e cantoria!'
    },
    {
      id: 'stickers' as ModuleId,
      title: 'Álbum de Figurinhas',
      subtitle: 'Suas medalhas e diploma de pequeno doutor',
      emoji: '🏆',
      color: 'bg-yellow-500 hover:bg-yellow-600',
      badgeBg: 'bg-yellow-100 text-yellow-800',
      tag: 'Recompensas',
      voiceText: 'Álbum de figurinhas e seu diploma oficial de saúde!'
    }
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Componente Dica de Saúde do Dia no topo */}
      <HealthTipOfTheDay />

      {/* Welcome Hero Banner with Nurse Mel Mascot */}
      <div className="bg-gradient-to-r from-sky-400 via-sky-300 to-indigo-300 rounded-[36px] p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider text-sky-950">
              <Sparkles size={14} className="text-amber-300 fill-amber-300" />
              <span>Mini Faculdade de Saúde Infantil</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-sky-950 leading-tight">
              Aprender Saúde é uma Aventura Divertida!
            </h1>

            <p className="text-base sm:text-lg font-bold text-sky-900 max-w-xl">
              Bem-vindo, {activeProfile.name}! Escove dentes gigantes, monte pratinhos coloridos e contorne as letras do alfabeto com a {tts.getVoiceName()}!
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  audio.playChime();
                  onSelectModule('teeth');
                }}
                className="py-3 px-6 rounded-2xl bg-white hover:bg-sky-50 text-sky-900 font-black text-base shadow-lg transition transform active:scale-95 flex items-center gap-2"
              >
                <span>Começar a Jogar 🪥</span>
                <ArrowRight size={18} />
              </button>

              <button
                onClick={() => {
                  audio.playBubblePop();
                  setIsChallengesOpen(true);
                }}
                className="py-3 px-6 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-base shadow-lg transition transform active:scale-95 flex items-center gap-2"
              >
                <Trophy size={18} />
                <span>Desafios Diários 🏆</span>
              </button>

              <AudioNarrator
                text={`Olá ${activeProfile.name}! Toque em qualquer um dos cartões coloridos para escovar dentes, comer comidinha boa ou traçar as letras mágicas!`}
                label={`Ouvir a ${tts.getVoiceName()}`}
                size="md"
              />
            </div>
          </div>

          <div className="md:col-span-4 flex flex-col items-center justify-center gap-3">
            <div className="p-3 bg-white/20 backdrop-blur-md rounded-3xl border-2 border-white/40 shadow-xl">
              <CharacterAvatar3D size={150} characterName={tts.getVoiceName().split(' (')[0]} />
            </div>
          </div>
        </div>
      </div>

      {/* Daily Challenges Modal */}
      <DailyChallengesModal
        isOpen={isChallengesOpen}
        onClose={() => setIsChallengesOpen(false)}
        activeProfile={activeProfile}
        onRewardClaimed={() => {}}
      />

      {/* Interactive Activity Cards Grid */}
      <div>
        <div className="flex items-center justify-between mb-4 px-1">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-800">
              Escolha sua Aventura Saudável
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-slate-500">
              Toque em uma brincadeira para jogar, ouvir e interagir!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map(mod => {
            const isLocked = allowedModules && allowedModules.length > 0 && !allowedModules.includes(mod.id);

            return (
              <div
                key={mod.id}
                onClick={() => {
                  if (isLocked) {
                    audio.playBoing();
                    tts.speak(`Esta atividade está bloqueada no momento pela sua professora! Fale com o seu professor para liberar.`);
                    return;
                  }
                  audio.playBubblePop();
                  onSelectModule(mod.id);
                }}
                className={`bg-white rounded-3xl p-5 shadow-md hover:shadow-xl border-3 transition-all transform hover:-translate-y-1 cursor-pointer flex flex-col justify-between group ${
                  isLocked ? 'opacity-70 border-dashed border-amber-200 bg-amber-50/30' : 'border-slate-100 hover:border-sky-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-4xl p-2.5 bg-slate-50 rounded-2xl group-hover:scale-110 transition shadow-inner">
                      {mod.emoji}
                    </span>
                    <span className={`text-[11px] font-black uppercase px-2.5 py-1 rounded-full ${
                      isLocked ? 'bg-amber-100 text-amber-800' : mod.badgeBg
                    }`}>
                      {isLocked ? '🔒 Bloqueado' : mod.tag}
                    </span>
                  </div>

                  <h4 className="text-xl font-black text-slate-900 group-hover:text-sky-600 transition">
                    {mod.title}
                  </h4>
                  <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
                    {isLocked ? 'Aguardando liberação pelo professor na sala de aula.' : mod.subtitle}
                  </p>
                </div>

                <div className="pt-4 flex items-center justify-between border-t border-slate-100 mt-4">
                  <div onClick={(e) => e.stopPropagation()}>
                    <AudioNarrator text={isLocked ? 'Atividade bloqueada pelo professor.' : mod.voiceText} size="sm" label="" />
                  </div>

                  <div className={`inline-flex items-center gap-1 text-xs font-black transition ${
                    isLocked ? 'text-amber-700' : 'text-sky-600 group-hover:translate-x-1'
                  }`}>
                    <span>{isLocked ? 'Ver com Professora' : 'Jogar'}</span>
                    <ArrowRight size={14} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

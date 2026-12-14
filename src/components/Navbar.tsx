import React from 'react';
import { ModuleId, UserProfile } from '../types';
import { tts } from '../services/ttsService';
import { audio } from '../services/audioService';
import { Lock, Volume2, VolumeX, Smartphone, Star, Mic, Moon, Sun, Building } from 'lucide-react';

interface NavbarProps {
  currentModule: ModuleId;
  onSelectModule: (mod: ModuleId) => void;
  activeProfile: UserProfile;
  onOpenProfileModal: () => void;
  onOpenParentGate: () => void;
  onOpenInstallModal: () => void;
  onOpenVoiceModal: () => void;
  onOpenSchoolPortal: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  schoolName: string;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentModule,
  onSelectModule,
  activeProfile,
  onOpenProfileModal,
  onOpenParentGate,
  onOpenInstallModal,
  onOpenVoiceModal,
  onOpenSchoolPortal,
  soundEnabled,
  onToggleSound,
  schoolName,
  isDarkMode,
  onToggleDarkMode
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sky-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark (Single text element) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => onSelectModule('home')}
            className="text-lg sm:text-xl font-black text-sky-900 tracking-tight whitespace-nowrap hover:text-sky-600 transition flex items-center gap-2"
          >
            <span>Clube da Saúde Kids</span>
          </button>
        </div>

        {/* Zone 2: 4-5 concise single-line text links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-600">
          <button
            onClick={() => onSelectModule('home')}
            className={`whitespace-nowrap transition-colors ${
              currentModule === 'home' ? 'text-sky-600' : 'hover:text-slate-900'
            }`}
          >
            Início
          </button>
          <button
            onClick={() => onSelectModule('teeth')}
            className={`whitespace-nowrap transition-colors ${
              currentModule === 'teeth' ? 'text-sky-600' : 'hover:text-slate-900'
            }`}
          >
            Dentes
          </button>
          <button
            onClick={() => onSelectModule('plate')}
            className={`whitespace-nowrap transition-colors ${
              currentModule === 'plate' ? 'text-sky-600' : 'hover:text-slate-900'
            }`}
          >
            Alimentação
          </button>
          <button
            onClick={() => onSelectModule('hands')}
            className={`whitespace-nowrap transition-colors ${
              currentModule === 'hands' ? 'text-sky-600' : 'hover:text-slate-900'
            }`}
          >
            Higiene
          </button>
          <button
            onClick={() => onSelectModule('alphabet')}
            className={`whitespace-nowrap transition-colors ${
              currentModule === 'alphabet' ? 'text-sky-600' : 'hover:text-slate-900'
            }`}
          >
            Alfabeto
          </button>
          <button
            onClick={() => onSelectModule('stories')}
            className={`whitespace-nowrap transition-colors ${
              currentModule === 'stories' ? 'text-indigo-600 font-black' : 'hover:text-slate-900'
            }`}
          >
            Histórias 📚
          </button>
        </nav>

        {/* Zone 3: 1 primary action & controls cluster */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Quick profile pill (protected: children use their own profile, switching requires parental verification) */}
          <button
            onClick={onOpenProfileModal}
            title={`Perfil de ${activeProfile.name} (Troca bloqueada para crianças - requer autorização dos pais)`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs font-black text-sky-900 transition"
          >
            <span className="text-base">{activeProfile.avatar}</span>
            <span className="max-w-[70px] truncate">{activeProfile.name}</span>
            <span className="text-amber-500 flex items-center font-bold">
              <Star size={11} fill="currentColor" /> {activeProfile.stars}
            </span>
            <span className="text-[11px] text-slate-400" title="Perfil protegido: apenas pais podem trocar">🔒</span>
          </button>

          {/* Voice Customizer Trigger */}
          <button
            onClick={onOpenVoiceModal}
            title={`Alterar voz (Voz atual: ${tts.getVoiceName()})`}
            className="p-2 rounded-xl text-sky-700 hover:bg-sky-50 transition"
          >
            <Mic size={20} />
          </button>

          {/* Night Mode Toggle (Auto 19h / Manual) */}
          <button
            onClick={onToggleDarkMode}
            title={isDarkMode ? 'Modo Noturno Ativado (após as 19h para proteger os olhinhos) - Toque para desativar' : 'Ativar Modo Noturno Suave'}
            className={`p-2 rounded-xl transition ${
              isDarkMode ? 'bg-indigo-900 text-amber-300 shadow-inner' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          {/* Sound Mute/Unmute */}
          <button
            onClick={onToggleSound}
            title={soundEnabled ? 'Silenciar áudio' : 'Ativar áudio'}
            className="p-2 rounded-xl text-slate-600 hover:text-sky-600 hover:bg-slate-100 transition"
          >
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} className="text-rose-500" />}
          </button>

          {/* Offline / Android APK trigger */}
          <button
            onClick={onOpenInstallModal}
            title="Instalar no Android e Modo Offline"
            className="p-2 rounded-xl text-emerald-700 hover:bg-emerald-50 transition hidden sm:inline-flex"
          >
            <Smartphone size={20} />
          </button>

          {/* School Management Portal Button */}
          <button
            onClick={onOpenSchoolPortal}
            className="px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-black text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-xl transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-md"
          >
            <Building size={14} />
            <span>Gestão Escolar</span>
          </button>

          {/* Parent Portal */}
          <button
            onClick={onOpenParentGate}
            className="p-2 text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition hidden md:inline-flex"
            title="Painel dos Pais"
          >
            <Lock size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};

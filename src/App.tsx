/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ModuleId, UserProfile, SchoolSettings } from './types';
import { storage } from './services/storageService';
import { audio } from './services/audioService';
import { tts } from './services/ttsService';

import { Navbar } from './components/Navbar';
import { HomeHub } from './components/HomeHub';
import { TeethBrushingGame } from './components/modules/TeethBrushingGame';
import { HealthyPlateGame } from './components/modules/HealthyPlateGame';
import { HandWashGame } from './components/modules/HandWashGame';
import { DoctorFriendGame } from './components/modules/DoctorFriendGame';
import { AlphabetTracingGame } from './components/modules/AlphabetTracingGame';
import { ColoringGame } from './components/modules/ColoringGame';
import { WordBuilderGame } from './components/modules/WordBuilderGame';
import { HealthMazeGame } from './components/modules/HealthMazeGame';
import { HealthMemoryGame } from './components/modules/HealthMemoryGame';
import { ChildrenStoriesGame } from './components/modules/ChildrenStoriesGame';
import { StickerAlbum } from './components/modules/StickerAlbum';
import { MusicPlayer } from './components/MusicPlayer';
import { ParentDashboard } from './components/parent/ParentDashboard';
import { ParentGateModal } from './components/ParentGateModal';
import { ProfileModal } from './components/ProfileModal';
import { InstallApkModal } from './components/InstallApkModal';
import { VoiceSettingsModal } from './components/VoiceSettingsModal';
import { SchoolPortalView } from './components/parent/SchoolPortalView';
import { schoolService } from './services/schoolService';

import { ArrowLeft, Home, Sparkles, Heart, Moon } from 'lucide-react';

export default function App() {
  const [currentModule, setCurrentModule] = useState<ModuleId>('home');
  const [activeProfile, setActiveProfile] = useState<UserProfile>(storage.getActiveProfile());
  const [schoolSettings, setSchoolSettings] = useState<SchoolSettings>(storage.getSettings());
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Automatic Dark Mode (after 19:00 or manual preference)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('saude_kids_dark_mode');
      if (saved !== null) return saved === 'true';
    } catch {
      // ignore
    }
    const hour = new Date().getHours();
    return hour >= 19 || hour < 6;
  });

  // Current session & school controls
  const [currentUser, setCurrentUser] = useState(() => schoolService.getCurrentUser());

  // Modals
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isParentGateForProfileOpen, setIsParentGateForProfileOpen] = useState(false);
  const [isParentGateOpen, setIsParentGateOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isSchoolPortalOpen, setIsSchoolPortalOpen] = useState(false);

  useEffect(() => {
    // Initial friendly greeting
    const profile = storage.getActiveProfile();
    setActiveProfile(profile);
  }, []);

  const handleSelectModule = (mod: ModuleId) => {
    audio.playBubblePop();
    setCurrentModule(mod);
  };

  const handleToggleSound = () => {
    const nextVal = !soundEnabled;
    setSoundEnabled(nextVal);
    audio.setSoundEnabled(nextVal);
    audio.setMusicEnabled(nextVal);
    tts.setEnabled(nextVal);
  };

  const handleToggleDarkMode = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    try {
      localStorage.setItem('saude_kids_dark_mode', String(next));
    } catch {
      // ignore
    }
    audio.playBubblePop();
    tts.speak(next ? 'Modo Noturno ativado! Cores suaves para proteger seus olhinhos antes de dormir.' : 'Modo Diurno ativado!');
  };

  const allowedModules = schoolService.getAllowedModulesForStudent(currentUser?.id);

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      isDarkMode ? 'bg-slate-950 text-slate-100 selection:bg-indigo-600' : 'bg-sky-50 text-slate-800 selection:bg-sky-200'
    }`}>
      {/* Top Night Mode Banner */}
      {isDarkMode && (
        <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 border-b border-indigo-800/60 py-2 px-4 text-center text-xs font-bold text-amber-300 flex items-center justify-center gap-2">
          <span>🌙</span>
          <span>Modo Noturno Infantil Ativado (Automático após as 19h para reduzir o brilho e proteger o soninho)</span>
        </div>
      )}

      {/* Top Bar adhering to the Design Constitution */}
      <Navbar
        currentModule={currentModule}
        onSelectModule={handleSelectModule}
        activeProfile={activeProfile}
        onOpenProfileModal={() => setIsParentGateForProfileOpen(true)}
        onOpenParentGate={() => setIsParentGateOpen(true)}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
        onOpenSchoolPortal={() => setIsSchoolPortalOpen(true)}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        schoolName={schoolSettings.schoolName}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {/* Breadcrumb Back Bar if not home */}
        {currentModule !== 'home' && (
          <div className="mb-5 flex items-center justify-between">
            <button
              onClick={() => handleSelectModule('home')}
              className={`py-2 px-4 rounded-2xl font-bold text-xs sm:text-sm shadow-xs border flex items-center gap-2 transition transform active:scale-95 ${
                isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <ArrowLeft size={16} />
              <span>Voltar ao Menu Inicial</span>
            </button>

            <span className="text-xs font-bold text-slate-500 hidden sm:inline">
              Aluno ativo: <strong className={isDarkMode ? 'text-sky-400' : 'text-sky-700'}>{activeProfile.name}</strong> ({activeProfile.age} anos)
            </span>
          </div>
        )}

        {/* Dynamic Module Rendering */}
        {currentModule === 'home' && (
          <div className="space-y-8">
            <HomeHub
              onSelectModule={handleSelectModule}
              activeProfile={activeProfile}
              allowedModules={allowedModules}
            />
            {/* Integrated Nursery Songs Player on Home */}
            <div className="pt-2">
              <MusicPlayer />
            </div>
          </div>
        )}

        {currentModule === 'teeth' && <TeethBrushingGame />}
        {currentModule === 'plate' && <HealthyPlateGame />}
        {currentModule === 'hands' && <HandWashGame />}
        {currentModule === 'doctor' && <DoctorFriendGame />}
        {currentModule === 'alphabet' && <AlphabetTracingGame />}
        {currentModule === 'coloring' && <ColoringGame />}
        {currentModule === 'wordbuilder' && <WordBuilderGame />}
        {currentModule === 'maze' && <HealthMazeGame />}
        {currentModule === 'memory' && <HealthMemoryGame />}
        {currentModule === 'stories' && <ChildrenStoriesGame />}
        {currentModule === 'stickers' && <StickerAlbum />}
        {currentModule === 'songs' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <MusicPlayer />
          </div>
        )}
        {currentModule === 'parent' && (
          <ParentDashboard
            onClose={() => handleSelectModule('home')}
            onThemeChanged={() => setSchoolSettings(storage.getSettings())}
          />
        )}
      </main>

      {/* Child-friendly bottom footer */}
      <footer className={`mt-auto border-t py-4 px-6 text-center text-xs font-medium ${
        isDarkMode ? 'bg-slate-900/90 border-slate-800 text-slate-400' : 'bg-white/70 border-sky-100 text-slate-500'
      }`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span>{schoolSettings.logoEmoji}</span>
            <span className="font-bold">{schoolSettings.schoolName}</span>
            <span>·</span>
            <span className="text-emerald-500 font-bold">100% Offline & Seguro</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsInstallModalOpen(true)}
              className="text-sky-500 hover:text-sky-400 font-bold transition"
            >
              Instalar no Android
            </button>
            <span>·</span>
            <button
              onClick={() => setIsSchoolPortalOpen(true)}
              className="text-indigo-500 hover:text-indigo-400 font-bold transition flex items-center gap-1"
            >
              <span>Gestão Escolar & SaaS</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onProfileChanged={(p) => setActiveProfile(p)}
      />

      {/* Parental Gate for Profile Switching (prevents children from switching profiles) */}
      <ParentGateModal
        isOpen={isParentGateForProfileOpen}
        onClose={() => setIsParentGateForProfileOpen(false)}
        onSuccess={() => setIsProfileModalOpen(true)}
        title="🔒 Trocar de Perfil (Área dos Pais)"
        subtitle="Crianças entram apenas no seu próprio perfil. Para trocar de criança ou gerenciar perfis, resolva a conta matemática ou digite o PIN parental:"
        promptVoice="Área dos Pais. Crianças utilizam apenas o seu perfil. Para trocar de perfil, resolva a conta matemática ou digite o PIN."
      />

      <ParentGateModal
        isOpen={isParentGateOpen}
        onClose={() => setIsParentGateOpen(false)}
        onSuccess={() => handleSelectModule('parent')}
      />

      <InstallApkModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
      />

      <VoiceSettingsModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
      />

      {isSchoolPortalOpen && (
        <SchoolPortalView
          onClose={() => setIsSchoolPortalOpen(false)}
          onStudentSwitched={(st) => {
            const mappedProfile: UserProfile = {
              id: st.id,
              name: st.name,
              age: st.age,
              avatar: st.avatar,
              difficulty: st.age <= 4 ? 'easy' : 'medium',
              stars: st.stars,
              completedActivities: {
                teeth: 3,
                plate: 2,
                hands: 3,
                doctor: 1,
                letters: ['A', 'B', 'C']
              },
              stickersUnlocked: ['super_healthy'],
              totalTimeMinutes: 20,
              lastActiveDate: 'Hoje'
            };
            setActiveProfile(mappedProfile);
            setCurrentUser(schoolService.getCurrentUser());
          }}
        />
      )}
    </div>
  );
}

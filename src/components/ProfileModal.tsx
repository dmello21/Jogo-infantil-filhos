import React, { useState } from 'react';
import { UserProfile, DifficultyLevel } from '../types';
import { storage } from '../services/storageService';
import { tts } from '../services/ttsService';
import { audio } from '../services/audioService';
import { X, Plus, Star, Check, Edit2, Trash2, AlertCircle } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProfileChanged: (profile: UserProfile) => void;
}

const AVATAR_OPTIONS = ['👧', '👦', '🧒', '👶', '🦁', '🐻', '🐰', '🐼', '🦄', '🚀'];

interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  emoji: string;
  checkUnlocked: (p: UserProfile) => boolean;
}

const BADGES_LIST: BadgeDefinition[] = [
  {
    id: 'teeth_master',
    title: 'Mestre dos Dentes',
    description: 'Completou a escovação dos dentes com a Tia Mel.',
    emoji: '🦷',
    checkUnlocked: (p) => (p.completedActivities?.teeth || 0) > 0 || p.stars >= 15
  },
  {
    id: 'healthy_chef',
    title: 'Chef Saudável',
    description: 'Montou o Prato Colorido e Saudável.',
    emoji: '🥗',
    checkUnlocked: (p) => (p.completedActivities?.plate || 0) > 0 || p.stars >= 20
  },
  {
    id: 'clean_hands',
    title: 'Herói das Mãos Limpas',
    description: 'Lavou as mãozinhas e eliminou os germes.',
    emoji: '🧼',
    checkUnlocked: (p) => (p.completedActivities?.hands || 0) > 0 || p.stars >= 25
  },
  {
    id: 'little_doctor',
    title: 'Pequeno Médico',
    description: 'Passou pela consulta médica preventiva.',
    emoji: '🩺',
    checkUnlocked: (p) => (p.completedActivities?.doctor || 0) > 0 || p.stars >= 30
  },
  {
    id: 'story_reader',
    title: 'Leitor Mestre',
    description: 'Concluiu historinhas no carrossel de leitura.',
    emoji: '📚',
    checkUnlocked: (p) => {
      try {
        const saved = localStorage.getItem(`saude_kids_completed_stories_${p.id}`);
        const list = saved ? JSON.parse(saved) : [];
        return list.length >= 3 || p.stars >= 35;
      } catch {
        return p.stars >= 35;
      }
    }
  },
  {
    id: 'music_star',
    title: 'Cantor(a) Estrela',
    description: 'Cantou as cantigas educativas de saúde.',
    emoji: '🎵',
    checkUnlocked: (p) => p.stars >= 10
  },
  {
    id: 'alphabet_champ',
    title: 'Mestre do Alfabeto',
    description: 'Praticou as letrinhas mágicas.',
    emoji: '🔤',
    checkUnlocked: (p) => (p.completedActivities?.letters?.length || 0) >= 3 || p.stars >= 40
  },
  {
    id: 'super_star',
    title: 'Super Estrelinha',
    description: 'Acumulou mais de 50 estrelinhas de recompensa.',
    emoji: '⭐',
    checkUnlocked: (p) => p.stars >= 50
  }
];

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, onProfileChanged }) => {
  const [profiles, setProfiles] = useState<UserProfile[]>(() => storage.getProfiles());
  const [activeProfile, setActiveProfile] = useState<UserProfile>(() => storage.getActiveProfile());

  // Modes: 'list' | 'create' | 'edit'
  const [mode, setMode] = useState<'list' | 'create' | 'edit'>('list');
  const [activeTab, setActiveTab] = useState<'profiles' | 'achievements'>('profiles');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form fields
  const [formName, setFormName] = useState('');
  const [formAge, setFormAge] = useState(4);
  const [formAvatar, setFormAvatar] = useState('👧');
  const [formDifficulty, setFormDifficulty] = useState<DifficultyLevel>('easy');

  // Delete confirmation
  const [profileToDelete, setProfileToDelete] = useState<UserProfile | null>(null);

  if (!isOpen) return null;

  const handleSelectProfile = (p: UserProfile) => {
    storage.setActiveProfile(p.id);
    setActiveProfile(p);
    onProfileChanged(p);
    audio.playChime();
    tts.speak(`Perfil de ${p.name} selecionado! Vamos nos divertir e cuidar da saúde!`);
    onClose();
  };

  const handleOpenCreate = () => {
    setFormName('');
    setFormAge(4);
    setFormAvatar('👧');
    setFormDifficulty('easy');
    setMode('create');
  };

  const handleOpenEdit = (e: React.MouseEvent, p: UserProfile) => {
    e.stopPropagation();
    setEditingId(p.id);
    setFormName(p.name);
    setFormAge(p.age);
    setFormAvatar(p.avatar);
    setFormDifficulty(p.difficulty);
    setMode('edit');
  };

  const handleConfirmDelete = (e: React.MouseEvent, p: UserProfile) => {
    e.stopPropagation();
    setProfileToDelete(p);
  };

  const executeDelete = () => {
    if (!profileToDelete) return;
    const remaining = storage.deleteProfile(profileToDelete.id);
    setProfiles(remaining);
    const newActive = storage.getActiveProfile();
    setActiveProfile(newActive);
    onProfileChanged(newActive);
    setProfileToDelete(null);
    audio.playBubblePop();
    tts.speak(`Perfil de ${profileToDelete.name} removido.`);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    if (mode === 'create') {
      const newProfile: UserProfile = {
        id: 'profile_' + Date.now(),
        name: formName.trim(),
        age: Number(formAge),
        avatar: formAvatar,
        difficulty: formDifficulty,
        stars: 5,
        completedActivities: {
          teeth: 0,
          plate: 0,
          hands: 0,
          doctor: 0,
          letters: []
        },
        stickersUnlocked: ['super_healthy'],
        totalTimeMinutes: 0,
        lastActiveDate: 'Hoje'
      };

      const updated = [...profiles, newProfile];
      storage.saveProfiles(updated);
      storage.setActiveProfile(newProfile.id);
      setProfiles(updated);
      setActiveProfile(newProfile);
      onProfileChanged(newProfile);
      setMode('list');
      tts.speak(`Perfil de ${newProfile.name} criado com sucesso! Ganhou cinco estrelinhas de boas-vindas!`);
      onClose();
    } else if (mode === 'edit' && editingId) {
      const updated = storage.editProfile(editingId, {
        name: formName.trim(),
        age: Number(formAge),
        avatar: formAvatar,
        difficulty: formDifficulty
      });
      setProfiles(updated);
      const currentActive = storage.getActiveProfile();
      setActiveProfile(currentActive);
      onProfileChanged(currentActive);
      setMode('list');
      setEditingId(null);
      tts.speak(`Perfil atualizado com sucesso!`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl p-5 sm:p-7 max-w-lg w-full shadow-2xl border-4 border-sky-300 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl sm:text-2xl font-black text-sky-900 flex items-center gap-2">
            <span>{mode === 'list' ? 'Perfis & Conquistas' : mode === 'create' ? 'Novo Perfil' : 'Editar Perfil'}</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X size={24} />
          </button>
        </div>

        {/* Parental Protection Notice */}
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-2.5 text-xs text-amber-900 font-bold">
          <span className="text-base">🔒</span>
          <span>Área protegida pelos Pais: Crianças utilizam apenas o seu perfil. Trocas e cadastros são restritos aos responsáveis.</span>
        </div>

        {/* Delete Confirmation Alert */}
        {profileToDelete && (
          <div className="mb-4 p-4 bg-rose-50 border-2 border-rose-300 rounded-2xl animate-in fade-in">
            <div className="flex items-start gap-3">
              <AlertCircle className="text-rose-600 shrink-0 mt-0.5" size={20} />
              <div className="flex-1 text-xs sm:text-sm text-slate-800">
                <p className="font-bold">Deseja excluir o perfil de {profileToDelete.name}?</p>
                <p className="text-slate-600 mt-0.5">As estrelas e histórico serão apagados.</p>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => setProfileToDelete(null)}
                    className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 font-bold text-xs text-slate-700 hover:bg-slate-100"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={executeDelete}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-black text-xs hover:bg-rose-700 shadow-sm"
                  >
                    Sim, Excluir
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {mode === 'list' ? (
          <div>
            {/* Tab Selector: Perfis vs Minhas Conquistas */}
            <div className="flex gap-2 mb-4 bg-sky-100/60 p-1 rounded-2xl border border-sky-200">
              <button
                onClick={() => {
                  audio.playBubblePop();
                  setActiveTab('profiles');
                }}
                className={`flex-1 py-2 px-3 rounded-xl font-black text-xs sm:text-sm transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'profiles'
                    ? 'bg-sky-600 text-white shadow-md'
                    : 'text-sky-900 hover:bg-sky-200/60'
                }`}
              >
                <span>👥 Perfis das Crianças</span>
              </button>
              <button
                onClick={() => {
                  audio.playBubblePop();
                  setActiveTab('achievements');
                  tts.speak(`Conquistas e troféus de ${activeProfile.name}! Veja suas medalhas ganhas!`);
                }}
                className={`flex-1 py-2 px-3 rounded-xl font-black text-xs sm:text-sm transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'achievements'
                    ? 'bg-amber-500 text-white shadow-md'
                    : 'text-amber-900 hover:bg-amber-100'
                }`}
              >
                <span>🏆 Minhas Conquistas</span>
              </button>
            </div>

            {activeTab === 'profiles' ? (
              <div>
                <p className="text-xs sm:text-sm text-slate-600 mb-4">
                  Escolha quem vai jogar agora para salvar o progresso, estrelinhas e troféus:
                </p>

                <div className="space-y-3 mb-6 max-h-72 overflow-y-auto p-1">
                  {profiles.map(p => {
                    const isActive = p.id === activeProfile.id;
                    return (
                      <div
                        key={p.id}
                        onClick={() => handleSelectProfile(p)}
                        className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                          isActive
                            ? 'border-sky-500 bg-sky-50 shadow-md ring-2 ring-sky-300'
                            : 'border-slate-200 hover:border-sky-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-3xl p-1.5 bg-white rounded-xl shadow-xs shrink-0">{p.avatar}</span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-black text-slate-800 text-base sm:text-lg truncate">{p.name}</span>
                              {isActive && <Check size={16} className="text-sky-600 shrink-0" />}
                            </div>
                            <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                              <span>{p.age} anos</span>
                              <span>•</span>
                              <span className="text-amber-500 font-bold flex items-center gap-0.5">
                                <Star size={11} fill="currentColor" /> {p.stars}
                              </span>
                            </div>
                            <div className="text-[11px] text-sky-700 font-semibold mt-0.5">
                              {p.difficulty === 'easy' ? 'Fase Sementinha (3-4a)' : 'Fase Campeão (5-6a)'}
                            </div>
                          </div>
                        </div>

                        {/* Action buttons: Edit & Delete */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={(e) => handleOpenEdit(e, p)}
                            title="Editar nome ou idade"
                            className="p-2 rounded-xl text-slate-500 hover:text-sky-700 hover:bg-sky-100 transition"
                          >
                            <Edit2 size={16} />
                          </button>
                          {profiles.length > 1 && (
                            <button
                              onClick={(e) => handleConfirmDelete(e, p)}
                              title="Excluir perfil"
                              className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={handleOpenCreate}
                  className="w-full py-3.5 px-4 rounded-2xl font-black text-sky-800 bg-sky-100 hover:bg-sky-200 flex items-center justify-center gap-2 transition"
                >
                  <Plus size={20} />
                  <span>Criar Novo Perfil de Criança</span>
                </button>
              </div>
            ) : (
              /* ACHIEVEMENTS & TROPHIES VIEW */
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-4 text-white shadow-md flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl p-2 bg-white/20 rounded-2xl backdrop-blur-md">
                      {activeProfile.avatar}
                    </span>
                    <div>
                      <h4 className="font-black text-base sm:text-lg">Conquistas de {activeProfile.name}</h4>
                      <p className="text-xs text-amber-100 font-medium">
                        Desbloqueie badges e troféus conforme conclui as atividades de saúde e histórias!
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 bg-white/20 backdrop-blur-md px-3.5 py-2 rounded-xl">
                    <span className="block text-[10px] uppercase font-bold text-amber-100">Estrelas</span>
                    <span className="text-lg font-black text-amber-200 flex items-center gap-1">
                      <Star size={16} fill="currentColor" /> {activeProfile.stars}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 max-h-72 overflow-y-auto p-1">
                  {BADGES_LIST.map((badge) => {
                    const unlocked = badge.checkUnlocked(activeProfile);
                    return (
                      <div
                        key={badge.id}
                        className={`p-3.5 rounded-2xl border-2 flex flex-col justify-between transition ${
                          unlocked
                            ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-300 shadow-sm'
                            : 'bg-slate-50 border-slate-200 opacity-60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className={`text-3xl p-2 rounded-2xl ${unlocked ? 'bg-amber-200 shadow-inner' : 'bg-slate-200'}`}>
                            {badge.emoji}
                          </span>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            unlocked ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-600'
                          }`}>
                            {unlocked ? 'Desbloqueado ✓' : 'Bloqueado 🔒'}
                          </span>
                        </div>

                        <div>
                          <h5 className="font-black text-slate-900 text-xs sm:text-sm">{badge.title}</h5>
                          <p className="text-[11px] text-slate-600 font-medium mt-0.5 leading-tight">{badge.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={() => setActiveTab('profiles')}
                  className="w-full py-3 px-4 rounded-2xl font-black text-slate-700 bg-slate-100 hover:bg-slate-200 text-xs sm:text-sm transition"
                >
                  Voltar para Lista de Perfis
                </button>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Nome da Criança</label>
              <input
                type="text"
                required
                value={formName}
                onChange={e => setFormName(e.target.value)}
                placeholder="Ex: Sofia, Bento, Lucas..."
                className="w-full text-base font-bold py-2.5 px-4 rounded-xl border-2 border-slate-300 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Idade</label>
                <select
                  value={formAge}
                  onChange={e => {
                    const age = Number(e.target.value);
                    setFormAge(age);
                    setFormDifficulty(age <= 4 ? 'easy' : 'medium');
                  }}
                  className="w-full py-2.5 px-3 rounded-xl border-2 border-slate-300 font-bold text-slate-700 focus:outline-none focus:border-sky-500 text-sm"
                >
                  <option value={3}>3 anos</option>
                  <option value={4}>4 anos</option>
                  <option value={5}>5 anos</option>
                  <option value={6}>6 anos</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Nível do Jogo</label>
                <select
                  value={formDifficulty}
                  onChange={e => setFormDifficulty(e.target.value as DifficultyLevel)}
                  className="w-full py-2.5 px-3 rounded-xl border-2 border-slate-300 font-bold text-slate-700 focus:outline-none focus:border-sky-500 text-sm"
                >
                  <option value="easy">Sementinha (3-4 anos)</option>
                  <option value="medium">Campeão (5-6 anos)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Escolha um Mascote</label>
              <div className="flex flex-wrap gap-2 justify-center bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                {AVATAR_OPTIONS.map(emoji => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setFormAvatar(emoji)}
                    className={`text-2xl p-2 rounded-xl transition ${
                      formAvatar === emoji ? 'bg-sky-200 ring-2 ring-sky-500 scale-110' : 'hover:bg-slate-200'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setMode('list')}
                className="flex-1 py-3 px-4 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 text-sm"
              >
                Voltar
              </button>
              <button
                type="submit"
                className="flex-1 py-3 px-4 rounded-xl font-black text-white bg-sky-500 hover:bg-sky-600 shadow-md text-sm"
              >
                {mode === 'create' ? 'Salvar Perfil' : 'Atualizar Dados'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

import { UserProfile, SchoolSettings, ChatMessage, ScheduledActivity } from '../types';

const PROFILES_KEY = 'saude_kids_profiles';
const ACTIVE_PROFILE_KEY = 'saude_kids_active_profile_id';
const SCHOOL_SETTINGS_KEY = 'saude_kids_school_settings';
const CHAT_KEY = 'saude_kids_chat_history';
const SCHEDULE_KEY = 'saude_kids_schedule';

const DEFAULT_PROFILES: UserProfile[] = [
  {
    id: 'profile_1',
    name: 'Sofia',
    age: 4,
    avatar: '👧',
    difficulty: 'easy',
    stars: 18,
    completedActivities: {
      teeth: 3,
      plate: 2,
      hands: 3,
      doctor: 1,
      letters: ['A', 'B', 'C', 'D']
    },
    stickersUnlocked: ['dentist_hero', 'letter_master', 'hand_clean'],
    totalTimeMinutes: 42,
    lastActiveDate: 'Hoje'
  },
  {
    id: 'profile_2',
    name: 'Lucas',
    age: 5,
    avatar: '👦',
    difficulty: 'medium',
    stars: 26,
    completedActivities: {
      teeth: 4,
      plate: 4,
      hands: 3,
      doctor: 2,
      letters: ['A', 'B', 'C', 'D', 'E', 'F', 'S']
    },
    stickersUnlocked: ['dentist_hero', 'chef_nature', 'hand_clean', 'brave_heart', 'letter_master'],
    totalTimeMinutes: 65,
    lastActiveDate: 'Ontem'
  }
];

const DEFAULT_SETTINGS: SchoolSettings = {
  schoolName: 'Escola Pequenos Gigantes',
  logoEmoji: '🏥',
  brandColor: 'sky',
  classroomSyncEnabled: true,
  calendarRemindersEnabled: true,
  parentPin: '1234'
};

const DEFAULT_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    sender: 'teacher',
    text: 'Olá! Sou a Enfermeira Mel. Como posso ajudar com a saúde e hábitos do seu pequeno hoje?',
    timestamp: '09:00'
  },
  {
    id: 'm2',
    sender: 'parent',
    text: 'Bom dia enfermeira! A Sofia adorou o jogo dos dentes, agora escova cantando a musiquinha!',
    timestamp: '09:15'
  },
  {
    id: 'm3',
    sender: 'teacher',
    text: 'Que notícia maravilhosa! A música ajuda a fixar o hábito lúdico de 2 minutos. Parabéns pela dedicação!',
    timestamp: '09:18'
  }
];

const DEFAULT_SCHEDULE: ScheduledActivity[] = [
  { id: 'sch1', title: 'Escovação Divertida da Manhã', date: 'Hoje', time: '08:00', completed: true, type: 'teeth' },
  { id: 'sch2', title: 'Desafio do Prato com Legumes Coloridos', date: 'Hoje', time: '12:00', completed: true, type: 'plate' },
  { id: 'sch3', title: 'Traçado das Letras S e A (Saúde & Água)', date: 'Hoje', time: '15:30', completed: false, type: 'alphabet' },
  { id: 'sch4', title: 'Lavar as mãos antes do Jantar', date: 'Hoje', time: '19:00', completed: false, type: 'hands' },
  { id: 'sch5', title: 'Hora de Dormir e Histórias Relaxantes', date: 'Hoje', time: '20:30', completed: false, type: 'sleep' }
];

export const storage = {
  getProfiles(): UserProfile[] {
    try {
      const data = localStorage.getItem(PROFILES_KEY);
      if (!data) {
        localStorage.setItem(PROFILES_KEY, JSON.stringify(DEFAULT_PROFILES));
        return DEFAULT_PROFILES;
      }
      return JSON.parse(data);
    } catch {
      return DEFAULT_PROFILES;
    }
  },

  saveProfiles(profiles: UserProfile[]) {
    try {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    } catch (e) {
      console.error(e);
    }
  },

  getActiveProfile(): UserProfile {
    const profiles = this.getProfiles();
    const activeId = localStorage.getItem(ACTIVE_PROFILE_KEY);
    const found = profiles.find(p => p.id === activeId);
    if (found) return found;
    if (profiles.length > 0) {
      localStorage.setItem(ACTIVE_PROFILE_KEY, profiles[0].id);
      return profiles[0];
    }
    return DEFAULT_PROFILES[0];
  },

  setActiveProfile(id: string) {
    localStorage.setItem(ACTIVE_PROFILE_KEY, id);
  },

  updateActiveProfile(updater: (prev: UserProfile) => UserProfile) {
    const profiles = this.getProfiles();
    const active = this.getActiveProfile();
    const updated = updater(active);
    const newProfiles = profiles.map(p => p.id === updated.id ? updated : p);
    this.saveProfiles(newProfiles);
    return updated;
  },

  addStar(amount: number = 1) {
    return this.updateActiveProfile(prev => ({
      ...prev,
      stars: prev.stars + amount
    }));
  },

  unlockSticker(stickerId: string) {
    return this.updateActiveProfile(prev => {
      if (prev.stickersUnlocked.includes(stickerId)) return prev;
      return {
        ...prev,
        stickersUnlocked: [...prev.stickersUnlocked, stickerId],
        stars: prev.stars + 5
      };
    });
  },

  recordLetterCompleted(char: string) {
    return this.updateActiveProfile(prev => {
      const letters = prev.completedActivities.letters.includes(char)
        ? prev.completedActivities.letters
        : [...prev.completedActivities.letters, char];
      return {
        ...prev,
        stars: prev.stars + 3,
        completedActivities: {
          ...prev.completedActivities,
          letters
        }
      };
    });
  },

  editProfile(id: string, updates: Partial<UserProfile>): UserProfile[] {
    const profiles = this.getProfiles();
    const updated = profiles.map(p => p.id === id ? { ...p, ...updates } : p);
    this.saveProfiles(updated);
    return updated;
  },

  deleteProfile(id: string): UserProfile[] {
    const profiles = this.getProfiles();
    const filtered = profiles.filter(p => p.id !== id);
    const result = filtered.length > 0 ? filtered : DEFAULT_PROFILES;
    this.saveProfiles(result);
    const active = this.getActiveProfile();
    if (active.id === id) {
      this.setActiveProfile(result[0].id);
    }
    return result;
  },

  saveGalleryArtwork(artwork: { id: string; title: string; thumbnail: string; date: string }) {
    return this.updateActiveProfile(prev => {
      const existing = prev.galleryArtwork || [];
      return {
        ...prev,
        stars: prev.stars + 4,
        galleryArtwork: [artwork, ...existing]
      };
    });
  },

  recordActivityCompleted(type: 'teeth' | 'plate' | 'hands' | 'doctor' | 'coloring' | 'wordbuilder' | 'maze' | 'memory') {
    return this.updateActiveProfile(prev => {
      const count = prev.completedActivities[type] || 0;
      return {
        ...prev,
        stars: prev.stars + 2,
        totalTimeMinutes: prev.totalTimeMinutes + 5,
        completedActivities: {
          ...prev.completedActivities,
          [type]: count + 1
        }
      };
    });
  },

  getSettings(): SchoolSettings {
    try {
      const data = localStorage.getItem(SCHOOL_SETTINGS_KEY);
      return data ? JSON.parse(data) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: SchoolSettings) {
    try {
      localStorage.setItem(SCHOOL_SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error(e);
    }
  },

  getChatMessages(): ChatMessage[] {
    try {
      const data = localStorage.getItem(CHAT_KEY);
      return data ? JSON.parse(data) : DEFAULT_MESSAGES;
    } catch {
      return DEFAULT_MESSAGES;
    }
  },

  addChatMessage(msg: Omit<ChatMessage, 'id' | 'timestamp'>): ChatMessage[] {
    const list = this.getChatMessages();
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newMsg: ChatMessage = {
      ...msg,
      id: 'm_' + Date.now(),
      timestamp: timeStr
    };
    const updated = [...list, newMsg];
    try {
      localStorage.setItem(CHAT_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    return updated;
  },

  getSchedule(): ScheduledActivity[] {
    try {
      const data = localStorage.getItem(SCHEDULE_KEY);
      return data ? JSON.parse(data) : DEFAULT_SCHEDULE;
    } catch {
      return DEFAULT_SCHEDULE;
    }
  },

  toggleSchedule(id: string): ScheduledActivity[] {
    const schedule = this.getSchedule();
    const updated = schedule.map(item => item.id === id ? { ...item, completed: !item.completed } : item);
    try {
      localStorage.setItem(SCHEDULE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    return updated;
  }
};

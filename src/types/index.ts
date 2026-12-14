export type ModuleId = 
  | 'home' 
  | 'teeth' 
  | 'plate' 
  | 'hands' 
  | 'doctor' 
  | 'alphabet' 
  | 'songs' 
  | 'stickers' 
  | 'parent'
  | 'coloring'
  | 'wordbuilder'
  | 'maze'
  | 'memory'
  | 'stories';

export type DifficultyLevel = 'easy' | 'medium'; // easy = 3-4 anos, medium = 5-6 anos

export interface GalleryItem {
  id: string;
  title: string;
  thumbnail: string;
  date: string;
}

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  avatar: string;
  difficulty: DifficultyLevel;
  stars: number;
  completedActivities: {
    teeth: number;
    plate: number;
    hands: number;
    doctor: number;
    letters: string[];
    coloring?: number;
    wordbuilder?: number;
    maze?: number;
    memory?: number;
    stories?: number;
  };
  stickersUnlocked: string[];
  galleryArtwork?: GalleryItem[];
  totalTimeMinutes: number;
  lastActiveDate: string;
}

export interface SongItem {
  id: string;
  title: string;
  theme: string;
  lyrics: string[];
  tempo: number;
  notes: Array<{ note: string; duration: number }>;
}

export interface LetterGuide {
  char: string;
  word: string;
  category: string;
  description: string;
  points: Array<{ x: number; y: number }>;
  strokeOrder: string;
}

export interface SchoolSettings {
  schoolName: string;
  logoEmoji: string;
  brandColor: string;
  classroomSyncEnabled: boolean;
  calendarRemindersEnabled: boolean;
  parentPin: string;
}

export interface ChatMessage {
  id: string;
  sender: 'parent' | 'teacher';
  text: string;
  timestamp: string;
}

export interface ScheduledActivity {
  id: string;
  title: string;
  date: string;
  time: string;
  completed: boolean;
  type: string;
}

// School Management & SaaS Multi-tenant Types
export type SchoolRole = 'superadmin' | 'director' | 'teacher' | 'student';

export interface SchoolUser {
  id: string;
  name: string;
  email: string;
  role: SchoolRole;
  schoolId?: string;
  classId?: string;
  matricula?: string;
  avatar?: string;
  phone?: string;
}

export interface School {
  id: string;
  name: string;
  cnpj: string;
  contactName: string;
  phone: string;
  email: string;
  plan: 'basico' | 'pro' | 'rede_completa';
  monthlyFee: number;
  status: 'active' | 'pending' | 'blocked';
  billingDay: number;
  nextBillingDate: string;
  createdAt: string;
}

export interface Classroom {
  id: string;
  schoolId: string;
  name: string;
  grade: string;
  teacherId: string;
  teacherName: string;
  allowedModules: ModuleId[];
  studentCount: number;
}

export interface StudentAccount {
  id: string;
  schoolId: string;
  classId: string;
  name: string;
  matricula: string;
  pin: string;
  age: number;
  avatar: string;
  stars: number;
  guardianName?: string;
  guardianPhone?: string;
  completedLessons: {
    health: number;
    literacy: number;
    music: number;
  };
}

export interface HealthTip {
  id: string;
  title: string;
  text: string;
  category: 'nutrition' | 'hygiene' | 'teeth' | 'sleep' | 'activity' | 'water';
  emoji: string;
  author: string;
}

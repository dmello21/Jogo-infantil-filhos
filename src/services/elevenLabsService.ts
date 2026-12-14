/**
 * Unified ElevenLabs & AI Voice Service (`elevenLabsService.ts`)
 * Manages emotional voice contexts (Tia Mel, Tia Clara, Amiguinho Rafa, Tio Beto),
 * enables individual voice selection per character with localStorage persistence,
 * and maintains an intelligent audio cache to eliminate latency and guarantee
 * consistent, human-like voice synthesis across all application modules.
 */

export interface ElevenVoiceOption {
  id: string;
  name: string;
  gender: 'female' | 'male';
  tag: string;
  description: string;
  samplePhrase: string;
}

export const AVAILABLE_ELEVEN_VOICES: ElevenVoiceOption[] = [
  {
    id: 'EXAVITQu4vr4xnSDxMaL',
    name: 'Rachel (Doce & Maternal)',
    gender: 'female',
    tag: 'Recomendada para Tia Mel',
    description: 'Voz feminina doce, acolhedora, carinhosa e maternal. Ideal para contar histórias com afeto.',
    samplePhrase: 'Olá meu amor! Eu sou a Tia Mel, sua amiguinha contadora de histórias!',
  },
  {
    id: 'AZnzlk1XvdvUeBnXmlld',
    name: 'Domi (Professora & Serena)',
    gender: 'female',
    tag: 'Recomendada para Tia Clara',
    description: 'Voz suave, calma, musical e pedagógica. Perfeita para ensinar letrinhas e canções.',
    samplePhrase: 'Oi querida criança! Eu sou a Tia Clara, vamos aprender e cantar juntos!',
  },
  {
    id: 'VR6AewLTigWG4xSOukaG',
    name: 'Adam (Jovem & Animado)',
    gender: 'male',
    tag: 'Recomendada para Amiguinho Rafa',
    description: 'Voz jovem, alegre, dinâmica e brincalhona de amiguinho de infância pronto para brincar.',
    samplePhrase: 'E aí amigão! Eu sou o Rafa! Vamos viver muitas aventuras saudáveis!',
  },
  {
    id: 'TxGEqnHWrfWFTfGW9XjX',
    name: 'Josh (Caloroso & Protetor)',
    gender: 'male',
    tag: 'Recomendada para Tio Beto / Papai',
    description: 'Voz masculina encorpada, calorosa, firme, protetora e amiga para conselhos sábios.',
    samplePhrase: 'Olá pequeno campeão! Sou o Tio Beto! Estou aqui para cuidar de você!',
  },
  {
    id: 'piTKgcLEGmPE4e6mEKli',
    name: 'Nicole (Suave & Carinhosa)',
    gender: 'female',
    tag: 'Alternativa Doce',
    description: 'Voz feminina tranquila e reconfortante, com tom acolhedor e ritmo agradável.',
    samplePhrase: 'Respire fundo e sorria, hoje o dia vai ser maravilhoso!',
  },
  {
    id: 'MF3mGyEYCl7XYWbV9V6O',
    name: 'Elli (Jovem & Amigável)',
    gender: 'female',
    tag: 'Alternativa Jovem',
    description: 'Voz feminina jovem, alegre e comunicativa, com energia contagiante.',
    samplePhrase: 'Que legal estar aqui com você para brincar e aprender!',
  },
  {
    id: 'IKne3meq5aSn9XLyUdCD',
    name: 'Charlie (Aventureiro & Curioso)',
    gender: 'male',
    tag: 'Alternativa Divertida',
    description: 'Voz animada e expressiva, cheia de curiosidade e entusiasmo.',
    samplePhrase: 'Vamos descobrir coisas novas e cuidar da nossa saúde!',
  },
  {
    id: 'ErXwobaYiN019PkySvjV',
    name: 'Antoni (Amigo & Seguro)',
    gender: 'male',
    tag: 'Alternativa Firme',
    description: 'Voz masculina acolhedora, clara e segura, transmitindo confiança.',
    samplePhrase: 'Muito bem! Você está fazendo um excelente trabalho!',
  },
];

export interface CharacterVoiceConfig {
  characterId: string;
  name: string;
  persona: string;
  emoji: string;
  voiceId: string; // ElevenLabs Voice ID
  voiceName: string;
  geminiVoice: string; // Fallback Gemini model persona: Kore, Zephyr, Puck, Charon
  pitch: number;
  rate: number;
  browserVoiceName?: string;
  emotionalPrompt: string;
}

export const DEFAULT_CHARACTER_CONFIGS: Record<string, CharacterVoiceConfig> = {
  tiamel: {
    characterId: 'tiamel',
    name: 'Tia Mel (Narradora Principal)',
    persona: 'Enfermeira Doce & Contadora de Histórias',
    emoji: '🌸',
    voiceId: 'EXAVITQu4vr4xnSDxMaL',
    voiceName: 'Rachel (Doce & Maternal)',
    geminiVoice: 'Kore',
    pitch: 1.00,
    rate: 0.92,
    emotionalPrompt: 'Voz brasileira extremamente natural, doce, maternal, afetuosa e acolhedora de enfermeira e contadora de histórias para crianças',
  },
  tiaclara: {
    characterId: 'tiaclara',
    name: 'Tia Clara',
    persona: 'Professora de Música e Letrinhas',
    emoji: '👩‍🏫',
    voiceId: 'AZnzlk1XvdvUeBnXmlld',
    voiceName: 'Domi (Professora & Serena)',
    geminiVoice: 'Zephyr',
    pitch: 1.03,
    rate: 0.96,
    emotionalPrompt: 'Voz brasileira suave, paciente, musical, alegre e pedagógica de professora e educadora infantil cantando com carinho',
  },
  rafa: {
    characterId: 'rafa',
    name: 'Amiguinho Rafa',
    persona: 'Companheiro Alegre de Aventuras',
    emoji: '🦸',
    voiceId: 'VR6AewLTigWG4xSOukaG',
    voiceName: 'Adam (Jovem & Animado)',
    geminiVoice: 'Puck',
    pitch: 1.05,
    rate: 1.02,
    emotionalPrompt: 'Voz masculina infantil/jovem vibrante, enérgica, divertida e alegre de amiguinho de infância empolgado',
  },
  tiobeto: {
    characterId: 'tiobeto',
    name: 'Tio Beto / Papai',
    persona: 'Voz Mais Grave e Protetora',
    emoji: '👨‍🌾',
    voiceId: 'TxGEqnHWrfWFTfGW9XjX',
    voiceName: 'Josh (Caloroso & Protetor)',
    geminiVoice: 'Charon',
    pitch: 0.95,
    rate: 0.92,
    emotionalPrompt: 'Voz masculina adulta grave, calorosa, protetora, melodiosa e afetuosa de papai',
  },
};

const STORAGE_KEY_CONFIGS = 'saude_kids_character_voice_settings';
const STORAGE_KEY_ACTIVE = 'saude_kids_active_character';

class ElevenLabsService {
  private activeCharacterId: string = 'tiamel';
  private characterConfigs: Record<string, CharacterVoiceConfig> = { ...DEFAULT_CHARACTER_CONFIGS };
  private audioCache: Map<string, string> = new Map(); // cacheKey -> base64 audio
  private isSpeaking: boolean = false;
  private currentAudio: HTMLAudioElement | null = null;
  private stateListeners: Array<(speaking: boolean) => void> = [];
  private changeListeners: Array<() => void> = [];
  private activeUtterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      if (typeof window === 'undefined') return;

      const savedActive = localStorage.getItem(STORAGE_KEY_ACTIVE);
      if (savedActive && this.characterConfigs[savedActive]) {
        this.activeCharacterId = savedActive;
      }

      const savedConfigs = localStorage.getItem(STORAGE_KEY_CONFIGS);
      if (savedConfigs) {
        const parsed = JSON.parse(savedConfigs);
        this.characterConfigs = {
          ...DEFAULT_CHARACTER_CONFIGS,
          ...parsed,
        };
      }
    } catch (e) {
      console.warn('Error loading voice settings from localStorage:', e);
    }
  }

  private saveToStorage() {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem(STORAGE_KEY_ACTIVE, this.activeCharacterId);
      localStorage.setItem(STORAGE_KEY_CONFIGS, JSON.stringify(this.characterConfigs));
    } catch (e) {
      console.warn('Error saving voice settings to localStorage:', e);
    }
  }

  public getActiveCharacterId(): string {
    return this.activeCharacterId;
  }

  public getActiveCharacter(): CharacterVoiceConfig {
    return this.getCharacterConfig(this.activeCharacterId);
  }

  public setActiveCharacter(characterId: string) {
    const normalized = this.normalizeCharacterId(characterId);
    this.activeCharacterId = normalized;
    this.saveToStorage();
    this.notifyChange();
  }

  public getCharacterConfig(characterId: string): CharacterVoiceConfig {
    const normalized = this.normalizeCharacterId(characterId);
    return this.characterConfigs[normalized] || DEFAULT_CHARACTER_CONFIGS[normalized] || DEFAULT_CHARACTER_CONFIGS.tiamel;
  }

  public getAllCharacterConfigs(): Record<string, CharacterVoiceConfig> {
    return { ...this.characterConfigs };
  }

  public setCharacterConfig(characterId: string, partial: Partial<CharacterVoiceConfig>) {
    const normalized = this.normalizeCharacterId(characterId);
    const existing = this.getCharacterConfig(normalized);
    this.characterConfigs[normalized] = {
      ...existing,
      ...partial,
    };
    this.saveToStorage();
    this.notifyChange();
  }

  public setCharacterVoice(characterId: string, voiceId: string, voiceName?: string) {
    const normalized = this.normalizeCharacterId(characterId);
    const foundOption = AVAILABLE_ELEVEN_VOICES.find(v => v.id === voiceId);
    const resolvedName = voiceName || foundOption?.name || 'Voz Personalizada';

    this.setCharacterConfig(normalized, {
      voiceId,
      voiceName: resolvedName,
    });
  }

  public setCharacterTuning(characterId: string, tuning: { pitch?: number; rate?: number }) {
    const normalized = this.normalizeCharacterId(characterId);
    this.setCharacterConfig(normalized, tuning);
  }

  public getAvailableVoices(): ElevenVoiceOption[] {
    return [...AVAILABLE_ELEVEN_VOICES];
  }

  public normalizeCharacterId(character: string): string {
    const low = (character || '').toLowerCase();
    if (low.includes('clara') || low.includes('zephyr')) return 'tiaclara';
    if (low.includes('rafa') || low.includes('puck') || low.includes('amiguinho')) return 'rafa';
    if (low.includes('beto') || low.includes('charon') || low.includes('pai') || low.includes('fenrir')) return 'tiobeto';
    return 'tiamel';
  }

  public subscribeState(listener: (speaking: boolean) => void) {
    this.stateListeners.push(listener);
    return () => {
      this.stateListeners = this.stateListeners.filter(l => l !== listener);
    };
  }

  public subscribe(listener: () => void) {
    this.changeListeners.push(listener);
    return () => {
      this.changeListeners = this.changeListeners.filter(l => l !== listener);
    };
  }

  private notifyState(speaking: boolean) {
    this.isSpeaking = speaking;
    this.stateListeners.forEach(l => {
      try { l(speaking); } catch {}
    });
  }

  private notifyChange() {
    this.changeListeners.forEach(l => {
      try { l(); } catch {}
    });
  }

  public getVoiceName(characterId?: string): string {
    const config = this.getCharacterConfig(characterId || this.activeCharacterId);
    return config.name.replace(/\s*\(.*\)/, '');
  }

  public stop() {
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {}
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {}
    }
    this.notifyState(false);
  }

  public cleanTextForSpeech(text: string): string {
    return (text || '')
      // Remove all emojis and decorative symbols
      .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}]/gu, '')
      .replace(/[^\w\s\d.,!?'áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ-]/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Main speech execution
   * Priority:
   * 1. Check in-memory audio cache for 0ms instant replay
   * 2. Request ElevenLabs / Gemini Neural Synthesis via /api/tts
   * 3. Fallback to Natural Web Speech with character-specific acoustic profile
   */
  public async speakText(
    text: string,
    options?: { characterId?: string; voice?: string; voiceId?: string; onEnd?: () => void; forceServer?: boolean; rate?: number; pitch?: number }
  ) {
    const cleaned = this.cleanTextForSpeech(text);
    if (!cleaned) {
      if (options?.onEnd) options.onEnd();
      return;
    }

    this.stop();

    const charKey = options?.characterId
      ? this.normalizeCharacterId(options.characterId)
      : options?.voice
      ? this.normalizeCharacterId(options.voice)
      : this.activeCharacterId;

    const config = this.getCharacterConfig(charKey);
    const chosenVoiceId = options?.voiceId || config.voiceId;
    const cacheKey = `${config.characterId}:::${chosenVoiceId}:::${cleaned.toLowerCase()}`;

    // 1. Check audio cache (0ms instant replay)
    if (this.audioCache.has(cacheKey)) {
      const base64 = this.audioCache.get(cacheKey)!;
      this.playBase64Audio(base64, cleaned, config, options);
      return;
    }

    // 2. Call server /api/tts (ElevenLabs or Gemini TTS)
    try {
      this.notifyState(true);
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleaned,
          voice: config.geminiVoice,
          voiceId: chosenVoiceId,
          characterId: config.characterId,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.audio) {
          if (this.audioCache.size > 500) {
            const firstKey = this.audioCache.keys().next().value;
            if (firstKey) this.audioCache.delete(firstKey);
          }
          this.audioCache.set(cacheKey, data.audio);
          this.playBase64Audio(data.audio, cleaned, config, options);
          return;
        }
      }
    } catch (err) {
      console.warn('TTS request notice, activating natural fallback:', err);
    }

    // 3. Fallback: Speak with natural browser speech synthesis using character profile
    this.speakWithBrowserFallback(cleaned, config, options);
  }

  public testVoice(characterId?: string, phrase?: string) {
    const targetChar = characterId ? this.normalizeCharacterId(characterId) : this.activeCharacterId;
    const config = this.getCharacterConfig(targetChar);

    let defaultPhrase = 'Olá meu amor! Eu sou a Tia Mel, sua amiguinha contadora de histórias! Vamos aprender e brincar juntinhos!';
    if (targetChar === 'tiaclara') {
      defaultPhrase = 'Oi querida criança! Eu sou a Tia Clara, professora de música e letrinhas! Vamos cantar e descobrir coisas incríveis juntos!';
    } else if (targetChar === 'rafa') {
      defaultPhrase = 'E aí amigão! Eu sou o Rafa! Vamos viver muitas aventuras no Clube da Saúde Kids!';
    } else if (targetChar === 'tiobeto') {
      defaultPhrase = 'Olá pequeno campeão! Sou o Tio Beto! Estou aqui para ensinar você a crescer forte, saudável e cuidar bem de você!';
    }

    const textToSpeak = phrase || defaultPhrase;
    this.speakText(textToSpeak, { characterId: targetChar });
  }

  public async singLine(text: string, onEnd?: () => void) {
    await this.speakText(text, {
      characterId: this.activeCharacterId,
      pitch: 1.03,
      rate: 0.94,
      onEnd,
    });
  }

  private playBase64Audio(
    base64: string,
    fallbackText: string,
    config: CharacterVoiceConfig,
    options?: { onEnd?: () => void; rate?: number; pitch?: number }
  ) {
    try {
      const audioUrl = `data:audio/mpeg;base64,${base64}`;
      const audioEl = new Audio(audioUrl);
      this.currentAudio = audioEl;

      audioEl.onplay = () => this.notifyState(true);
      audioEl.onended = () => {
        this.notifyState(false);
        this.currentAudio = null;
        if (options?.onEnd) options.onEnd();
      };
      audioEl.onerror = () => {
        this.notifyState(false);
        this.currentAudio = null;
        this.speakWithBrowserFallback(fallbackText, config, options);
      };

      audioEl.play().catch(() => {
        this.notifyState(false);
        this.speakWithBrowserFallback(fallbackText, config, options);
      });
    } catch {
      this.notifyState(false);
      this.speakWithBrowserFallback(fallbackText, config, options);
    }
  }

  private speakWithBrowserFallback(
    text: string,
    config: CharacterVoiceConfig,
    options?: { onEnd?: () => void; rate?: number; pitch?: number }
  ) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.notifyState(false);
      if (options?.onEnd) options.onEnd();
      return;
    }

    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      this.activeUtterance = utterance;
      utterance.lang = 'pt-BR';

      // Acoustic calibration per character: avoid extreme high/low robotic pitch
      utterance.pitch = options?.pitch ?? config.pitch ?? 1.00;
      utterance.rate = options?.rate ?? config.rate ?? 0.92;

      // Select distinct voice based on character gender & profile
      const voices = window.speechSynthesis.getVoices();
      const ptVoices = voices.filter(v => v.lang.toLowerCase().replace('_', '-').startsWith('pt'));

      if (ptVoices.length > 0) {
        if (config.characterId === 'rafa' || config.characterId === 'tiobeto') {
          // Look for male/natural voice
          const maleVoice = ptVoices.find(v => {
            const n = v.name.toLowerCase();
            return n.includes('antonio') || n.includes('daniel') || n.includes('felipe') || n.includes('homem') || n.includes('male') || n.includes('thiago') || n.includes('ricardo');
          });
          if (maleVoice) utterance.voice = maleVoice;
        } else {
          // Look for gentle natural female voice (Francisca, Luciana, Leticia, Thalita, etc.)
          const naturalFemale = ptVoices.find(v => {
            const n = v.name.toLowerCase();
            const isMale = n.includes('antonio') || n.includes('daniel') || n.includes('felipe') || n.includes('homem') || n.includes('male') || n.includes('thiago');
            return !isMale && (n.includes('natural') || n.includes('francisca') || n.includes('luciana') || n.includes('leticia') || n.includes('thalita') || n.includes('heloisa'));
          });
          if (naturalFemale) {
            utterance.voice = naturalFemale;
          } else {
            // Find any non-male pt voice
            const nonMale = ptVoices.find(v => {
              const n = v.name.toLowerCase();
              return !n.includes('antonio') && !n.includes('daniel') && !n.includes('felipe') && !n.includes('homem') && !n.includes('male');
            });
            if (nonMale) utterance.voice = nonMale;
          }
        }
      }

      utterance.onstart = () => this.notifyState(true);
      const finish = () => {
        this.notifyState(false);
        this.activeUtterance = null;
        if (options?.onEnd) {
          const cb = options.onEnd;
          options.onEnd = undefined;
          cb();
        }
      };
      utterance.onend = finish;
      utterance.onerror = finish;

      window.speechSynthesis.speak(utterance);
    } catch {
      this.notifyState(false);
      if (options?.onEnd) options.onEnd();
    }
  }

  public clearAudioCache() {
    this.audioCache.clear();
  }
}

export const elevenLabsService = new ElevenLabsService();

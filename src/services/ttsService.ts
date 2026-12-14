/**
 * Unified Text-to-Speech (TTS) Service
 * Fully integrated with `elevenLabsService.ts`
 *
 * Provides:
 * 1. Expressive, human-like voice synthesis with per-character emotional contexts:
 *    - Tia Mel (Enfermeira Doce & Contadora de Histórias) - Rachel / Kore
 *    - Tia Clara (Professora de Música e Letrinhas) - Domi / Zephyr
 *    - Amiguinho Rafa (Companheiro Alegre de Aventuras) - Adam / Puck
 *    - Tio Beto / Papai (Voz Protetora e Amiga) - Josh / Charon
 * 2. Instant 0ms audio cache avoiding redundant requests across all modules.
 * 3. Individual voice configuration and per-character acoustic calibration.
 * 4. Automatic text sanitizer eliminating robotic pronunciation of emojis/symbols.
 */

import { elevenLabsService, CharacterVoiceConfig } from './elevenLabsService';

export interface CharacterVoiceTune {
  voiceName?: string;
  pitch: number;
  rate: number;
}

export const DEFAULT_CHARACTER_TUNINGS: Record<string, CharacterVoiceTune> = {
  tiamel: { pitch: 1.00, rate: 0.92 },
  Kore: { pitch: 1.00, rate: 0.92 },
  tiaclara: { pitch: 1.03, rate: 0.96 },
  Zephyr: { pitch: 1.03, rate: 0.96 },
  rafa: { pitch: 1.05, rate: 1.02 },
  Puck: { pitch: 1.05, rate: 1.02 },
  tiobeto: { pitch: 0.95, rate: 0.92 },
  Charon: { pitch: 0.95, rate: 0.92 },
};

export type VoiceEngine = 'gemini' | 'browser';

export interface GeminiVoiceOption {
  id: string;
  name: string;
  persona: string;
  description: string;
  emoji: string;
}

export const GEMINI_VOICE_OPTIONS: GeminiVoiceOption[] = [
  {
    id: 'Kore',
    name: 'Tia Mel (Narradora Principal)',
    persona: 'Enfermeira Doce & Contadora de Histórias',
    description: 'Voz feminina doce, maternal, carinhosa, expressiva e acolhedora. Padrão do aplicativo.',
    emoji: '🌸',
  },
  {
    id: 'Zephyr',
    name: 'Tia Clara',
    persona: 'Professora de Música e Letrinhas',
    description: 'Voz suave, calma, doce, musical e com entonação serena de educadora infantil.',
    emoji: '👩‍🏫',
  },
  {
    id: 'Puck',
    name: 'Amiguinho Rafa',
    persona: 'Companheiro Alegre de Aventuras',
    description: 'Voz dinâmica, jovem, vibrante, animada e brincalhona de amiguinho de infância.',
    emoji: '🦸',
  },
  {
    id: 'Charon',
    name: 'Tio Beto / Papai',
    persona: 'Voz Mais Grave e Protetora',
    description: 'Voz masculina encorpada, calorosa, firme, protetora e amiga para conselhos sábios.',
    emoji: '👨‍🌾',
  },
];

class TTSService {
  private enabled: boolean = true;
  private engine: VoiceEngine = 'gemini';
  private selectedBrowserVoiceName: string = '';
  private voiceListeners: Array<(voice: string) => void> = [];

  constructor() {
    // Listen to changes in elevenLabsService
    elevenLabsService.subscribe(() => {
      const activeChar = elevenLabsService.getActiveCharacter();
      this.notifyVoiceChange(activeChar.geminiVoice);
    });
  }

  public getEngine(): VoiceEngine {
    return this.engine;
  }

  public setEngine(engine: VoiceEngine) {
    this.engine = engine;
    try {
      localStorage.setItem('saude_kids_voice_engine', engine);
    } catch {}
  }

  public getVoiceName(): string {
    const active = elevenLabsService.getActiveCharacter();
    return active.name.replace(/\s*\(.*\)/, '');
  }

  public getVoicePersona(): string {
    const active = elevenLabsService.getActiveCharacter();
    return active.persona;
  }

  public getGeminiVoice(): string {
    return elevenLabsService.getActiveCharacter().geminiVoice;
  }

  public setGeminiVoice(voice: string) {
    const v = voice.toLowerCase();
    if (v.includes('clara') || v.includes('zephyr')) {
      elevenLabsService.setActiveCharacter('tiaclara');
    } else if (v.includes('rafa') || v.includes('puck') || v.includes('amiguinho')) {
      elevenLabsService.setActiveCharacter('rafa');
    } else if (v.includes('beto') || v.includes('charon') || v.includes('pai')) {
      elevenLabsService.setActiveCharacter('tiobeto');
    } else {
      elevenLabsService.setActiveCharacter('tiamel');
    }
    this.notifyVoiceChange(this.getGeminiVoice());
  }

  public subscribeVoiceChange(listener: (voice: string) => void) {
    this.voiceListeners.push(listener);
    return () => {
      this.voiceListeners = this.voiceListeners.filter(l => l !== listener);
    };
  }

  private notifyVoiceChange(voice: string) {
    this.voiceListeners.forEach(l => {
      try { l(voice); } catch {}
    });
  }

  public subscribeState(listener: (speaking: boolean) => void) {
    return elevenLabsService.subscribeState(listener);
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
    if (!val) {
      this.stop();
    }
  }

  public isTTSEnabled(): boolean {
    return this.enabled;
  }

  public stop() {
    elevenLabsService.stop();
  }

  /**
   * Unified Speak Method
   * Routes through elevenLabsService with full audio caching and consistent character personas.
   */
  public async speak(
    text: string,
    options?: { rate?: number; pitch?: number; voice?: string; forceServer?: boolean; onEnd?: () => void }
  ) {
    if (!this.enabled || !text) {
      if (options?.onEnd) options.onEnd();
      return;
    }

    let charId = elevenLabsService.getActiveCharacterId();
    if (options?.voice) {
      const v = options.voice.toLowerCase();
      if (v.includes('clara') || v.includes('zephyr')) charId = 'tiaclara';
      else if (v.includes('rafa') || v.includes('puck') || v.includes('amiguinho')) charId = 'rafa';
      else if (v.includes('beto') || v.includes('charon') || v.includes('pai')) charId = 'tiobeto';
      else if (v.includes('mel') || v.includes('kore')) charId = 'tiamel';
    }

    await elevenLabsService.speakText(text, {
      characterId: charId,
      rate: options?.rate,
      pitch: options?.pitch,
      forceServer: options?.forceServer,
      onEnd: options?.onEnd,
    });
  }

  public async speakAsCharacter(
    character: 'tiamel' | 'tiaclara' | 'rafa' | 'tiobeto' | 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | string,
    text: string,
    onEnd?: () => void
  ) {
    await elevenLabsService.speakText(text, {
      characterId: character,
      onEnd,
    });
  }

  public async singLine(text: string, onEnd?: () => void) {
    await elevenLabsService.singLine(text, onEnd);
  }

  public testVoice(phrase?: string) {
    elevenLabsService.testVoice(undefined, phrase);
  }

  // Character tuning delegation
  public getCharacterTuning(characterId: string): CharacterVoiceTune {
    const config = elevenLabsService.getCharacterConfig(characterId);
    return {
      pitch: config.pitch,
      rate: config.rate,
      voiceName: config.browserVoiceName,
    };
  }

  public setCharacterTuning(characterId: string, tuning: Partial<CharacterVoiceTune>) {
    elevenLabsService.setCharacterConfig(characterId, {
      pitch: tuning.pitch,
      rate: tuning.rate,
      browserVoiceName: tuning.voiceName,
    });
  }

  public setPitch(pitch: number) {
    const activeId = elevenLabsService.getActiveCharacterId();
    elevenLabsService.setCharacterTuning(activeId, { pitch });
  }

  public getPitch(): number {
    return elevenLabsService.getActiveCharacter().pitch;
  }

  public setRate(rate: number) {
    const activeId = elevenLabsService.getActiveCharacterId();
    elevenLabsService.setCharacterTuning(activeId, { rate });
  }

  public getRate(): number {
    return elevenLabsService.getActiveCharacter().rate;
  }

  public getAvailableBrowserVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    return window.speechSynthesis.getVoices().sort((a, b) => {
      const aPt = a.lang.toLowerCase().startsWith('pt') ? 1 : 0;
      const bPt = b.lang.toLowerCase().startsWith('pt') ? 1 : 0;
      if (aPt !== bPt) return bPt - aPt;
      return a.name.localeCompare(b.name);
    });
  }

  public setSelectedBrowserVoice(voiceName: string) {
    this.selectedBrowserVoiceName = voiceName;
    const activeId = elevenLabsService.getActiveCharacterId();
    elevenLabsService.setCharacterConfig(activeId, { browserVoiceName: voiceName });
  }

  public getSelectedBrowserVoiceName(): string {
    return this.selectedBrowserVoiceName || elevenLabsService.getActiveCharacter().browserVoiceName || '';
  }
}

export const tts = new TTSService();

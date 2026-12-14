import React, { useState, useEffect } from 'react';
import { elevenLabsService, AVAILABLE_ELEVEN_VOICES, CharacterVoiceConfig } from '../services/elevenLabsService';
import { tts, GEMINI_VOICE_OPTIONS, VoiceEngine } from '../services/ttsService';
import { X, Volume2, Mic, Sparkles, Check, Smartphone, HeartHandshake, Settings, Sliders, Play, RotateCcw } from 'lucide-react';

interface VoiceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({ isOpen, onClose }) => {
  const [engine, setEngine] = useState<VoiceEngine>('gemini');
  const [activeCharId, setActiveCharId] = useState<string>('tiamel');
  const [characterConfigs, setCharacterConfigs] = useState<Record<string, CharacterVoiceConfig>>(() =>
    elevenLabsService.getAllCharacterConfigs()
  );
  const [selectedTabChar, setSelectedTabChar] = useState<string>('tiamel');
  const [isPlayingTest, setIsPlayingTest] = useState<boolean>(false);
  const [activePlayingChar, setActivePlayingChar] = useState<string | null>(null);

  // Browser voices
  const [browserVoices, setBrowserVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedBrowserVoice, setSelectedBrowserVoice] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setEngine(tts.getEngine());
      setActiveCharId(elevenLabsService.getActiveCharacterId());
      setCharacterConfigs(elevenLabsService.getAllCharacterConfigs());
      setSelectedTabChar(elevenLabsService.getActiveCharacterId());

      const vList = tts.getAvailableBrowserVoices();
      setBrowserVoices(vList);
      setSelectedBrowserVoice(tts.getSelectedBrowserVoiceName());
    }
  }, [isOpen]);

  useEffect(() => {
    const unsub = elevenLabsService.subscribeState(speaking => {
      setIsPlayingTest(speaking);
      if (!speaking) setActivePlayingChar(null);
    });
    return unsub;
  }, []);

  if (!isOpen) return null;

  const currentTabConfig = characterConfigs[selectedTabChar] || characterConfigs.tiamel;

  const handleSelectActiveNarrator = (charId: string) => {
    setActiveCharId(charId);
    elevenLabsService.setActiveCharacter(charId);
    setSelectedTabChar(charId);

    // Provide warm vocal feedback
    elevenLabsService.testVoice(charId);
  };

  const handleSelectVoiceForCharacter = (charId: string, voiceId: string, voiceName: string) => {
    elevenLabsService.setCharacterVoice(charId, voiceId, voiceName);
    const updated = elevenLabsService.getAllCharacterConfigs();
    setCharacterConfigs(updated);

    // Vocal sample with newly selected voice
    setActivePlayingChar(charId);
    const voiceObj = AVAILABLE_ELEVEN_VOICES.find(v => v.id === voiceId);
    const sample = voiceObj?.samplePhrase || `Voz atualizada para ${voiceName}! Ficou excelente!`;
    elevenLabsService.speakText(sample, { characterId: charId });
  };

  const handleUpdateTuning = (charId: string, tuning: { pitch?: number; rate?: number }) => {
    elevenLabsService.setCharacterTuning(charId, tuning);
    const updated = elevenLabsService.getAllCharacterConfigs();
    setCharacterConfigs(updated);
  };

  const handleResetCharacter = (charId: string) => {
    if (charId === 'tiamel') {
      elevenLabsService.setCharacterVoice('tiamel', 'EXAVITQu4vr4xnSDxMaL', 'Rachel (Doce & Maternal)');
      elevenLabsService.setCharacterTuning('tiamel', { pitch: 1.00, rate: 0.92 });
    } else if (charId === 'tiaclara') {
      elevenLabsService.setCharacterVoice('tiaclara', 'AZnzlk1XvdvUeBnXmlld', 'Domi (Professora & Serena)');
      elevenLabsService.setCharacterTuning('tiaclara', { pitch: 1.03, rate: 0.96 });
    } else if (charId === 'rafa') {
      elevenLabsService.setCharacterVoice('rafa', 'VR6AewLTigWG4xSOukaG', 'Adam (Jovem & Animado)');
      elevenLabsService.setCharacterTuning('rafa', { pitch: 1.05, rate: 1.02 });
    } else if (charId === 'tiobeto') {
      elevenLabsService.setCharacterVoice('tiobeto', 'TxGEqnHWrfWFTfGW9XjX', 'Josh (Caloroso & Protetor)');
      elevenLabsService.setCharacterTuning('tiobeto', { pitch: 0.95, rate: 0.92 });
    }
    setCharacterConfigs(elevenLabsService.getAllCharacterConfigs());
    elevenLabsService.testVoice(charId, 'Configuração padrão restaurada com sucesso!');
  };

  const handleTestCharVoice = (charId: string) => {
    setActivePlayingChar(charId);
    elevenLabsService.testVoice(charId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl p-5 sm:p-7 max-w-2xl w-full shadow-2xl border-4 border-sky-300 max-h-[92vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5 text-sky-800">
            <div className="w-10 h-10 rounded-2xl bg-sky-100 flex items-center justify-center text-sky-600 shadow-inner">
              <Mic size={24} />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
                Personalizar Voz do Jogo
              </h3>
              <p className="text-xs font-bold text-sky-600">
                Vozes Humanizadas, Suaves e Naturais para Cada Personagem
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              elevenLabsService.stop();
              onClose();
            }}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          >
            <X size={24} />
          </button>
        </div>

        {/* Engine Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-2xl mb-4">
          <button
            onClick={() => {
              setEngine('gemini');
              tts.setEngine('gemini');
              elevenLabsService.testVoice(activeCharId, 'Voz Humana com Inteligência Artificial ativada!');
            }}
            className={`py-2.5 px-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition ${
              engine === 'gemini'
                ? 'bg-white text-sky-700 shadow-md ring-2 ring-sky-300'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles size={18} className="text-amber-500 shrink-0" />
            <div className="text-left">
              <span className="block leading-tight">Voz Humana com IA</span>
              <span className="text-[10px] font-normal text-slate-500 hidden sm:block">Ultra suave e doce</span>
            </div>
          </button>

          <button
            onClick={() => {
              setEngine('browser');
              tts.setEngine('browser');
              tts.speak('Voz do dispositivo ativada.');
            }}
            className={`py-2.5 px-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition ${
              engine === 'browser'
                ? 'bg-white text-sky-700 shadow-md ring-2 ring-sky-300'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone size={18} className="text-indigo-500 shrink-0" />
            <div className="text-left">
              <span className="block leading-tight">Voz do Dispositivo</span>
              <span className="text-[10px] font-normal text-slate-500 hidden sm:block">Sintetizador do sistema</span>
            </div>
          </button>
        </div>

        <div className="p-3 bg-gradient-to-r from-amber-50 to-sky-50 rounded-2xl border border-amber-200/80 flex items-center gap-2.5 mb-4">
          <HeartHandshake className="text-amber-600 shrink-0" size={22} />
          <p className="text-xs text-slate-700 font-semibold leading-relaxed">
            Voz gerada por IA com timbre de contadora de histórias infantil, expressiva, acolhedora e sem som robótico de GPS!
          </p>
        </div>

        {/* Section 1: Active Narrator Quick Picker */}
        <div className="mb-4">
          <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
            ESCOLHA A PERSONAGEM NARRADORA PRINCIPAL:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {Object.values(characterConfigs).map(char => {
              const isSelected = activeCharId === char.characterId;
              return (
                <button
                  key={char.characterId}
                  onClick={() => handleSelectActiveNarrator(char.characterId)}
                  className={`p-2.5 rounded-2xl text-left border-2 transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'border-sky-500 bg-sky-50/90 shadow-md ring-2 ring-sky-200'
                      : 'border-slate-200 bg-white hover:border-sky-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-2xl">{char.emoji}</span>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-sky-500 text-white flex items-center justify-center text-[10px] font-bold">
                        <Check size={12} />
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-slate-800 leading-tight">
                      {char.name.replace(/\s*\(.*\)/, '')}
                    </h4>
                    <p className="text-[10px] text-slate-500 font-semibold truncate mt-0.5">
                      {char.persona}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Character Voice Configurator (Parents & Educators) */}
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <Sliders size={16} className="text-sky-600" />
              <h4 className="text-xs font-black uppercase text-slate-700 tracking-wider">
                Configurar Voz Individual de Cada Personagem (Pais & Professores)
              </h4>
            </div>
            <button
              onClick={() => handleResetCharacter(selectedTabChar)}
              title="Restaurar padrão desta personagem"
              className="text-[11px] font-bold text-slate-400 hover:text-slate-600 flex items-center gap-1"
            >
              <RotateCcw size={12} />
              <span>Restaurar</span>
            </button>
          </div>

          {/* Sub-tabs for characters */}
          <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-none mb-3">
            {Object.values(characterConfigs).map(char => {
              const isTab = selectedTabChar === char.characterId;
              return (
                <button
                  key={char.characterId}
                  onClick={() => setSelectedTabChar(char.characterId)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
                    isTab
                      ? 'bg-sky-500 text-white shadow-sm'
                      : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  <span>{char.emoji}</span>
                  <span>{char.name.replace(/\s*\(.*\)/, '')}</span>
                </button>
              );
            })}
          </div>

          {/* Voice list for selected character */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span>Voz Atribuída a {currentTabConfig.name.replace(/\s*\(.*\)/, '')}:</span>
              <span className="text-sky-700 font-black">{currentTabConfig.voiceName}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto p-1 bg-white rounded-2xl border border-slate-200">
              {AVAILABLE_ELEVEN_VOICES.map(voice => {
                const isChosen = currentTabConfig.voiceId === voice.id;
                return (
                  <button
                    key={voice.id}
                    onClick={() =>
                      handleSelectVoiceForCharacter(currentTabConfig.characterId, voice.id, voice.name)
                    }
                    className={`p-2.5 rounded-xl text-left border transition flex items-center justify-between ${
                      isChosen
                        ? 'border-sky-500 bg-sky-50 ring-1 ring-sky-300'
                        : 'border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="truncate pr-1">
                      <div className="flex items-center gap-1">
                        <span className="font-extrabold text-xs text-slate-800">{voice.name}</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                          {voice.gender === 'female' ? 'Feminina' : 'Masculina'}
                        </span>
                      </div>
                      <span className="text-[10px] text-sky-600 font-medium block truncate">
                        {voice.tag}
                      </span>
                    </div>
                    {isChosen && <Check size={16} className="text-sky-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Pitch & Speed sliders for this character */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Velocidade de Fala ({currentTabConfig.name.replace(/\s*\(.*\)/, '')}):</span>
                  <span className="text-sky-600 font-extrabold">{currentTabConfig.rate.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.80"
                  max="1.15"
                  step="0.02"
                  value={currentTabConfig.rate}
                  onChange={e =>
                    handleUpdateTuning(currentTabConfig.characterId, { rate: parseFloat(e.target.value) })
                  }
                  className="w-full accent-sky-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Tom / Afinação (Pitch):</span>
                  <span className="text-sky-600 font-extrabold">{currentTabConfig.pitch.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.90"
                  max="1.10"
                  step="0.01"
                  value={currentTabConfig.pitch}
                  onChange={e =>
                    handleUpdateTuning(currentTabConfig.characterId, { pitch: parseFloat(e.target.value) })
                  }
                  className="w-full accent-sky-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => handleTestCharVoice(currentTabConfig.characterId)}
                disabled={isPlayingTest && activePlayingChar === currentTabConfig.characterId}
                className="py-1.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95"
              >
                <Volume2
                  size={14}
                  className={
                    isPlayingTest && activePlayingChar === currentTabConfig.characterId
                      ? 'animate-bounce'
                      : ''
                  }
                />
                <span>Testar Voz de {currentTabConfig.name.replace(/\s*\(.*\)/, '')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex gap-3 pt-1">
          <button
            onClick={() => handleTestCharVoice(activeCharId)}
            disabled={isPlayingTest}
            className="flex-1 py-3 px-4 rounded-2xl font-bold text-sky-800 bg-sky-100 hover:bg-sky-200 flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            <Volume2 size={18} className={isPlayingTest ? 'animate-bounce text-sky-600' : ''} />
            <span>{isPlayingTest ? 'Ouvindo...' : 'Testar Narradora Atual'}</span>
          </button>
          <button
            onClick={() => {
              elevenLabsService.stop();
              onClose();
            }}
            className="flex-1 py-3 px-4 rounded-2xl font-black text-white bg-sky-500 hover:bg-sky-600 shadow-md transition transform active:scale-95 text-center"
          >
            Salvar e Concluir
          </button>
        </div>
      </div>
    </div>
  );
};

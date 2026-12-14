import React, { useState, useEffect } from 'react';
import { NURSERY_SONGS } from '../data/gameData';
import { SongItem } from '../types';
import { audio } from '../services/audioService';
import { tts } from '../services/ttsService';
import { elevenLabsService } from '../services/elevenLabsService';
import { Play, Square, Music, Volume2, Sparkles, Mic, ListMusic, X } from 'lucide-react';

interface MusicPlayerProps {
  currentModuleSongId?: string;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({ currentModuleSongId }) => {
  const [selectedSong, setSelectedSong] = useState<SongItem>(() => {
    const found = NURSERY_SONGS.find(s => s.id === currentModuleSongId);
    return found || NURSERY_SONGS[0];
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeLineIndex, setActiveLineIndex] = useState(0);
  const [showAllModal, setShowAllModal] = useState(false);
  const [activeCharId, setActiveCharId] = useState<string>(() => elevenLabsService.getActiveCharacterId());
  const [singerName, setSingerName] = useState<string>(() => elevenLabsService.getVoiceName());

  useEffect(() => {
    const unsub = elevenLabsService.subscribe(() => {
      setActiveCharId(elevenLabsService.getActiveCharacterId());
      setSingerName(elevenLabsService.getVoiceName());
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (currentModuleSongId) {
      const match = NURSERY_SONGS.find(s => s.id === currentModuleSongId);
      if (match && match.id !== selectedSong.id) {
        handleStop();
        setSelectedSong(match);
      }
    }
  }, [currentModuleSongId]);

  const handlePlaySong = (song: SongItem) => {
    setSelectedSong(song);
    setIsPlaying(true);
    setActiveLineIndex(0);

    // Audio melody synthesis
    audio.playNurserySong(song.notes, true, (noteIdx) => {
      const lineIdx = Math.floor((noteIdx / song.notes.length) * song.lyrics.length);
      setActiveLineIndex(lineIdx);
    });

    const cleanTitle = elevenLabsService.cleanTextForSpeech(song.title);
    tts.speak(`Vamos cantar: ${cleanTitle}!`, { voice: activeCharId, forceServer: true });
  };

  const [isSinging, setIsSinging] = useState(false);

  const handleSingAlong = () => {
    const currentChar = elevenLabsService.getActiveCharacterId();
    const currentSinger = elevenLabsService.getVoiceName(currentChar);

    // Stop previous audio
    tts.stop();
    audio.stopMelody();

    setIsPlaying(true);
    setIsSinging(true);
    setActiveLineIndex(0);

    // Start background nursery melody
    audio.playNurserySong(selectedSong.notes, true, (noteIdx) => {
      const lineIdx = Math.floor((noteIdx / selectedSong.notes.length) * selectedSong.lyrics.length);
      setActiveLineIndex(lineIdx);
    });

    // Voice announcement and verse sing-along with clean text (no emojis)
    const cleanTitle = elevenLabsService.cleanTextForSpeech(selectedSong.title);
    const announcement = `Vamos cantar juntos com a ${currentSinger}! ${cleanTitle}!`;
    tts.speak(announcement, {
      voice: currentChar,
      forceServer: true,
      onEnd: () => {
        // Sing each verse sequentially with the selected AI voice
        let lineIdx = 0;
        const singNext = () => {
          if (!isPlaying && lineIdx > 0) return;
          if (lineIdx < selectedSong.lyrics.length) {
            setActiveLineIndex(lineIdx);
            const lineText = selectedSong.lyrics[lineIdx];
            const cleanLine = elevenLabsService.cleanTextForSpeech(lineText);
            lineIdx++;
            tts.speak(cleanLine, {
              voice: currentChar,
              forceServer: true,
              onEnd: () => {
                setTimeout(singNext, 400);
              },
            });
          } else {
            setIsSinging(false);
          }
        };
        singNext();
      },
    });
  };

  const handleStop = () => {
    tts.stop();
    audio.stopMelody();
    setIsPlaying(false);
    setIsSinging(false);
    setActiveLineIndex(0);
  };

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 border-3 border-amber-300 shadow-xl">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 text-amber-700">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-600 shadow-inner">
            <Music size={22} className={isPlaying ? 'animate-bounce' : ''} />
          </div>
          <div>
            <h3 className="font-extrabold text-base sm:text-lg text-slate-800 leading-tight">
              26 Cantigas Educativas da Saúde 🎵
            </h3>
            <span className="text-xs font-semibold text-amber-700">
              Melodias automáticas, letras e cantoria com voz humana
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isPlaying ? (
            <button
              onClick={handleStop}
              className="px-4 py-2 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition transform active:scale-95"
            >
              <Square size={16} fill="currentColor" />
              <span>Parar</span>
            </button>
          ) : (
            <button
              onClick={() => handlePlaySong(selectedSong)}
              className="px-4 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition transform active:scale-95"
            >
              <Play size={16} fill="currentColor" />
              <span>Tocar Melodia</span>
            </button>
          )}

          <button
            onClick={handleSingAlong}
            title={`Ouvir a cantiga com a voz de ${singerName}`}
            className="px-3 py-2 rounded-2xl bg-gradient-to-r from-sky-100 to-indigo-100 hover:from-sky-200 hover:to-indigo-200 text-sky-800 font-bold text-xs flex items-center gap-1.5 shadow-sm transition transform active:scale-95"
          >
            <Mic size={16} className={isSinging ? 'animate-bounce text-pink-500' : 'text-sky-600'} />
            <span>{isSinging ? 'Cantando...' : `Cantar com ${singerName}`}</span>
          </button>

          <button
            onClick={() => setShowAllModal(true)}
            className="px-3 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs flex items-center gap-1 shadow-sm transition"
            title="Ver todas as 26 músicas"
          >
            <ListMusic size={16} />
            <span className="hidden sm:inline">Todas</span>
          </button>
        </div>
      </div>

      {/* Song selector horizontal scrollable strip */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-none">
        {NURSERY_SONGS.map(song => (
          <button
            key={song.id}
            onClick={() => {
              handleStop();
              setSelectedSong(song);
            }}
            className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 ${
              selectedSong.id === song.id
                ? 'bg-amber-400 text-amber-950 shadow-md ring-2 ring-amber-300'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {song.title}
          </button>
        ))}
      </div>

      {/* Karaoke Style Visual Interface */}
      <div className="bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 border-3 border-amber-300 rounded-3xl p-5 text-center shadow-md relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 text-8xl opacity-10 pointer-events-none select-none">
          🎤
        </div>

        <div className="flex items-center justify-between mb-3 pb-2 border-b border-amber-200/60">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-200/80 text-amber-900 text-xs font-black uppercase tracking-wider">
            <Sparkles size={14} className="text-amber-600 animate-spin" />
            <span>Karaokê Infantil Educativo 🎤</span>
          </div>
          <span className="text-xs font-bold text-amber-800">
            {selectedSong.theme}
          </span>
        </div>

        <div className="space-y-2 my-3">
          {selectedSong.lyrics.map((line, index) => {
            const isHighlight = isPlaying && activeLineIndex === index;
            return (
              <div
                key={index}
                className={`p-3 rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 ${
                  isHighlight
                    ? 'bg-gradient-to-r from-amber-300 to-yellow-400 text-amber-950 font-black text-lg sm:text-xl shadow-lg scale-105 border-3 border-amber-500 animate-pulse'
                    : 'bg-white/80 text-slate-700 text-sm sm:text-base font-bold border border-amber-100 opacity-80 hover:opacity-100'
                }`}
              >
                {isHighlight && <span className="text-xl animate-bounce">🎵</span>}
                <span>{line}</span>
                {isHighlight && <span className="text-xl animate-bounce">🎶</span>}
              </div>
            );
          })}
        </div>

        {isPlaying && (
          <div className="mt-3 flex items-center justify-center gap-2 text-xs font-extrabold text-amber-900 bg-amber-200/50 py-1.5 px-3 rounded-xl">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <span>Cantando e tocando em sincronia com voz de alta fidelidade!</span>
          </div>
        )}
      </div>

      {/* Full 26 Songs Modal */}
      {showAllModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border-4 border-amber-300 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-amber-800">
                <Music size={24} />
                <h3 className="text-xl font-black">26 Cantigas da Saúde Infantil</h3>
              </div>
              <button
                onClick={() => setShowAllModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 p-1">
              {NURSERY_SONGS.map((song, idx) => (
                <button
                  key={song.id}
                  onClick={() => {
                    handleStop();
                    handlePlaySong(song);
                    setShowAllModal(false);
                  }}
                  className={`p-3 rounded-2xl border text-left transition flex items-center gap-3 ${
                    selectedSong.id === song.id
                      ? 'border-amber-400 bg-amber-50 font-bold'
                      : 'border-slate-200 hover:border-amber-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-800 font-black text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="truncate">
                    <span className="block text-xs font-black text-slate-800 truncate">{song.title}</span>
                    <span className="text-[10px] text-slate-500 font-semibold">{song.theme}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowAllModal(false)}
                className="py-2 px-5 rounded-xl bg-amber-500 text-white font-bold text-xs shadow-md"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

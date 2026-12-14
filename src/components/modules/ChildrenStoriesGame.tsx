import React, { useState, useEffect, useRef } from 'react';
import { CHILDREN_STORIES, ChildrenStory, StoryPage } from '../../data/childrenStoriesData';
import { tts, GEMINI_VOICE_OPTIONS } from '../../services/ttsService';
import { audio } from '../../services/audioService';
import { storage } from '../../services/storageService';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  Play,
  Pause,
  Square,
  ArrowRight,
  ArrowLeft,
  Star,
  Sparkles,
  Volume2,
  Heart,
  RotateCcw,
  CheckCircle2,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Smile,
  ShieldCheck,
  Award
} from 'lucide-react';

export const ChildrenStoriesGame: React.FC = () => {
  const [selectedStory, setSelectedStory] = useState<ChildrenStory | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0); // 0 = page 1, 1 = page 2
  const [carouselIndex, setCarouselIndex] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'carousel' | 'grid'>('carousel');
  const [narratingStoryId, setNarratingStoryId] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [activeParagraphIndex, setActiveParagraphIndex] = useState<number>(-1);
  const [currentVoiceId, setCurrentVoiceId] = useState<string>(() => tts.getGeminiVoice());
  const activeProfile = storage.getActiveProfile();
  const profileCompletedKey = `saude_kids_completed_stories_${activeProfile.id || 'default'}`;

  const [completedStories, setCompletedStories] = useState<string[]>(() => {
    try {
      const perProfile = localStorage.getItem(profileCompletedKey);
      if (perProfile) return JSON.parse(perProfile);
      const globalSaved = localStorage.getItem('saude_kids_completed_stories');
      return globalSaved ? JSON.parse(globalSaved) : [];
    } catch {
      return [];
    }
  });
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);
  const isPlayingRef = useRef<boolean>(false);

  useEffect(() => {
    const unsubState = tts.subscribeState(speaking => {
      setIsPlayingAudio(speaking);
      isPlayingRef.current = speaking;
      if (!speaking) {
        setActiveParagraphIndex(-1);
        setNarratingStoryId(null);
      }
    });

    const unsubVoice = tts.subscribeVoiceChange(v => {
      setCurrentVoiceId(v);
    });

    return () => {
      unsubState();
      unsubVoice();
      tts.stop();
    };
  }, []);

  const handleSelectStory = (story: ChildrenStory) => {
    audio.playBubblePop();
    tts.stop();
    setSelectedStory(story);
    setCurrentPageIndex(0);
    setActiveParagraphIndex(-1);
    setIsPlayingAudio(false);
    setNarratingStoryId(null);

    // Initial greeting for this story
    const greeting = `Vamos ler a historinha: ${story.title}! Aperte o play para ouvir o audiobook!`;
    tts.speak(greeting, { voice: currentVoiceId });
  };

  // Quick Narrate (Play) directly from carousel or card
  const handleQuickNarrate = (e: React.MouseEvent, story: ChildrenStory) => {
    e.stopPropagation();
    if (isPlayingAudio && narratingStoryId === story.id) {
      tts.stop();
      setIsPlayingAudio(false);
      setNarratingStoryId(null);
      return;
    }

    audio.playBubblePop();
    tts.stop();
    setNarratingStoryId(story.id);
    setIsPlayingAudio(true);

    const fullStoryOverview = `${story.title}. ${story.subtitle}. ${story.pages[0].paragraphs[0]} ${story.pages[0].paragraphs[1]}. Final feliz: ${story.moral}`;

    tts.speak(fullStoryOverview, {
      voice: currentVoiceId,
      onEnd: () => {
        setIsPlayingAudio(false);
        setNarratingStoryId(null);
      }
    });
  };

  const handleBackToList = () => {
    audio.playBubblePop();
    tts.stop();
    setSelectedStory(null);
    setCurrentPageIndex(0);
    setActiveParagraphIndex(-1);
  };

  const handleVoiceChange = (voiceId: string) => {
    setCurrentVoiceId(voiceId);
    tts.setGeminiVoice(voiceId);
    audio.playBubblePop();
    const opt = GEMINI_VOICE_OPTIONS.find(v => v.id === voiceId);
    if (opt) {
      tts.speak(`Agora eu sou ${opt.name}! Vamos continuar a historinha juntinhos!`, { voice: voiceId });
    }
  };

  // Audiobook Playback for the active page
  const handlePlayPageAudio = async (pageIdx = currentPageIndex) => {
    if (!selectedStory) return;
    const page = selectedStory.pages[pageIdx];
    if (!page) return;

    audio.playBubblePop();
    tts.stop();

    const fullText = [
      selectedStory.title,
      page.subtitle,
      ...page.paragraphs,
      page.pageNumber === 1 ? (page.interactivePrompt || '') : (selectedStory.moral || '')
    ].filter(Boolean).join('. ');

    setIsPlayingAudio(true);
    isPlayingRef.current = true;
    setActiveParagraphIndex(0);

    // Read full page with TTS
    await tts.speak(fullText, {
      voice: currentVoiceId,
      onEnd: () => {
        setIsPlayingAudio(false);
        isPlayingRef.current = false;
        setActiveParagraphIndex(-1);

        // If on page 1 and autoAdvance is enabled, advance to page 2 and continue!
        if (pageIdx === 0 && autoAdvance) {
          setTimeout(() => {
            setCurrentPageIndex(1);
            handlePlayPageAudio(1);
          }, 1200);
        } else if (pageIdx === 1) {
          // Completed story celebration!
          handleCelebrateCompletion();
        }
      }
    });
  };

  const handleStopAudio = () => {
    tts.stop();
    setIsPlayingAudio(false);
    isPlayingRef.current = false;
    setActiveParagraphIndex(-1);
  };

  const handleCelebrateCompletion = (storyToComplete?: ChildrenStory) => {
    const target = storyToComplete || selectedStory;
    if (!target) return;

    audio.playVictoryFanfare();
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // ignore
    }

    if (!completedStories.includes(target.id)) {
      const nextList = [...completedStories, target.id];
      setCompletedStories(nextList);
      try {
        localStorage.setItem(profileCompletedKey, JSON.stringify(nextList));
        localStorage.setItem('saude_kids_completed_stories', JSON.stringify(nextList));
      } catch {
        // ignore
      }
      storage.addStar(5);
      const studentName = activeProfile.name || 'amiguinho';
      tts.speak(`Parabéns, ${studentName}! Você concluiu a historinha '${target.title}' e ganhou 5 estrelinhas!`);
    } else {
      tts.speak(`Você já concluiu esta historinha com louvor! Muito bem!`);
    }
  };

  const handleToggleStoryCompleted = (storyId: string) => {
    audio.playBubblePop();
    const isDone = completedStories.includes(storyId);
    let nextList: string[];
    if (isDone) {
      nextList = completedStories.filter(id => id !== storyId);
    } else {
      nextList = [...completedStories, storyId];
      audio.playVictoryFanfare();
      try {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      } catch {}
      storage.addStar(5);
      const storyObj = CHILDREN_STORIES.find(s => s.id === storyId);
      const title = storyObj ? storyObj.title : 'história';
      tts.speak(`Parabéns! Você concluiu '${title}' e ganhou 5 estrelinhas mágicas!`);
    }
    setCompletedStories(nextList);
    try {
      localStorage.setItem(profileCompletedKey, JSON.stringify(nextList));
      localStorage.setItem('saude_kids_completed_stories', JSON.stringify(nextList));
    } catch {}
  };

  const handleNextPage = () => {
    audio.playBubblePop();
    tts.stop();
    setIsPlayingAudio(false);
    setActiveParagraphIndex(-1);
    if (currentPageIndex === 0) {
      setCurrentPageIndex(1);
    }
  };

  const handlePrevPage = () => {
    audio.playBubblePop();
    tts.stop();
    setIsPlayingAudio(false);
    setActiveParagraphIndex(-1);
    if (currentPageIndex === 1) {
      setCurrentPageIndex(0);
    }
  };

  const currentPage: StoryPage | undefined = selectedStory ? selectedStory.pages[currentPageIndex] : undefined;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border-4 border-indigo-200/50">
        <div className="absolute right-4 -bottom-6 text-9xl opacity-20 pointer-events-none select-none">
          📚
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2">
              <Sparkles size={14} className="text-amber-300" />
              <span>10 Historinhas Ilustradas & Audiobook Infantil</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight drop-shadow-sm">
              Cantinho das Historinhas Encantadas
            </h1>
            <p className="text-white/90 text-xs sm:text-sm max-w-2xl mt-1.5 font-medium leading-relaxed">
              Finais sempre felizes, ensinamentos de amor e respeito aos pais, hábitos de saúde e narração por voz humana em todas as páginas!
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20">
            <div className="text-right">
              <span className="block text-[11px] font-bold text-white/80 uppercase">Histórias Concluídas</span>
              <span className="text-xl font-black text-amber-300 flex items-center justify-end gap-1">
                <Star size={18} fill="currentColor" />
                {completedStories.length} / 10
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Voice Quick-Selector Pill Bar */}
      <div className="bg-white/90 backdrop-blur-md rounded-2xl p-3 shadow-md border-2 border-indigo-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-indigo-900 font-extrabold text-xs sm:text-sm pl-1">
          <Volume2 size={18} className="text-indigo-600" />
          <span>Voz da Narração:</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {GEMINI_VOICE_OPTIONS.map(v => {
            const isSelected = currentVoiceId === v.id;
            return (
              <button
                key={v.id}
                onClick={() => handleVoiceChange(v.id)}
                className={`py-1.5 px-3 rounded-xl text-xs font-black transition flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-300 scale-105'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>{v.emoji}</span>
                <span>{v.name.split(' (')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Main View: Carousel / Grid Mode OR Book Reader Mode */}
      {!selectedStory ? (
        <div className="space-y-4">
          {/* Header Bar with View Toggle and Carousel Info */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-indigo-100 shadow-sm">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                <span>🎠 Carrossel de Histórias Interativas:</span>
              </h2>
              <p className="text-xs font-semibold text-slate-500">
                10 histórias educativas curtas de 2 páginas com finais felizes e respeito aos pais!
              </p>
            </div>

            {/* View Switcher: Carousel vs All Grid */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                onClick={() => setViewMode('carousel')}
                className={`py-1.5 px-3 rounded-xl text-xs font-black transition flex items-center gap-1.5 ${
                  viewMode === 'carousel'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>🎠 Carrossel</span>
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`py-1.5 px-3 rounded-xl text-xs font-black transition flex items-center gap-1.5 ${
                  viewMode === 'grid'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>📋 Ver Todas (10)</span>
              </button>
            </div>
          </div>

          {/* CAROUSEL VIEW */}
          {viewMode === 'carousel' ? (
            <div className="space-y-4">
              {/* Motivational Progress Banner */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border-2 border-indigo-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg shrink-0 shadow-xs ${
                    completedStories.length === 10
                      ? 'bg-amber-400 text-amber-950 animate-bounce'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {completedStories.length === 10 ? '🏆' : '✓'}
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-black text-slate-800 flex items-center gap-1.5">
                      Progresso de {activeProfile.name}: {completedStories.length} de {CHILDREN_STORIES.length} histórias concluídas
                      {completedStories.length === 10 && ' 🎉 LIVRO COMPLETO!'}
                    </span>
                    <p className="text-[11px] text-slate-500 font-medium">
                      {completedStories.length === 10
                        ? 'Sensacional! Você concluiu todas as 10 historinhas e ganhou a coroa de mestre da leitura!'
                        : `Complete as histórias com marca de verificação para ganhar 5 estrelinhas em cada uma!`}
                    </p>
                  </div>
                </div>

                <div className="w-full sm:w-48 bg-slate-100 rounded-full h-3.5 overflow-hidden p-0.5 border border-slate-200 shrink-0">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500 shadow-xs"
                    style={{ width: `${(completedStories.length / CHILDREN_STORIES.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* Main Interactive Carousel Card */}
              <div className="relative bg-white rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-indigo-100 overflow-hidden">
                {/* Active story background badge decoration */}
                <div className="absolute -right-10 -bottom-10 text-9xl opacity-10 pointer-events-none select-none">
                  {CHILDREN_STORIES[carouselIndex].emoji}
                </div>

                <div className="relative z-10 space-y-6">
                  {/* Top metadata row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-black uppercase px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                        História {carouselIndex + 1} de {CHILDREN_STORIES.length}
                      </span>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                        {CHILDREN_STORIES[carouselIndex].badge}
                      </span>
                      {completedStories.includes(CHILDREN_STORIES[carouselIndex].id) ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1.5 shadow-xs">
                            <CheckCircle2 size={14} className="text-emerald-600" />
                            <span>Concluída ✓</span>
                          </span>
                          <button
                            onClick={() => handleToggleStoryCompleted(CHILDREN_STORIES[carouselIndex].id)}
                            className="text-[11px] font-bold text-slate-400 hover:text-slate-600 hover:underline"
                            title="Desmarcar história"
                          >
                            (Desmarcar)
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleToggleStoryCompleted(CHILDREN_STORIES[carouselIndex].id)}
                          className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 border border-slate-200 hover:border-emerald-300 transition flex items-center gap-1.5"
                          title="Marcar história como concluída"
                        >
                          <CheckCircle2 size={13} />
                          <span>Marcar Concluída (+5 ⭐)</span>
                        </button>
                      )}
                    </div>

                    {/* Carousel navigation arrows */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          audio.playBubblePop();
                          setCarouselIndex(prev => (prev > 0 ? prev - 1 : CHILDREN_STORIES.length - 1));
                        }}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                        title="História anterior"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <span className="text-xs font-black text-slate-600 px-1">
                        {carouselIndex + 1} / {CHILDREN_STORIES.length}
                      </span>
                      <button
                        onClick={() => {
                          audio.playBubblePop();
                          setCarouselIndex(prev => (prev < CHILDREN_STORIES.length - 1 ? prev + 1 : 0));
                        }}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                        title="Próxima história"
                      >
                        <ChevronRight size={20} />
                      </button>
                    </div>
                  </div>

                  {/* Story Body */}
                  <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                    <div
                      onClick={() => handleSelectStory(CHILDREN_STORIES[carouselIndex])}
                      className={`relative w-32 h-32 sm:w-40 sm:h-40 rounded-3xl bg-gradient-to-br ${CHILDREN_STORIES[carouselIndex].coverGradient} flex items-center justify-center text-6xl sm:text-7xl shadow-xl shrink-0 border-4 border-white cursor-pointer hover:scale-105 transition-transform`}
                    >
                      {completedStories.includes(CHILDREN_STORIES[carouselIndex].id) && (
                        <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-black shadow-lg border-2 border-white">
                          ✓
                        </span>
                      )}
                      {CHILDREN_STORIES[carouselIndex].emoji}
                    </div>

                    <div className="flex-1 text-center md:text-left space-y-3">
                      <div>
                        <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-wide">
                          Tema: {CHILDREN_STORIES[carouselIndex].theme}
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1 leading-tight">
                          {CHILDREN_STORIES[carouselIndex].title}
                        </h3>
                        <p className="text-sm font-semibold text-slate-600 mt-1">
                          {CHILDREN_STORIES[carouselIndex].subtitle}
                        </p>
                      </div>

                      {/* Snippet from Page 1 */}
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                        "{CHILDREN_STORIES[carouselIndex].pages[0].paragraphs[0]}"
                      </div>

                      {/* Moral Highlight */}
                      <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-900 font-bold">
                        <Heart className="text-emerald-600 shrink-0" size={16} />
                        <span>Moral: {CHILDREN_STORIES[carouselIndex].moral}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons: Narrar (Play) with selected narrator voice vs Open Full Audiobook */}
                  <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                      <Bookmark size={15} className="text-indigo-600" />
                      <span>Exatamente 2 Páginas Ilustradas com Final Feliz</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                      {/* Narrar (Play) Button */}
                      <button
                        onClick={(e) => handleQuickNarrate(e, CHILDREN_STORIES[carouselIndex])}
                        className={`flex-1 sm:flex-initial py-3 px-5 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition shadow-md transform active:scale-95 ${
                          isPlayingAudio && narratingStoryId === CHILDREN_STORIES[carouselIndex].id
                            ? 'bg-rose-500 text-white animate-pulse'
                            : 'bg-amber-500 hover:bg-amber-600 text-white'
                        }`}
                      >
                        {isPlayingAudio && narratingStoryId === CHILDREN_STORIES[carouselIndex].id ? (
                          <>
                            <Square size={16} fill="currentColor" />
                            <span>Parar Narração</span>
                          </>
                        ) : (
                          <>
                            <Play size={16} fill="currentColor" />
                            <span>Narrar (Play) com {tts.getVoiceName().split(' (')[0]} 🎧</span>
                          </>
                        )}
                      </button>

                      {/* Open Full 2-Page Audiobook */}
                      <button
                        onClick={() => handleSelectStory(CHILDREN_STORIES[carouselIndex])}
                        className="flex-1 sm:flex-initial py-3 px-6 rounded-2xl font-black text-xs sm:text-sm bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center gap-2 transition shadow-md transform active:scale-95"
                      >
                        <BookOpen size={16} />
                        <span>Abrir Livrinho Completo</span>
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Carousel Indicators / Thumbnails Bar with Checkmarks */}
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                {CHILDREN_STORIES.map((st, i) => {
                  const isActive = carouselIndex === i;
                  const isDone = completedStories.includes(st.id);
                  return (
                    <button
                      key={st.id}
                      onClick={() => {
                        audio.playBubblePop();
                        setCarouselIndex(i);
                      }}
                      className={`relative p-2 rounded-2xl border-2 transition flex flex-col items-center justify-center gap-1 ${
                        isActive
                          ? 'border-indigo-600 bg-indigo-50 shadow-md ring-2 ring-indigo-300 scale-105'
                          : isDone
                          ? 'border-emerald-300 bg-emerald-50/50 hover:border-emerald-400'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                      title={`${st.title}${isDone ? ' (Concluída ✓)' : ''}`}
                    >
                      {/* Checkmark badge */}
                      {isDone && (
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-black shadow-md border-2 border-white animate-in zoom-in-75">
                          ✓
                        </span>
                      )}
                      <span className="text-xl sm:text-2xl">{st.emoji}</span>
                      <span className={`text-[10px] font-black ${isActive ? 'text-indigo-700' : isDone ? 'text-emerald-700' : 'text-slate-500'}`}>
                        #{i + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* GRID OF 10 STORIES VIEW */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 sm:gap-5">
              {CHILDREN_STORIES.map((story, idx) => {
                const isDone = completedStories.includes(story.id);
                const isThisNarrating = isPlayingAudio && narratingStoryId === story.id;
                return (
                  <div
                    key={story.id}
                    onClick={() => handleSelectStory(story)}
                    className="group bg-white rounded-3xl p-5 sm:p-6 shadow-md hover:shadow-xl transition-all duration-300 border-3 border-slate-100 hover:border-indigo-300 cursor-pointer flex flex-col justify-between relative overflow-hidden transform hover:-translate-y-1"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${story.coverGradient} flex items-center justify-center text-3xl shadow-md shrink-0 group-hover:scale-110 transition-transform`}>
                        {story.emoji}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {story.badge}
                          </span>
                          {isDone && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                              <CheckCircle2 size={11} /> Concluída
                            </span>
                          )}
                        </div>

                        <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors">
                          {idx + 1}. {story.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {story.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={(e) => handleQuickNarrate(e, story)}
                        className={`py-2 px-3 rounded-xl font-black text-xs transition flex items-center gap-1.5 ${
                          isThisNarrating
                            ? 'bg-rose-500 text-white animate-pulse'
                            : 'bg-amber-100 hover:bg-amber-200 text-amber-900'
                        }`}
                        title="Ouvir narração rápida"
                      >
                        {isThisNarrating ? <Square size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
                        <span>Narrar (Play)</span>
                      </button>

                      <button
                        onClick={() => handleSelectStory(story)}
                        className="py-2 px-4 rounded-xl font-black text-xs bg-indigo-50 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white transition flex items-center gap-1.5 shadow-xs"
                      >
                        <BookOpen size={13} />
                        <span>Abrir (2 Páginas)</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* BOOK READER MODE */
        <div className="space-y-6">
          {/* Top Navigation inside Story */}
          <div className="flex items-center justify-between gap-3 bg-white rounded-2xl p-3 px-4 shadow-sm border border-slate-200">
            <button
              onClick={handleBackToList}
              className="py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition"
            >
              <ChevronLeft size={16} />
              <span>Voltar às Histórias</span>
            </button>

            {/* Page Tabs */}
            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => {
                  tts.stop();
                  setCurrentPageIndex(0);
                }}
                className={`py-1.5 px-4 rounded-lg font-black text-xs transition ${
                  currentPageIndex === 0
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Página 1
              </button>
              <button
                onClick={() => {
                  tts.stop();
                  setCurrentPageIndex(1);
                }}
                className={`py-1.5 px-4 rounded-lg font-black text-xs transition ${
                  currentPageIndex === 1
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Página 2 (Final Feliz)
              </button>
            </div>

            <div className="text-xs font-bold text-slate-500 hidden sm:block">
              {currentPageIndex + 1} de 2 páginas
            </div>
          </div>

          {/* Large Illustrated Story Page */}
          {currentPage && (
            <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl border-4 border-indigo-100 relative overflow-hidden transition-all">
              {/* Scene Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100">
                <div className="flex items-center gap-4">
                  <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br ${selectedStory.coverGradient} flex items-center justify-center text-4xl sm:text-5xl shadow-lg shrink-0 border-4 border-white animate-pulse`}>
                    {currentPage.illustrationEmoji}
                  </div>

                  <div>
                    <span className="text-xs font-extrabold uppercase px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {currentPage.sceneTheme}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                      {selectedStory.title}
                    </h2>
                    <p className="text-xs sm:text-sm font-bold text-indigo-600 mt-0.5">
                      {currentPage.subtitle}
                    </p>
                  </div>
                </div>

                {/* Sound status indicator */}
                {isPlayingAudio && (
                  <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-full text-indigo-700 font-bold text-xs animate-pulse">
                    <Volume2 size={16} />
                    <span>Lendo em voz alta...</span>
                  </div>
                )}
              </div>

              {/* Story Paragraphs with large kid-friendly typography and glowing reading highlight */}
              <div className="space-y-5 my-6">
                {currentPage.paragraphs.map((p, pIdx) => {
                  return (
                    <div
                      key={pIdx}
                      className={`p-4 sm:p-5 rounded-2xl transition-all duration-300 leading-relaxed text-base sm:text-lg text-slate-800 ${
                        isPlayingAudio
                          ? 'bg-indigo-50/80 border-2 border-indigo-300 shadow-sm'
                          : 'bg-slate-50/70 border border-slate-100'
                      }`}
                    >
                      <p className="font-medium text-slate-800 leading-relaxed">
                        {p}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Page 1: Interactive Prompt OR Page 2: Golden Happy Ending Badge */}
              {currentPageIndex === 0 && currentPage.interactivePrompt && (
                <div className="mt-8 p-4 sm:p-5 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border-2 border-amber-200 flex items-start gap-3">
                  <Heart className="text-amber-500 shrink-0 mt-0.5" size={22} />
                  <div>
                    <h4 className="text-xs font-black uppercase text-amber-800 tracking-wider">
                      Dica do Coração:
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 font-bold mt-0.5">
                      {currentPage.interactivePrompt}
                    </p>
                  </div>
                </div>
              )}

              {currentPageIndex === 1 && (
                <div className="mt-8 space-y-4">
                  {/* Golden Happy Ending */}
                  <div className="p-5 bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 rounded-3xl border-2 border-emerald-300 shadow-sm flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-md">
                      <Award size={24} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase text-emerald-800 tracking-wider">
                        Moral da História & Final Feliz:
                      </h4>
                      <p className="text-sm sm:text-base font-extrabold text-slate-900 mt-1">
                        "{selectedStory.moral}"
                      </p>
                    </div>
                  </div>

                  {/* Completion celebration badge */}
                  <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-indigo-900 font-extrabold text-xs sm:text-sm">
                      <Star className="text-amber-500" fill="currentColor" size={20} />
                      <span>
                        {completedStories.includes(selectedStory.id)
                          ? `História concluída por ${activeProfile.name}! Parabéns pelas estrelas!`
                          : 'Recompensa: Ganhe +5 Estrelinhas e marque como concluída!'}
                      </span>
                    </div>

                    <button
                      onClick={() => handleCelebrateCompletion()}
                      className={`py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm transition shadow-sm flex items-center gap-1.5 ${
                        completedStories.includes(selectedStory.id)
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-600 hover:to-emerald-600 text-white shadow-md animate-pulse'
                      }`}
                    >
                      <CheckCircle2 size={16} />
                      <span>{completedStories.includes(selectedStory.id) ? 'História Concluída ✓' : 'Concluir e Ganhar +5 ⭐'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Bottom Page Flipping & Action Buttons */}
              <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <button
                  onClick={handlePrevPage}
                  disabled={currentPageIndex === 0}
                  className={`py-3 px-5 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-2 transition ${
                    currentPageIndex === 0
                      ? 'opacity-30 cursor-not-allowed bg-slate-100 text-slate-400'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 shadow-xs'
                  }`}
                >
                  <ArrowLeft size={16} />
                  <span>Página Anterior</span>
                </button>

                {/* Central Audiobook Controller */}
                <div className="flex items-center gap-3">
                  {!isPlayingAudio ? (
                    <button
                      onClick={() => handlePlayPageAudio(currentPageIndex)}
                      className="py-3.5 px-6 sm:px-8 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-black text-sm sm:text-base shadow-lg hover:shadow-xl transition transform active:scale-95 flex items-center gap-2.5"
                    >
                      <Play size={20} fill="currentColor" />
                      <span>Ouvir com a {tts.getVoiceName()} 🎧</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleStopAudio}
                      className="py-3.5 px-6 sm:px-8 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-sm sm:text-base shadow-lg transition transform active:scale-95 flex items-center gap-2.5 animate-pulse"
                    >
                      <Square size={18} fill="currentColor" />
                      <span>Parar Leitura ⏹️</span>
                    </button>
                  )}
                </div>

                {currentPageIndex === 0 ? (
                  <button
                    onClick={handleNextPage}
                    className="py-3 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm flex items-center gap-2 transition shadow-md"
                  >
                    <span>Ir para Página 2 (Final Feliz)</span>
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    onClick={handleBackToList}
                    className="py-3 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm flex items-center gap-2 transition shadow-md"
                  >
                    <span>Mais Historinhas 📚</span>
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { audio } from '../../services/audioService';
import { tts } from '../../services/ttsService';
import { storage } from '../../services/storageService';
import { NarratedHelpButton } from '../NarratedHelpButton';
import { CelebrationModal } from '../CelebrationModal';
import {
  Heart,
  Activity,
  Thermometer,
  ShieldPlus,
  RotateCcw,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  ListFilter,
  X,
  Stethoscope,
  Smile,
} from 'lucide-react';

interface PatientPhase {
  id: number;
  name: string;
  emoji: string;
  condition: string;
  reassurance: string;
}

const DOCTOR_PHASES: PatientPhase[] = [
  { id: 1, name: 'Ursinho Teddy', emoji: '🧸', condition: 'Está um pouco quentinho após brincar no sol.', reassurance: 'O coraçãozinho do Teddy está batendo forte e com muito amor!' },
  { id: 2, name: 'Dino Rex', emoji: '🦖', condition: 'Ralou o joelhinho correndo no parque.', reassurance: 'Um curativo de estrelinha vai proteger o Dino!' },
  { id: 3, name: 'Gatinho Mingau', emoji: '🐱', condition: 'Precisa tomar a vacina anual da coragem.', reassurance: 'A vacina rápida protege o Mingau contra qualquer vírus!' },
  { id: 4, name: 'Coelhinha Lili', emoji: '🐰', condition: 'Comeu cenoura e quer checar os dentinhos e ouvidinho.', reassurance: 'Ouvido e boca limpinhos e saudáveis!' },
  { id: 5, name: 'Panda Pompom', emoji: '🐼', condition: 'Está com sono e precisa de vitaminas.', reassurance: 'Descanso e água fresca vão recarregar o Panda!' },
  { id: 6, name: 'Super Zeca', emoji: '🦸', condition: 'Pulou alto demais e sentiu o bracinho.', reassurance: 'Músculos fortes e sem perigo nenhum!' },
  { id: 7, name: 'Boneca Clara', emoji: '👧', condition: 'Com a gargantinha um pouco rouca.', reassurance: 'Com água morninha e mel a Clara vai ficar ótima!' },
  { id: 8, name: 'Robô Bip', emoji: '🤖', condition: 'Precisa checar os circuitos do coração.', reassurance: 'Bip-bip! Bateria de saúde 100% carregada!' },
  { id: 9, name: 'Macaquinho Pipo', emoji: '🐵', condition: 'Caiu do galho e quer um curativo colorido.', reassurance: 'O Pipo já está pronto para comer bananas de novo!' },
  { id: 10, name: 'Cãozinho Bob', emoji: '🐶', condition: 'Hora do checkup e da vitamina.', reassurance: 'Cachorrinho feliz e com o coração batendo firme!' },
  { id: 11, name: 'Princesa Aurora', emoji: '👑', condition: 'Acordou de um sono longo e quer checar a febre.', reassurance: 'Temperatura perfeitinha em 36 graus e meio!' },
  { id: 12, name: 'Pinguim Pingo', emoji: '🐧', condition: 'Sentiu um ventinho frio no gelo.', reassurance: 'Coração quentinho e pulmão limpo!' },
  { id: 13, name: 'Leãozinho Léo', emoji: '🦁', condition: 'Comeu rápido demais e a barriga roncou.', reassurance: 'Comer devagar é o segredo de quem tem força!' },
  { id: 14, name: 'Astronauta Leo', emoji: '🚀', condition: 'Voltou da Lua e precisa de oxigênio.', reassurance: 'Pulmões cheios de ar puro da Terra!' },
  { id: 15, name: 'Fadinha Flor', emoji: '🧚', condition: 'Asa cansada de tanto voar no jardim.', reassurance: 'Um curativo brilhante restaura a mágica da fadinha!' },
  { id: 16, name: 'Tubarãozinho Tubi', emoji: '🦈', condition: 'Nadou rápido e precisa checar a pulsação.', reassurance: 'Coração de tubarão forte e cheio de energia!' },
  { id: 17, name: 'Elefantinho Jambo', emoji: '🐘', condition: 'Espirrou água pela tromba.', reassurance: 'Tromba limpa e respiração tranquila!' },
  { id: 18, name: 'Girafinha Gigi', emoji: '🦒', condition: 'Pescoço longo para o estetoscópio alcançar!', reassurance: 'Tum-tum-tum ritmado e saudável!' },
  { id: 19, name: 'Polvinho Poli', emoji: '🐙', condition: 'Muitos bracinhos para conferir a força.', reassurance: 'Todos os oito tentáculos com energia máxima!' },
  { id: 20, name: 'Corujinha Bubu', emoji: '🦉', condition: 'Olhinhos grandes para exame de visão.', reassurance: 'Visão afiada para aprender na escolinha!' },
  { id: 21, name: 'Tigrinho Tom', emoji: '🐯', condition: 'Vacina da coragem para não ter medo de nada.', reassurance: 'Guerreiro corajoso que nem chorou!' },
  { id: 22, name: 'Tartaruguinha Tatá', emoji: '🐢', condition: 'Checando o casco firme e bem alimentado.', reassurance: 'Cálcio nos ossinhos e saúde pra durar cem anos!' },
  { id: 23, name: 'Porquinho Pipoca', emoji: '🐷', condition: 'Lavou as patinhas e quer o selo de saúde.', reassurance: 'Cheiroso e com a pele bem cuidada!' },
  { id: 24, name: 'Super-Herói Relâmpago', emoji: '⚡', condition: 'Gastou muita energia salvando o dia.', reassurance: 'Água e descanso para o herói voltar com tudo!' },
  { id: 25, name: 'Formatura Mini Clínica Mel', emoji: '🏆', condition: 'O grande teste final para virar Doutor Mirim!', reassurance: 'Parabéns, você é um verdadeiro herói da medicina e da empatia!' },
];

export const DoctorFriendGame: React.FC = () => {
  const [currentPhaseIdx, setCurrentPhaseIdx] = useState(0);
  const currentPatient = DOCTOR_PHASES[currentPhaseIdx] || DOCTOR_PHASES[0];

  const [selectedTool, setSelectedTool] = useState<'stethoscope' | 'thermometer' | 'bandage' | 'vaccine'>('stethoscope');
  const [heartbeatActive, setHeartbeatActive] = useState(false);
  const [tempChecked, setTempChecked] = useState(false);
  const [bandageApplied, setBandageApplied] = useState(false);
  const [vaccineGiven, setVaccineGiven] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showPhaseModal, setShowPhaseModal] = useState(false);

  useEffect(() => {
    loadPatient(currentPhaseIdx);
  }, [currentPhaseIdx]);

  const loadPatient = (idx: number) => {
    const p = DOCTOR_PHASES[idx] || DOCTOR_PHASES[0];
    setHeartbeatActive(false);
    setTempChecked(false);
    setBandageApplied(false);
    setVaccineGiven(false);
    setIsCompleted(false);

    tts.speak(
      `Consulta número ${p.id}: ${p.name}! ${p.condition} Use os instrumentos médicos com muito carinho!`
    );
  };

  const handleListenHeart = () => {
    setSelectedTool('stethoscope');
    setHeartbeatActive(true);
    audio.playHeartbeat();
    tts.speak('Tum-tum, tum-tum! Ouça o coraçãozinho! Ritmo perfeito e saudável!');
    setTimeout(() => {
      audio.playHeartbeat();
    }, 1200);
    checkFinish(true, tempChecked, bandageApplied, vaccineGiven);
  };

  const handleCheckTemp = () => {
    setSelectedTool('thermometer');
    setTempChecked(true);
    audio.playChime();
    tts.speak('Pip-pip! Temperatura em 36 graus e meio. Perfeitamente saudável!');
    checkFinish(heartbeatActive, true, bandageApplied, vaccineGiven);
  };

  const handleApplyBandage = () => {
    setSelectedTool('bandage');
    setBandageApplied(true);
    audio.playBubblePop();
    tts.speak('Curativo com estrelinha colocado! Um beijinho no machucado e sara rapidinho!');
    checkFinish(heartbeatActive, tempChecked, true, vaccineGiven);
  };

  const handleGiveVaccine = () => {
    setSelectedTool('vaccine');
    setVaccineGiven(true);
    audio.playChime();
    tts.speak('Gotinha e vacina da coragem aplicadas! O corpinho agora tem um escudo mágico contra vírus!');
    checkFinish(heartbeatActive, tempChecked, bandageApplied, true);
  };

  const checkFinish = (h: boolean, t: boolean, b: boolean, v: boolean) => {
    if (h && t && b && v && !isCompleted) {
      setTimeout(() => {
        setIsCompleted(true);
        storage.recordActivityCompleted('doctor');
        storage.unlockSticker('brave_heart');
        tts.speak(
          `Sensacional! ${currentPatient.name} está curado e feliz! ${currentPatient.reassurance}`
        );
      }, 500);
    }
  };

  const handleReset = () => {
    loadPatient(currentPhaseIdx);
  };

  const handleNextPhase = () => {
    const next = (currentPhaseIdx + 1) % DOCTOR_PHASES.length;
    setCurrentPhaseIdx(next);
  };

  const handlePrevPhase = () => {
    const prev = currentPhaseIdx > 0 ? currentPhaseIdx - 1 : DOCTOR_PHASES.length - 1;
    setCurrentPhaseIdx(prev);
  };

  const completedStepsCount = [heartbeatActive, tempChecked, bandageApplied, vaccineGiven].filter(Boolean).length;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg border-3 border-rose-300 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-black text-rose-950">
              Mini Clínica da Enfermeira Mel 🩺
            </h2>
            <NarratedHelpButton
              title="Visita ao Doutor Amigo"
              explanation="Toque nos instrumentos médicos: estetoscópio para o coração, termômetro para a febre, curativo com carinho e vacina da coragem!"
            />
          </div>
          <p className="text-xs sm:text-sm font-semibold text-rose-700 mt-1">
            25 Pacientes amigos para cuidar, curar e aprender sobre empatia!
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPhaseModal(true)}
            className="p-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold text-xs flex items-center gap-1.5 border border-rose-200 transition"
          >
            <ListFilter size={16} />
            <span>25 Consultas</span>
          </button>

          <button
            onClick={handleReset}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition flex items-center gap-1.5 text-xs"
          >
            <RotateCcw size={16} />
            <span>Recomeçar</span>
          </button>
        </div>
      </div>

      {/* Phase Navigator Banner */}
      <div className="bg-white/90 rounded-2xl p-3 border border-rose-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-rose-500 text-white font-black text-sm flex items-center justify-center shadow-sm">
            {currentPatient.id}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{currentPatient.emoji}</span>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight">
                Consulta {currentPatient.id}: {currentPatient.name}
              </h3>
            </div>
            <p className="text-[11px] text-rose-700 font-semibold">{currentPatient.condition}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevPhase}
            className="py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-700 font-bold text-xs border border-slate-200"
          >
            ◀ Anterior
          </button>

          <div className="bg-rose-100 px-3 py-1 rounded-xl text-center">
            <span className="text-xs font-black text-rose-900">{completedStepsCount} / 4 Cuidados</span>
          </div>

          <button
            onClick={handleNextPhase}
            className="py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-700 font-bold text-xs border border-slate-200"
          >
            Próxima ▶
          </button>
        </div>
      </div>

      {/* Main Clinic Room */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Patient Bed Area (col-span-8) */}
        <div className="lg:col-span-8 bg-gradient-to-br from-rose-50 via-sky-50 to-pink-50 rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-rose-200 flex flex-col items-center justify-center relative min-h-[380px]">
          {/* Patient Card */}
          <div className="relative text-center">
            <div className="w-36 h-36 sm:w-44 sm:h-44 bg-white rounded-3xl shadow-xl border-4 border-rose-300 flex items-center justify-center text-7xl sm:text-8xl animate-bounce-slow relative">
              {currentPatient.emoji}

              {/* Heartbeat pulse overlay */}
              {heartbeatActive && (
                <div className="absolute -top-3 -right-3 w-10 h-10 bg-rose-500 rounded-full flex items-center justify-center text-white shadow-lg animate-ping">
                  <Heart size={20} fill="currentColor" />
                </div>
              )}

              {/* Bandage sticker */}
              {bandageApplied && (
                <div className="absolute -bottom-2 -left-2 bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full text-xs font-black shadow-md">
                  🩹 Curativo OK
                </div>
              )}

              {/* Vaccine star */}
              {vaccineGiven && (
                <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white px-2 py-0.5 rounded-full text-xs font-black shadow-md">
                  💉 Vacinado ✓
                </div>
              )}
            </div>

            <h3 className="text-xl font-black text-slate-800 mt-4">{currentPatient.name}</h3>
            <p className="text-xs font-semibold text-rose-700 max-w-xs mx-auto mt-1">
              {currentPatient.reassurance}
            </p>
          </div>

          {/* Vitals monitor strip */}
          <div className="mt-6 flex flex-wrap justify-center gap-3 bg-white/80 p-3 rounded-2xl border border-rose-200">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Activity size={16} className={heartbeatActive ? 'text-rose-500 animate-pulse' : 'text-slate-400'} />
              <span>Coração: {heartbeatActive ? 'Forte & Feliz ❤️' : 'Aguardando'}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Thermometer size={16} className={tempChecked ? 'text-emerald-500' : 'text-slate-400'} />
              <span>Temp: {tempChecked ? '36.5°C Normal ✨' : 'Aguardando'}</span>
            </div>
          </div>
        </div>

        {/* Doctor Medical Tools (col-span-4) */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-5 shadow-lg border-3 border-rose-200 flex flex-col justify-between">
          <h4 className="text-xs uppercase tracking-wider font-extrabold text-slate-500 mb-3">
            Kit de Instrumentos da Mel
          </h4>

          <div className="space-y-2.5 flex-1 flex flex-col justify-around">
            <button
              onClick={handleListenHeart}
              className={`w-full p-3.5 rounded-2xl text-left border-2 transition flex items-center gap-3 ${
                heartbeatActive
                  ? 'border-rose-500 bg-rose-50 text-rose-950 font-bold'
                  : 'border-slate-200 hover:border-rose-300 hover:bg-slate-50'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Stethoscope size={22} />
              </div>
              <div className="truncate">
                <span className="block text-xs font-black">1. Ouvir Coração</span>
                <span className="text-[10px] text-slate-500">Estetoscópio mágico</span>
              </div>
            </button>

            <button
              onClick={handleCheckTemp}
              className={`w-full p-3.5 rounded-2xl text-left border-2 transition flex items-center gap-3 ${
                tempChecked
                  ? 'border-amber-500 bg-amber-50 text-amber-950 font-bold'
                  : 'border-slate-200 hover:border-amber-300 hover:bg-slate-50'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <Thermometer size={22} />
              </div>
              <div className="truncate">
                <span className="block text-xs font-black">2. Medir Temperatura</span>
                <span className="text-[10px] text-slate-500">Termômetro suave</span>
              </div>
            </button>

            <button
              onClick={handleApplyBandage}
              className={`w-full p-3.5 rounded-2xl text-left border-2 transition flex items-center gap-3 ${
                bandageApplied
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-950 font-bold'
                  : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                <ShieldPlus size={22} />
              </div>
              <div className="truncate">
                <span className="block text-xs font-black">3. Colocar Curativo</span>
                <span className="text-[10px] text-slate-500">Curativo com estrelinha</span>
              </div>
            </button>

            <button
              onClick={handleGiveVaccine}
              className={`w-full p-3.5 rounded-2xl text-left border-2 transition flex items-center gap-3 ${
                vaccineGiven
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold'
                  : 'border-slate-200 hover:border-emerald-300 hover:bg-slate-50'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Sparkles size={22} />
              </div>
              <div className="truncate">
                <span className="block text-xs font-black">4. Gotinha da Coragem</span>
                <span className="text-[10px] text-slate-500">Vacina de super-herói</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* 25 Phases Modal */}
      {showPhaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl border-4 border-rose-300 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-rose-900">
                <Heart size={24} fill="currentColor" />
                <h3 className="text-xl font-black">25 Consultas da Mini Clínica</h3>
              </div>
              <button
                onClick={() => setShowPhaseModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 p-1">
              {DOCTOR_PHASES.map((p, idx) => {
                const isCurrent = currentPhaseIdx === idx;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setCurrentPhaseIdx(idx);
                      setShowPhaseModal(false);
                    }}
                    className={`p-3 rounded-2xl border-2 text-left transition flex items-center gap-2.5 ${
                      isCurrent
                        ? 'border-rose-500 bg-rose-50 font-bold'
                        : 'border-slate-200 hover:border-rose-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-2xl">{p.emoji}</span>
                    <div className="truncate">
                      <span className="block text-xs font-black truncate">{p.name}</span>
                      <span className="text-[10px] text-slate-500 truncate block">{p.condition}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowPhaseModal(false)}
                className="py-2 px-5 rounded-xl bg-rose-500 text-white font-bold text-xs shadow-md"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory Celebration Modal */}
      <CelebrationModal
        isOpen={isCompleted}
        title="Paciente Curado com Carinho! ❤️✨"
        subtitle={`Você cuidou com perfeição do ${currentPatient.name}! Ganhou a medalha Coração Valente!`}
        badgeEmoji="🩺"
        starsEarned={3}
        onPlayAgain={() => loadPatient(currentPhaseIdx)}
        onContinue={handleNextPhase}
      />
    </div>
  );
};

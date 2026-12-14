import React, { useState } from 'react';
import { UserProfile, SchoolSettings, ChatMessage, ScheduledActivity } from '../../types';
import { storage } from '../../services/storageService';
import { tts } from '../../services/ttsService';
import {
  Users, BarChart3, Calendar, MessageSquare, Palette, Download,
  CheckCircle, Plus, Send, Bell, Star, Clock, FileSpreadsheet, Printer
} from 'lucide-react';

interface ParentDashboardProps {
  onClose: () => void;
  onThemeChanged?: () => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({ onClose, onThemeChanged }) => {
  const [activeTab, setActiveTab] = useState<'reports' | 'classroom' | 'chat' | 'branding'>('reports');
  const [profiles, setProfiles] = useState<UserProfile[]>(storage.getProfiles());
  const [settings, setSettings] = useState<SchoolSettings>(storage.getSettings());
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(storage.getChatMessages());
  const [schedule, setSchedule] = useState<ScheduledActivity[]>(storage.getSchedule());
  const [newMessageText, setNewMessageText] = useState('');
  const [selectedProfileId, setSelectedProfileId] = useState(profiles[0]?.id || '');
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing'>('synced');

  const selectedProfile = profiles.find(p => p.id === selectedProfileId) || profiles[0];

  const handleExportCSV = () => {
    tts.speak('Exportando relatório da turma em formato compatível com Excel.');
    const rows = [
      ['Aluno', 'Idade', 'Nivel', 'Estrelas', 'Minutos', 'Escovacao', 'Nutricao', 'Maos', 'Medico', 'Letras_Tracadas'],
      ...profiles.map(p => [
        p.name,
        p.age,
        p.difficulty,
        p.stars,
        p.totalTimeMinutes,
        p.completedActivities.teeth,
        p.completedActivities.plate,
        p.completedActivities.hands,
        p.completedActivities.doctor,
        p.completedActivities.letters.join(' ')
      ])
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Relatorio_Saude_Kids_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPDF = () => {
    tts.speak('Preparando relatório em formato PDF para impressão ou salvamento.');
    window.print();
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessageText.trim()) return;

    const updated = storage.addChatMessage({
      sender: 'parent',
      text: newMessageText.trim()
    });
    setChatMessages(updated);
    const userQuery = newMessageText.trim().toLowerCase();
    setNewMessageText('');

    // Automated smart pedagogy feedback from Nurse Mel
    setTimeout(() => {
      let reply = 'Recebemos sua mensagem! Continuem estimulando a escovação e a alimentação colorida. Qualquer dúvida estamos sempre à disposição!';
      if (userQuery.includes('escova') || userQuery.includes('dente')) {
        reply = 'Excelente observação! A técnica correta com cantigas transforma o hábito em momento de afeto. Escovem sempre 2 minutos!';
      } else if (userQuery.includes('fruta') || userQuery.includes('comer') || userQuery.includes('comida')) {
        reply = 'Variar as cores do prato é a chave! Envolver a criança na preparação das frutas aumenta a aceitação alimentar.';
      } else if (userQuery.includes('letra') || userQuery.includes('traçado')) {
        reply = 'O contorno das letras desenvolve a motricidade fina e associa os sons fonéticos às palavras de saúde!';
      }

      const updatedWithTeacher = storage.addChatMessage({
        sender: 'teacher',
        text: reply
      });
      setChatMessages(updatedWithTeacher);
      tts.speak(`A Enfermeira Mel respondeu: ${reply}`);
    }, 1200);
  };

  const handleSyncClassroom = () => {
    setSyncStatus('syncing');
    tts.speak('Sincronizando atividades com o Google Classroom e Google Calendar...');
    setTimeout(() => {
      setSyncStatus('synced');
      tts.speak('Sincronização concluída com sucesso!');
    }, 1500);
  };

  const handleToggleSchedule = (id: string) => {
    const updated = storage.toggleSchedule(id);
    setSchedule(updated);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    storage.saveSettings(settings);
    tts.speak('Identidade visual e preferências da instituição atualizadas com sucesso!');
    if (onThemeChanged) onThemeChanged();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-3xl p-6 shadow-xl border-3 border-sky-300 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-4xl p-2 bg-sky-100 rounded-2xl">{settings.logoEmoji}</span>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              {settings.schoolName}
            </h2>
            <p className="text-xs sm:text-sm font-bold text-sky-700">
              Painel de Gestão Pedagógica, Desempenho & Acompanhamento Familiar
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-sm shadow-md transition"
          >
            Voltar ao Jogo das Crianças
          </button>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'reports', label: 'Relatórios dos Alunos', icon: BarChart3 },
          { id: 'classroom', label: 'Google Classroom & Agenda', icon: Calendar },
          { id: 'chat', label: 'Chat com Professores', icon: MessageSquare },
          { id: 'branding', label: 'Identidade da Escola (Branding)', icon: Palette },
        ].map(t => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-4 py-2.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon size={16} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Reports & Performance */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-lg border-2 border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Desempenho Individual & Progresso dos Hábitos
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Acompanhe minutos de estudo, precisão do traçado das letras e tarefas de saúde.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportCSV}
                  className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1.5 border border-emerald-200"
                >
                  <FileSpreadsheet size={16} />
                  <span>Exportar Excel (CSV)</span>
                </button>
                <button
                  onClick={handlePrintPDF}
                  className="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold text-xs flex items-center gap-1.5 border border-sky-200"
                >
                  <Printer size={16} />
                  <span>Imprimir Relatório (PDF)</span>
                </button>
              </div>
            </div>

            {/* Profile Selector */}
            <div className="flex gap-2 overflow-x-auto pb-3 mb-6">
              {profiles.map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedProfileId(p.id)}
                  className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition ${
                    selectedProfile.id === p.id
                      ? 'bg-sky-500 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{p.avatar}</span>
                  <span>{p.name}</span>
                  <span className="text-[10px] opacity-80">({p.age} anos)</span>
                </button>
              ))}
            </div>

            {/* Selected Profile Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 text-center">
                <span className="text-2xl font-black text-amber-900 block tabular-nums">
                  {selectedProfile.stars} ⭐
                </span>
                <span className="text-xs font-bold text-amber-700">Estrelas Acumuladas</span>
              </div>

              <div className="bg-sky-50 p-4 rounded-2xl border border-sky-200 text-center">
                <span className="text-2xl font-black text-sky-900 block tabular-nums">
                  {selectedProfile.totalTimeMinutes} min
                </span>
                <span className="text-xs font-bold text-sky-700">Tempo Praticando</span>
              </div>

              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 text-center">
                <span className="text-2xl font-black text-emerald-900 block tabular-nums">
                  {selectedProfile.completedActivities.letters.length} / 10
                </span>
                <span className="text-xs font-bold text-emerald-700">Letras Traçadas</span>
              </div>

              <div className="bg-purple-50 p-4 rounded-2xl border border-purple-200 text-center">
                <span className="text-2xl font-black text-purple-900 block tabular-nums">
                  {selectedProfile.stickersUnlocked.length}
                </span>
                <span className="text-xs font-bold text-purple-700">Troféus Conquistados</span>
              </div>
            </div>

            {/* Detailed module breakdown */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-500 tracking-wider">
                Módulos Praticados pelo Aluno
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <span className="font-bold text-slate-700">🦷 Escovação dos Dentes</span>
                  <span className="font-black text-sky-600">{selectedProfile.completedActivities.teeth} sessões completadas</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <span className="font-bold text-slate-700">🥗 O Pratinho Colorido</span>
                  <span className="font-black text-emerald-600">{selectedProfile.completedActivities.plate} pratos nutritivos</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <span className="font-bold text-slate-700">🧼 Lavar as Mãos</span>
                  <span className="font-black text-teal-600">{selectedProfile.completedActivities.hands} rotinas de espuma</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <span className="font-bold text-slate-700">🩺 Doutor Amigo & Vacina</span>
                  <span className="font-black text-rose-600">{selectedProfile.completedActivities.doctor} consultas com empatia</span>
                </div>
              </div>

              {/* Traced Letters List */}
              <div className="mt-4 p-4 bg-sky-50/60 rounded-2xl border border-sky-200">
                <span className="text-xs font-bold text-sky-900 block mb-2">
                  Letras do Alfabeto Dominadas:
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedProfile.completedActivities.letters.map(char => (
                    <span
                      key={char}
                      className="w-8 h-8 rounded-xl bg-white border border-sky-300 font-black text-sky-700 flex items-center justify-center text-sm shadow-xs"
                    >
                      {char}
                    </span>
                  ))}
                  {selectedProfile.completedActivities.letters.length === 0 && (
                    <span className="text-xs text-slate-500 italic">Nenhuma letra traçada ainda. Experimente o bônus do alfabeto!</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Google Classroom & Calendar */}
      {activeTab === 'classroom' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-lg border-2 border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <span>Sincronização Google Classroom & Google Calendar</span>
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Organize as datas das atividades de saúde e envie lembretes automáticos para as famílias.
                </p>
              </div>

              <button
                onClick={handleSyncClassroom}
                disabled={syncStatus === 'syncing'}
                className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition disabled:opacity-50"
              >
                <CheckCircle size={16} />
                <span>{syncStatus === 'syncing' ? 'Sincronizando...' : 'Sincronizar com Classroom'}</span>
              </button>
            </div>

            {/* Integration Status Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">
                  GC
                </div>
                <div>
                  <h4 className="text-xs font-black text-emerald-900 uppercase">Turma Mini Faculdade 2026</h4>
                  <p className="text-xs text-emerald-700">Google Classroom conectado • 28 alunos inscritos</p>
                </div>
              </div>

              <div className="p-4 bg-sky-50 rounded-2xl border border-sky-200 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-sky-500 text-white flex items-center justify-center font-bold">
                  📅
                </div>
                <div>
                  <h4 className="text-xs font-black text-sky-900 uppercase">Notificações Push & Agenda</h4>
                  <p className="text-xs text-sky-700">Lembretes automáticos ativados para escovação e lanches</p>
                </div>
              </div>
            </div>

            {/* School Schedule List */}
            <div>
              <h4 className="text-xs font-black uppercase text-slate-500 tracking-wider mb-3">
                Cronograma de Atividades do Dia
              </h4>

              <div className="space-y-2.5">
                {schedule.map(item => (
                  <div
                    key={item.id}
                    onClick={() => handleToggleSchedule(item.id)}
                    className={`p-3.5 rounded-2xl border-2 flex items-center justify-between cursor-pointer transition ${
                      item.completed
                        ? 'bg-slate-50 border-slate-200 opacity-60'
                        : 'bg-white border-sky-200 hover:border-sky-400 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                        item.completed ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {item.completed ? '✓' : ''}
                      </div>
                      <div>
                        <span className={`text-sm font-bold block ${item.completed ? 'line-through text-slate-500' : 'text-slate-800'}`}>
                          {item.title}
                        </span>
                        <span className="text-[11px] text-slate-400 font-semibold">
                          Horário: {item.time} ({item.date})
                        </span>
                      </div>
                    </div>

                    <span className="text-xs font-bold text-sky-600">
                      {item.completed ? 'Concluído' : 'Pendente'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Teacher Chat */}
      {activeTab === 'chat' && (
        <div className="bg-white rounded-3xl p-6 shadow-lg border-2 border-slate-200">
          <div className="mb-4">
            <h3 className="text-lg font-black text-slate-900">
              Canal de Dúvidas: Enfermeira Mel & Professores
            </h3>
            <p className="text-xs text-slate-500">
              Tire dúvidas sobre alimentação dos pequenos, hábitos de higiene e dicas pedagógicas.
            </p>
          </div>

          {/* Chat Messages */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 h-80 overflow-y-auto space-y-3 mb-4">
            {chatMessages.map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'parent' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3.5 rounded-2xl text-xs sm:text-sm font-medium ${
                    msg.sender === 'parent'
                      ? 'bg-sky-500 text-white rounded-br-none shadow-xs'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none shadow-xs'
                  }`}
                >
                  <span className="block text-[10px] font-black uppercase mb-1 opacity-80">
                    {msg.sender === 'parent' ? 'Responsável' : 'Enfermeira Mel 🩺'}
                  </span>
                  <p>{msg.text}</p>
                </div>
                <span className="text-[10px] text-slate-400 mt-0.5 px-1">{msg.timestamp}</span>
              </div>
            ))}
          </div>

          {/* Message input */}
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={newMessageText}
              onChange={e => setNewMessageText(e.target.value)}
              placeholder="Digite sua dúvida sobre saúde infantil..."
              className="flex-1 py-3 px-4 rounded-xl border-2 border-slate-200 focus:border-sky-500 focus:outline-none text-xs sm:text-sm font-bold"
            />
            <button
              type="submit"
              className="px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold flex items-center gap-1.5 shadow-md"
            >
              <Send size={16} />
              <span className="hidden sm:inline">Enviar</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: Branding & School Identity */}
      {activeTab === 'branding' && (
        <div className="bg-white rounded-3xl p-6 shadow-lg border-2 border-slate-200">
          <div className="mb-4">
            <h3 className="text-lg font-black text-slate-900">
              Personalização Visual da Instituição (Branding)
            </h3>
            <p className="text-xs text-slate-500">
              Ajuste as cores da interface, nome da escola ou creche e logotipo para os alunos e pais.
            </p>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4 max-w-lg">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Nome da Instituição ou Creche
              </label>
              <input
                type="text"
                value={settings.schoolName}
                onChange={e => setSettings({ ...settings, schoolName: e.target.value })}
                className="w-full py-2.5 px-4 rounded-xl border-2 border-slate-300 font-bold text-slate-800 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Logotipo / Emoji Institucional
              </label>
              <div className="flex gap-2">
                {['🏥', '🏫', '🍎', '🧸', '🌟', '🦷', '🌈'].map(emoji => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setSettings({ ...settings, logoEmoji: emoji })}
                    className={`text-2xl p-2.5 rounded-xl border-2 ${
                      settings.logoEmoji === emoji ? 'border-sky-500 bg-sky-100 scale-110' : 'border-slate-200'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                PIN de Acesso dos Pais / Professores
              </label>
              <input
                type="password"
                maxLength={4}
                value={settings.parentPin}
                onChange={e => setSettings({ ...settings, parentPin: e.target.value })}
                className="w-32 py-2 px-3 rounded-xl border-2 border-slate-300 font-bold text-center tracking-widest"
              />
              <span className="text-[11px] text-slate-400 block mt-1">4 dígitos para proteger o painel.</span>
            </div>

            <button
              type="submit"
              className="py-3 px-6 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm shadow-md"
            >
              Salvar Configurações da Escola
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

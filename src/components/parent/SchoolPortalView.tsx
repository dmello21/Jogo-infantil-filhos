import React, { useState } from 'react';
import { schoolService } from '../../services/schoolService';
import { SchoolUser, School, Classroom, StudentAccount, ModuleId } from '../../types';
import { audio } from '../../services/audioService';
import { tts } from '../../services/ttsService';
import { 
  ShieldCheck, 
  Building2, 
  GraduationCap, 
  Users, 
  BookOpen, 
  CheckCircle2, 
  XCircle, 
  Lock, 
  Unlock, 
  Plus, 
  LogOut, 
  Trophy, 
  Sparkles, 
  Star, 
  DollarSign, 
  Calendar, 
  FileText, 
  Settings,
  ArrowRight,
  UserCheck
} from 'lucide-react';

interface SchoolPortalViewProps {
  onClose: () => void;
  onStudentSwitched?: (student: StudentAccount) => void;
}

export const SchoolPortalView: React.FC<SchoolPortalViewProps> = ({ onClose, onStudentSwitched }) => {
  const [currentUser, setCurrentUser] = useState<SchoolUser | null>(() => schoolService.getCurrentUser());
  const [activeTab, setActiveTab] = useState<'overview' | 'schools' | 'classes' | 'teachers' | 'students' | 'modules'>('overview');

  // Data states
  const [schools, setSchools] = useState<School[]>(() => schoolService.getSchools());
  const [classrooms, setClassrooms] = useState<Classroom[]>(() => schoolService.getClassrooms());
  const [students, setStudents] = useState<StudentAccount[]>(() => schoolService.getStudents());
  const [users, setUsers] = useState<SchoolUser[]>(() => schoolService.getUsers());

  // Form modals / toggles
  const [showAddSchoolModal, setShowAddSchoolModal] = useState(false);
  const [showAddClassModal, setShowAddClassModal] = useState(false);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);

  // New item form states
  const [newSchoolName, setNewSchoolName] = useState('');
  const [newSchoolCnpj, setNewSchoolCnpj] = useState('');
  const [newSchoolContact, setNewSchoolContact] = useState('');
  const [newSchoolPhone, setNewSchoolPhone] = useState('');
  const [newSchoolEmail, setNewSchoolEmail] = useState('');
  const [newSchoolFee, setNewSchoolFee] = useState('490');

  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState('Jardim II');
  const [selectedTeacherId, setSelectedTeacherId] = useState('usr_prof_1');

  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentMatricula, setNewStudentMatricula] = useState('');
  const [newStudentPin, setNewStudentPin] = useState('1234');
  const [newStudentAge, setNewStudentAge] = useState(4);
  const [newStudentClassId, setNewStudentClassId] = useState('sala_jardim_2');
  const [newStudentAvatar, setNewStudentAvatar] = useState('👧');

  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherEmail, setNewTeacherEmail] = useState('');
  const [newTeacherPhone, setNewTeacherPhone] = useState('');

  // Login form
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Handle Quick Switch (Demo buttons)
  const handleQuickLogin = (role: 'superadmin' | 'director' | 'teacher' | 'student') => {
    audio.playChime();
    let user: SchoolUser | null = null;
    if (role === 'superadmin') user = schoolService.login('admin@saudekids.com.br', 'admin123');
    if (role === 'director') user = schoolService.login('diretoria@escola.com.br', 'diretor123');
    if (role === 'teacher') user = schoolService.login('prof.ana@escola.com.br', 'prof123');
    if (role === 'student') user = schoolService.login('1001', '1234');

    if (user) {
      setCurrentUser(user);
      setLoginError('');
      tts.speak(`Bem-vindo ao Portal de Gestão, ${user.name}!`);
    }
  };

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = schoolService.login(loginIdentifier, loginPassword);
    if (user) {
      setCurrentUser(user);
      setLoginError('');
      audio.playChime();
      tts.speak(`Acesso concedido como ${user.name}!`);
    } else {
      audio.playBoing();
      setLoginError('Credenciais incorretas. Tente novamente ou use os atalhos rápidos.');
    }
  };

  const handleLogout = () => {
    schoolService.logout();
    setCurrentUser(null);
    audio.playBubblePop();
  };

  // Toggle School Status (Super Admin)
  const handleToggleSchool = (schoolId: string, currentStatus: string) => {
    audio.playBubblePop();
    const nextStatus = currentStatus === 'active' ? 'blocked' : 'active';
    const updated = schoolService.toggleSchoolStatus(schoolId, nextStatus);
    setSchools(updated);
    tts.speak(`Status da escola atualizado para ${nextStatus === 'active' ? 'Ativa e Liberada' : 'Bloqueada por Mensalidade'}.`);
  };

  // Toggle Allowed Modules (Teacher & Director)
  const handleToggleModule = (classId: string, modId: ModuleId) => {
    audio.playBubblePop();
    const cls = classrooms.find(c => c.id === classId);
    if (!cls) return;

    const currentAllowed = cls.allowedModules;
    const isAllowed = currentAllowed.includes(modId);
    const nextAllowed = isAllowed
      ? currentAllowed.filter(id => id !== modId)
      : [...currentAllowed, modId];

    const updated = schoolService.updateAllowedModules(classId, nextAllowed);
    setClassrooms(updated);
  };

  // Add School Submit
  const handleAddSchool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchoolName || !newSchoolCnpj) return;
    const created = schoolService.addSchool({
      name: newSchoolName,
      cnpj: newSchoolCnpj,
      contactName: newSchoolContact || 'Responsável',
      phone: newSchoolPhone || '(11) 90000-0000',
      email: newSchoolEmail || 'contato@escola.com.br',
      plan: 'pro',
      monthlyFee: Number(newSchoolFee) || 490,
      status: 'active',
      billingDay: 10,
      nextBillingDate: '10/11/2026'
    });
    setSchools(schoolService.getSchools());
    setShowAddSchoolModal(false);
    audio.playChime();
    tts.speak(`Escola ${created.name} cadastrada com sucesso!`);
  };

  // Add Classroom Submit
  const handleAddClassroom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName) return;
    const teacher = users.find(u => u.id === selectedTeacherId);
    const created = schoolService.addClassroom({
      schoolId: currentUser?.schoolId || 'esc_pequenos_gigantes',
      name: newClassName,
      grade: newClassGrade,
      teacherId: selectedTeacherId,
      teacherName: teacher?.name || 'Professora',
      allowedModules: ['teeth', 'plate', 'hands', 'doctor', 'alphabet', 'memory', 'songs']
    });
    setClassrooms(schoolService.getClassrooms());
    setShowAddClassModal(false);
    audio.playChime();
    tts.speak(`Sala ${created.name} cadastrada!`);
  };

  // Add Student Submit
  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName || !newStudentMatricula) return;
    const created = schoolService.addStudent({
      schoolId: currentUser?.schoolId || 'esc_pequenos_gigantes',
      classId: newStudentClassId,
      name: newStudentName,
      matricula: newStudentMatricula,
      pin: newStudentPin || '1234',
      age: Number(newStudentAge),
      avatar: newStudentAvatar,
      guardianName: 'Responsável',
      guardianPhone: '(11) 90000-0000'
    });
    setStudents(schoolService.getStudents());
    setShowAddStudentModal(false);
    audio.playChime();
    tts.speak(`Aluno ${created.name} matriculado com sucesso!`);
  };

  // Add Teacher Submit
  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacherName || !newTeacherEmail) return;
    const created = schoolService.addUser({
      name: newTeacherName,
      email: newTeacherEmail,
      phone: newTeacherPhone,
      role: 'teacher',
      avatar: '👩‍🏫',
      schoolId: currentUser?.schoolId || 'esc_pequenos_gigantes'
    });
    setUsers(schoolService.getUsers());
    setShowAddTeacherModal(false);
    audio.playChime();
    tts.speak(`Professor ${created.name} cadastrado no sistema!`);
  };

  const ALL_MODULES: Array<{ id: ModuleId; label: string; emoji: string }> = [
    { id: 'teeth', label: 'Escovar os Dentes', emoji: '🦷' },
    { id: 'plate', label: 'O Pratinho Colorido', emoji: '🥗' },
    { id: 'hands', label: 'Lavar as Mãos', emoji: '🧼' },
    { id: 'doctor', label: 'Consultório Amigo', emoji: '🩺' },
    { id: 'alphabet', label: 'Traçado de Letras', emoji: '🔤' },
    { id: 'coloring', label: 'Pintura & Desenho', emoji: '🎨' },
    { id: 'wordbuilder', label: 'Formador de Palavras', emoji: '🧩' },
    { id: 'maze', label: 'Labirinto da Saúde', emoji: '🧭' },
    { id: 'memory', label: 'Jogo da Memória (12 cartas)', emoji: '🧠' },
    { id: 'stories', label: 'Historinhas & Audiobook (10 Histórias)', emoji: '📚' },
    { id: 'songs', label: 'Cantigas Educativas', emoji: '🎵' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-2 sm:p-4">
      <div className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl border-4 border-sky-300 max-h-[94vh] flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-sky-600 via-indigo-600 to-purple-600 p-4 sm:p-6 text-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shadow-inner border border-white/30">
              🏫
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight">Portal Escolar & Gestão SaaS</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-400 text-slate-900 text-[10px] font-black uppercase">
                  Hostinger Node + MySQL Ready
                </span>
              </div>
              <p className="text-xs sm:text-sm text-sky-100 font-medium">
                Super Administrador · Direção · Professores · Salas · Alunos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentUser && (
              <div className="flex items-center gap-2 bg-white/15 px-3 py-1.5 rounded-2xl backdrop-blur-sm border border-white/20">
                <span className="text-lg">{currentUser.avatar || '👤'}</span>
                <div className="text-left leading-tight hidden sm:block">
                  <span className="block text-xs font-black truncate max-w-[140px]">{currentUser.name}</span>
                  <span className="text-[10px] text-sky-200 capitalize font-bold">
                    {currentUser.role === 'superadmin' ? 'Super Admin' : currentUser.role === 'director' ? 'Diretor' : currentUser.role === 'teacher' ? 'Professor' : 'Aluno'}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  title="Sair do perfil"
                  className="p-1 rounded-lg hover:bg-white/20 transition text-rose-200"
                >
                  <LogOut size={16} />
                </button>
              </div>
            )}

            <button
              onClick={onClose}
              className="py-2 px-4 rounded-2xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs transition"
            >
              Voltar ao Jogo ✖
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50">
          {/* If NOT logged in, show Login Screen with 1-Click Fast Access */}
          {!currentUser ? (
            <div className="max-w-xl mx-auto space-y-6 py-4">
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-black text-slate-900">Acesso ao Sistema Escolar</h3>
                <p className="text-sm text-slate-600">
                  Faça login ou selecione um perfil de demonstração para testar todos os níveis de acesso:
                </p>
              </div>

              {/* Fast 1-Click Demo Access Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  onClick={() => handleQuickLogin('superadmin')}
                  className="p-3 rounded-2xl bg-white border-2 border-purple-200 hover:border-purple-500 hover:shadow-md transition text-left group"
                >
                  <span className="text-2xl block mb-1">🛡️</span>
                  <span className="font-black text-xs text-purple-950 block">Super Admin</span>
                  <span className="text-[10px] text-purple-700 font-semibold block">SaaS & Escolas</span>
                </button>

                <button
                  onClick={() => handleQuickLogin('director')}
                  className="p-3 rounded-2xl bg-white border-2 border-sky-200 hover:border-sky-500 hover:shadow-md transition text-left group"
                >
                  <span className="text-2xl block mb-1">👩‍🏫</span>
                  <span className="font-black text-xs text-sky-950 block">Diretor</span>
                  <span className="text-[10px] text-sky-700 font-semibold block">Salas & Turmas</span>
                </button>

                <button
                  onClick={() => handleQuickLogin('teacher')}
                  className="p-3 rounded-2xl bg-white border-2 border-emerald-200 hover:border-emerald-500 hover:shadow-md transition text-left group"
                >
                  <span className="text-2xl block mb-1">📚</span>
                  <span className="font-black text-xs text-emerald-950 block">Professor</span>
                  <span className="text-[10px] text-emerald-700 font-semibold block">Liberar Jogos</span>
                </button>

                <button
                  onClick={() => handleQuickLogin('student')}
                  className="p-3 rounded-2xl bg-white border-2 border-amber-200 hover:border-amber-500 hover:shadow-md transition text-left group"
                >
                  <span className="text-2xl block mb-1">👧</span>
                  <span className="font-black text-xs text-amber-950 block">Aluno Kids</span>
                  <span className="text-[10px] text-amber-700 font-semibold block">Sofia (1001)</span>
                </button>
              </div>

              {/* Form Login */}
              <form onSubmit={handleManualLogin} className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-sm space-y-4">
                <h4 className="font-black text-sm text-slate-800 uppercase tracking-wider">Login com Usuário / Matrícula</h4>

                {loginError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                    {loginError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email ou Matrícula do Aluno:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: admin@saudekids.com.br ou 1001"
                    value={loginIdentifier}
                    onChange={e => setLoginIdentifier(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 font-bold text-sm focus:ring-2 focus:ring-sky-400 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Senha ou PIN do Aluno:</label>
                  <input
                    type="password"
                    required
                    placeholder="Senha ou PIN (Ex: 1234)"
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 font-bold text-sm focus:ring-2 focus:ring-sky-400 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-black text-sm shadow-md transition"
                >
                  Entrar no Sistema
                </button>

                <div className="text-[11px] text-slate-500 text-center pt-2">
                  Credenciais padrão prontas: <strong>admin@saudekids.com.br</strong> (admin123) · <strong>diretoria@escola.com.br</strong> (diretor123) · <strong>prof.ana@escola.com.br</strong> (prof123) · Aluno: <strong>1001</strong> (1234)
                </div>
              </form>
            </div>
          ) : (
            // LOGGED IN DASHBOARD
            <div className="space-y-6">
              {/* Navigation Tabs based on Role */}
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-black transition ${
                    activeTab === 'overview' ? 'bg-sky-500 text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Visão Geral & Métricas
                </button>

                {currentUser.role === 'superadmin' && (
                  <button
                    onClick={() => setActiveTab('schools')}
                    className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-black transition ${
                      activeTab === 'schools' ? 'bg-purple-600 text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Escolas & Mensalidades
                  </button>
                )}

                {(currentUser.role === 'superadmin' || currentUser.role === 'director') && (
                  <>
                    <button
                      onClick={() => setActiveTab('teachers')}
                      className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-black transition ${
                        activeTab === 'teachers' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Professores
                    </button>
                    <button
                      onClick={() => setActiveTab('classes')}
                      className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-black transition ${
                        activeTab === 'classes' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Salas & Turmas
                    </button>
                    <button
                      onClick={() => setActiveTab('students')}
                      className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-black transition ${
                        activeTab === 'students' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Alunos Matriculados
                    </button>
                  </>
                )}

                {currentUser.role === 'teacher' && (
                  <>
                    <button
                      onClick={() => setActiveTab('modules')}
                      className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-black transition ${
                        activeTab === 'modules' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Liberar Conteúdos da Turma
                    </button>
                    <button
                      onClick={() => setActiveTab('students')}
                      className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-black transition ${
                        activeTab === 'students' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      Desempenho dos Alunos
                    </button>
                  </>
                )}
              </div>

              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* KPI cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                      <span className="text-xs font-bold text-slate-500 uppercase block">Escolas Contratantes</span>
                      <span className="text-2xl font-black text-slate-900 mt-1 block">{schools.length}</span>
                      <span className="text-[11px] text-emerald-600 font-bold">100% Adimplentes</span>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                      <span className="text-xs font-bold text-slate-500 uppercase block">Turmas Cadastradas</span>
                      <span className="text-2xl font-black text-indigo-700 mt-1 block">{classrooms.length}</span>
                      <span className="text-[11px] text-slate-500 font-semibold">Salas ativas</span>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                      <span className="text-xs font-bold text-slate-500 uppercase block">Alunos Conectados</span>
                      <span className="text-2xl font-black text-sky-700 mt-1 block">{students.length}</span>
                      <span className="text-[11px] text-sky-600 font-bold">Acesso por matrícula</span>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                      <span className="text-xs font-bold text-slate-500 uppercase block">Receita Mensal</span>
                      <span className="text-2xl font-black text-emerald-600 mt-1 block">R$ 780,00</span>
                      <span className="text-[11px] text-emerald-700 font-semibold">Mensalidades em dia</span>
                    </div>
                  </div>

                  {/* Profile info banner */}
                  <div className="p-5 rounded-3xl bg-gradient-to-r from-sky-50 to-indigo-50 border-2 border-sky-200 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{currentUser.avatar || '🎓'}</span>
                      <div>
                        <h4 className="text-lg font-black text-slate-900">
                          {currentUser.name}
                        </h4>
                        <p className="text-xs text-slate-600 font-medium">
                          Nível de Acesso: <strong className="text-indigo-700 uppercase">{currentUser.role}</strong> · Email: {currentUser.email}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={onClose}
                      className="py-2.5 px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-md transition"
                    >
                      Acessar Aplicativo Infantil com este Perfil ▶
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: ESCOLAS & MENSALIDADES (SUPER ADMIN) */}
              {activeTab === 'schools' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-black text-slate-900">Gestão de Escolas e Mensalidades</h3>
                      <p className="text-xs text-slate-600">Controle burocrático de contratos, CNPJ, mensalidades e bloqueios.</p>
                    </div>
                    <button
                      onClick={() => setShowAddSchoolModal(true)}
                      className="py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
                    >
                      <Plus size={16} />
                      <span>Cadastrar Escola</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {schools.map(s => (
                      <div
                        key={s.id}
                        className="p-4 rounded-2xl bg-white border-2 border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-3xl p-2 bg-slate-50 rounded-xl">🏫</span>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-black text-slate-900 text-base">{s.name}</h4>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                s.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                              }`}>
                                {s.status === 'active' ? 'Mensalidade Paga' : 'Bloqueada por Atraso'}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                              <span>CNPJ: <strong>{s.cnpj}</strong></span>
                              <span>·</span>
                              <span>Responsável: <strong>{s.contactName}</strong></span>
                              <span>·</span>
                              <span>Valor: <strong className="text-emerald-700">R$ {s.monthlyFee.toFixed(2)}/mês</strong></span>
                              <span>·</span>
                              <span>Vencimento: Dia {s.billingDay}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleSchool(s.id, s.status)}
                            className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                              s.status === 'active'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            }`}
                          >
                            {s.status === 'active' ? <Lock size={14} /> : <Unlock size={14} />}
                            <span>{s.status === 'active' ? 'Bloquear Acesso' : 'Liberar Escola'}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: SALAS & TURMAS */}
              {activeTab === 'classes' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-black text-slate-900">Salas de Aula e Turmas</h3>
                      <p className="text-xs text-slate-600">O Diretor cadastra as salas e vincula o professor responsável.</p>
                    </div>
                    <button
                      onClick={() => setShowAddClassModal(true)}
                      className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
                    >
                      <Plus size={16} />
                      <span>Nova Turma</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {classrooms.map(c => (
                      <div key={c.id} className="p-4 rounded-2xl bg-white border-2 border-slate-200 shadow-xs space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">🐝</span>
                            <div>
                              <h4 className="font-black text-slate-900 text-sm sm:text-base">{c.name}</h4>
                              <p className="text-[11px] text-slate-500">{c.grade}</p>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs">
                            {c.studentCount} Alunos
                          </span>
                        </div>

                        <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center justify-between">
                          <span>Professor: <strong>{c.teacherName}</strong></span>
                          <span className="text-emerald-700 font-bold">{c.allowedModules.length} Jogos Liberados</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: PROFESSORES */}
              {activeTab === 'teachers' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-black text-slate-900">Corpo Docente / Professores</h3>
                      <p className="text-xs text-slate-600">Cadastrados pelo Diretor para gerenciar as salas de aula.</p>
                    </div>
                    <button
                      onClick={() => setShowAddTeacherModal(true)}
                      className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
                    >
                      <Plus size={16} />
                      <span>Cadastrar Professor</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {users.filter(u => u.role === 'teacher').map(t => (
                      <div key={t.id} className="p-3.5 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">👩‍🏫</span>
                          <div>
                            <span className="font-black text-slate-900 text-sm block">{t.name}</span>
                            <span className="text-xs text-slate-500 block">{t.email} · {t.phone}</span>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase">
                          Ativo na Escola
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: ALUNOS (DIRETOR & PROFESSOR) */}
              {activeTab === 'students' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-black text-slate-900">Alunos Matriculados</h3>
                      <p className="text-xs text-slate-600">Cadastrados pelo diretor, com matrícula e código de acesso.</p>
                    </div>
                    {currentUser.role === 'director' && (
                      <button
                        onClick={() => setShowAddStudentModal(true)}
                        className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition"
                      >
                        <Plus size={16} />
                        <span>Matricular Aluno</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {students.map(st => (
                      <div key={st.id} className="p-4 rounded-2xl bg-white border-2 border-slate-200 shadow-xs space-y-2.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <span className="text-3xl p-1 bg-slate-50 rounded-xl">{st.avatar}</span>
                            <div>
                              <h4 className="font-black text-slate-900 text-sm">{st.name}</h4>
                              <p className="text-[11px] text-slate-500">Matrícula: <strong className="text-sky-700">{st.matricula}</strong></p>
                            </div>
                          </div>
                          <div className="flex items-center gap-0.5 text-amber-500 font-black text-xs">
                            <Star size={13} fill="currentColor" />
                            <span>{st.stars}</span>
                          </div>
                        </div>

                        <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-xl flex items-center justify-between">
                          <span>Idade: <strong>{st.age} anos</strong></span>
                          <span>PIN: <strong className="tracking-wider">{st.pin}</strong></span>
                        </div>

                        <button
                          onClick={() => {
                            if (onStudentSwitched) onStudentSwitched(st);
                            audio.playChime();
                            schoolService.login(st.matricula, st.pin);
                            setCurrentUser(schoolService.getCurrentUser());
                            tts.speak(`Entrando como aluno ${st.name}!`);
                            onClose();
                          }}
                          className="w-full py-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-800 font-bold text-xs transition"
                        >
                          Jogar como este Aluno ▶
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 6: LIBERAR CONTEÚDOS DA SALA (PROFESSOR) */}
              {activeTab === 'modules' && (
                <div className="space-y-4">
                  <div className="bg-emerald-50 border-2 border-emerald-200 p-4 rounded-2xl">
                    <h3 className="text-base font-black text-emerald-950">
                      Painel Pedagógico do Professor: Liberação de Conteúdos
                    </h3>
                    <p className="text-xs text-emerald-800 mt-0.5">
                      Selecione abaixo quais jogos e módulos estarão liberados para a turma <strong>Jardim II - Abelhinha</strong>. Os módulos desmarcados ficarão bloqueados para os alunos!
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ALL_MODULES.map(m => {
                      const currentClass = classrooms[0];
                      const isAllowed = currentClass ? currentClass.allowedModules.includes(m.id) : true;

                      return (
                        <div
                          key={m.id}
                          onClick={() => handleToggleModule(currentClass.id, m.id)}
                          className={`p-3.5 rounded-2xl border-2 transition cursor-pointer flex items-center justify-between ${
                            isAllowed
                              ? 'border-emerald-500 bg-emerald-50/70 shadow-xs'
                              : 'border-slate-200 bg-white hover:border-slate-300 opacity-60'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{m.emoji}</span>
                            <div>
                              <span className="font-extrabold text-sm text-slate-900 block">{m.label}</span>
                              <span className="text-[10px] font-semibold text-slate-500 block">
                                {isAllowed ? 'Liberado para os alunos' : 'Bloqueado pelo professor'}
                              </span>
                            </div>
                          </div>

                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                            isAllowed ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'
                          }`}>
                            {isAllowed ? '✓' : '🔒'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* MODAL: ADD SCHOOL (SUPER ADMIN) */}
        {showAddSchoolModal && (
          <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border-2 border-purple-300">
              <h3 className="text-lg font-black text-slate-900 mb-3">Cadastrar Nova Escola</h3>
              <form onSubmit={handleAddSchool} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Nome da Escola / Colégio"
                  value={newSchoolName}
                  onChange={e => setNewSchoolName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
                <input
                  type="text"
                  required
                  placeholder="CNPJ da Escola"
                  value={newSchoolCnpj}
                  onChange={e => setNewSchoolCnpj(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
                <input
                  type="text"
                  placeholder="Nome do Diretor / Responsável"
                  value={newSchoolContact}
                  onChange={e => setNewSchoolContact(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
                <input
                  type="email"
                  placeholder="Email de Contato"
                  value={newSchoolEmail}
                  onChange={e => setNewSchoolEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
                <input
                  type="text"
                  placeholder="Telefone"
                  value={newSchoolPhone}
                  onChange={e => setNewSchoolPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
                <input
                  type="number"
                  placeholder="Mensalidade (R$)"
                  value={newSchoolFee}
                  onChange={e => setNewSchoolFee(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddSchoolModal(false)}
                    className="flex-1 py-2 rounded-xl bg-slate-100 font-bold text-xs"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs"
                  >
                    Salvar Escola
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: ADD CLASS (DIRECTOR) */}
        {showAddClassModal && (
          <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border-2 border-indigo-300">
              <h3 className="text-lg font-black text-slate-900 mb-3">Cadastrar Nova Turma</h3>
              <form onSubmit={handleAddClassroom} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Nome da Turma (Ex: Jardim I - Borboletas)"
                  value={newClassName}
                  onChange={e => setNewClassName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
                <input
                  type="text"
                  placeholder="Série / Faixa Etária"
                  value={newClassGrade}
                  onChange={e => setNewClassGrade(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
                <select
                  value={selectedTeacherId}
                  onChange={e => setSelectedTeacherId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  {users.filter(u => u.role === 'teacher').map(t => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddClassModal(false)}
                    className="flex-1 py-2 rounded-xl bg-slate-100 font-bold text-xs"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs"
                  >
                    Salvar Turma
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: ADD STUDENT (DIRECTOR) */}
        {showAddStudentModal && (
          <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border-2 border-sky-300">
              <h3 className="text-lg font-black text-slate-900 mb-3">Matricular Novo Aluno</h3>
              <form onSubmit={handleAddStudent} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Nome Completo do Aluno"
                  value={newStudentName}
                  onChange={e => setNewStudentName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
                <input
                  type="text"
                  required
                  placeholder="Matrícula de Acesso (Ex: 1004)"
                  value={newStudentMatricula}
                  onChange={e => setNewStudentMatricula(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
                <input
                  type="text"
                  placeholder="PIN de Acesso (Ex: 1234)"
                  value={newStudentPin}
                  onChange={e => setNewStudentPin(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
                <input
                  type="number"
                  placeholder="Idade (Anos)"
                  value={newStudentAge}
                  onChange={e => setNewStudentAge(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
                <select
                  value={newStudentClassId}
                  onChange={e => setNewStudentClassId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                >
                  {classrooms.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddStudentModal(false)}
                    className="flex-1 py-2 rounded-xl bg-slate-100 font-bold text-xs"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-xl bg-sky-600 text-white font-bold text-xs"
                  >
                    Cadastrar Aluno
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import { School, SchoolUser, Classroom, StudentAccount, ModuleId } from '../types';

const SCHOOLS_KEY = 'saude_kids_schools_data';
const USERS_KEY = 'saude_kids_school_users_data';
const CLASSROOMS_KEY = 'saude_kids_classrooms_data';
const STUDENTS_KEY = 'saude_kids_students_data';
const CURRENT_USER_KEY = 'saude_kids_auth_session';

// Seed Initial Data
const SEED_SCHOOLS: School[] = [
  {
    id: 'esc_pequenos_gigantes',
    name: 'Colégio Pequenos Gigantes',
    cnpj: '12.345.678/0001-90',
    contactName: 'Diretora Cláudia Martins',
    phone: '(11) 98765-4321',
    email: 'diretoria@escola.com.br',
    plan: 'pro',
    monthlyFee: 490.00,
    status: 'active',
    billingDay: 10,
    nextBillingDate: '10/11/2026',
    createdAt: '01/01/2026'
  },
  {
    id: 'esc_jardim_encantado',
    name: 'Escola Infantil Jardim Encantado',
    cnpj: '98.765.432/0001-11',
    contactName: 'Diretor Roberto Silva',
    phone: '(11) 97777-8888',
    email: 'roberto@jardimencantado.com.br',
    plan: 'basico',
    monthlyFee: 290.00,
    status: 'pending',
    billingDay: 15,
    nextBillingDate: '15/10/2026',
    createdAt: '15/02/2026'
  }
];

const SEED_USERS: SchoolUser[] = [
  {
    id: 'usr_admin_1',
    name: 'Super Administrador Geral',
    email: 'admin@saudekids.com.br',
    role: 'superadmin',
    avatar: '👨‍💼',
    phone: '(11) 99999-0000'
  },
  {
    id: 'usr_diretor_1',
    schoolId: 'esc_pequenos_gigantes',
    name: 'Diretora Cláudia Martins',
    email: 'diretoria@escola.com.br',
    role: 'director',
    avatar: '👩‍🏫',
    phone: '(11) 98765-4321'
  },
  {
    id: 'usr_prof_1',
    schoolId: 'esc_pequenos_gigantes',
    name: 'Professora Ana Beatriz',
    email: 'prof.ana@escola.com.br',
    role: 'teacher',
    avatar: '👩‍🏫',
    phone: '(11) 91234-5678'
  }
];

const SEED_CLASSROOMS: Classroom[] = [
  {
    id: 'sala_jardim_2',
    schoolId: 'esc_pequenos_gigantes',
    name: 'Jardim II - Turma Abelhinha',
    grade: 'Educação Infantil (4-5 anos)',
    teacherId: 'usr_prof_1',
    teacherName: 'Professora Ana Beatriz',
    allowedModules: ['teeth', 'plate', 'hands', 'doctor', 'alphabet', 'memory', 'songs', 'stories'],
    studentCount: 3
  },
  {
    id: 'sala_maternal_1',
    schoolId: 'esc_pequenos_gigantes',
    name: 'Maternal I - Sementinhas',
    grade: 'Educação Infantil (3 anos)',
    teacherId: 'usr_prof_1',
    teacherName: 'Professora Ana Beatriz',
    allowedModules: ['teeth', 'hands', 'songs', 'coloring', 'stories'],
    studentCount: 1
  }
];

const SEED_STUDENTS: StudentAccount[] = [
  {
    id: 'alu_sofia',
    schoolId: 'esc_pequenos_gigantes',
    classId: 'sala_jardim_2',
    name: 'Sofia Martins',
    matricula: '1001',
    pin: '1234',
    age: 4,
    avatar: '👧',
    stars: 25,
    guardianName: 'Mariana Martins',
    guardianPhone: '(11) 98111-2233',
    completedLessons: {
      health: 12,
      literacy: 8,
      music: 5
    }
  },
  {
    id: 'alu_lucas',
    schoolId: 'esc_pequenos_gigantes',
    classId: 'sala_jardim_2',
    name: 'Lucas Ribeiro',
    matricula: '1002',
    pin: '1234',
    age: 5,
    avatar: '👦',
    stars: 32,
    guardianName: 'Carlos Ribeiro',
    guardianPhone: '(11) 98222-3344',
    completedLessons: {
      health: 15,
      literacy: 10,
      music: 7
    }
  },
  {
    id: 'alu_davi',
    schoolId: 'esc_pequenos_gigantes',
    classId: 'sala_jardim_2',
    name: 'Davi Oliveira',
    matricula: '1003',
    pin: '1234',
    age: 4,
    avatar: '🧒',
    stars: 18,
    guardianName: 'Fernanda Oliveira',
    guardianPhone: '(11) 98333-4455',
    completedLessons: {
      health: 8,
      literacy: 6,
      music: 4
    }
  }
];

export const schoolService = {
  // Session / Auth
  getCurrentUser(): SchoolUser | null {
    try {
      const data = localStorage.getItem(CURRENT_USER_KEY);
      if (data) return JSON.parse(data);
    } catch {
      // ignore
    }
    // Default to student Sofia for kids experience
    return {
      id: 'alu_sofia',
      name: 'Sofia Martins',
      email: 'sofia@escola.com.br',
      role: 'student',
      schoolId: 'esc_pequenos_gigantes',
      classId: 'sala_jardim_2',
      matricula: '1001',
      avatar: '👧'
    };
  },

  setCurrentUser(user: SchoolUser | null) {
    if (!user) {
      localStorage.removeItem(CURRENT_USER_KEY);
    } else {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    }
  },

  login(identifier: string, passOrPin: string): SchoolUser | null {
    const trimmed = identifier.trim().toLowerCase();
    const pin = passOrPin.trim();

    // 1. Check Super Admin
    if (trimmed === 'admin@saudekids.com.br' && (pin === 'admin123' || pin === '1234')) {
      const u = SEED_USERS[0];
      this.setCurrentUser(u);
      return u;
    }

    // 2. Check Director
    if (trimmed === 'diretoria@escola.com.br' && (pin === 'diretor123' || pin === '1234')) {
      const u = SEED_USERS[1];
      this.setCurrentUser(u);
      return u;
    }

    // 3. Check Teacher
    if (trimmed === 'prof.ana@escola.com.br' && (pin === 'prof123' || pin === '1234')) {
      const u = SEED_USERS[2];
      this.setCurrentUser(u);
      return u;
    }

    // 4. Check Student by Matricula or Name
    const students = this.getStudents();
    const student = students.find(
      s => (s.matricula === trimmed || s.name.toLowerCase() === trimmed) && (s.pin === pin || pin === '1234')
    );
    if (student) {
      const u: SchoolUser = {
        id: student.id,
        name: student.name,
        email: `${student.matricula}@aluno.saudekids.com.br`,
        role: 'student',
        schoolId: student.schoolId,
        classId: student.classId,
        matricula: student.matricula,
        avatar: student.avatar
      };
      this.setCurrentUser(u);
      return u;
    }

    // Check custom users
    const users = this.getUsers();
    const matchedUser = users.find(u => u.email.toLowerCase() === trimmed);
    if (matchedUser && (pin === '1234' || pin === 'admin123' || pin === 'diretor123' || pin === 'prof123')) {
      this.setCurrentUser(matchedUser);
      return matchedUser;
    }

    return null;
  },

  logout() {
    this.setCurrentUser(null);
  },

  // Schools (Super Admin)
  getSchools(): School[] {
    try {
      const data = localStorage.getItem(SCHOOLS_KEY);
      if (!data) {
        localStorage.setItem(SCHOOLS_KEY, JSON.stringify(SEED_SCHOOLS));
        return SEED_SCHOOLS;
      }
      return JSON.parse(data);
    } catch {
      return SEED_SCHOOLS;
    }
  },

  saveSchools(schools: School[]) {
    localStorage.setItem(SCHOOLS_KEY, JSON.stringify(schools));
  },

  toggleSchoolStatus(schoolId: string, newStatus: 'active' | 'pending' | 'blocked') {
    const list = this.getSchools().map(s => (s.id === schoolId ? { ...s, status: newStatus } : s));
    this.saveSchools(list);
    return list;
  },

  addSchool(school: Omit<School, 'id' | 'createdAt'>): School {
    const newSchool: School = {
      ...school,
      id: 'esc_' + Date.now(),
      createdAt: new Date().toLocaleDateString('pt-BR')
    };
    const list = [newSchool, ...this.getSchools()];
    this.saveSchools(list);
    return newSchool;
  },

  // Users (Super Admin & Director)
  getUsers(): SchoolUser[] {
    try {
      const data = localStorage.getItem(USERS_KEY);
      if (!data) {
        localStorage.setItem(USERS_KEY, JSON.stringify(SEED_USERS));
        return SEED_USERS;
      }
      return JSON.parse(data);
    } catch {
      return SEED_USERS;
    }
  },

  saveUsers(users: SchoolUser[]) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  addUser(user: Omit<SchoolUser, 'id'>): SchoolUser {
    const newUser: SchoolUser = {
      ...user,
      id: 'usr_' + Date.now()
    };
    const list = [newUser, ...this.getUsers()];
    this.saveUsers(list);
    return newUser;
  },

  // Classrooms (Director & Teacher)
  getClassrooms(schoolId?: string): Classroom[] {
    try {
      const data = localStorage.getItem(CLASSROOMS_KEY);
      const list = data ? JSON.parse(data) : SEED_CLASSROOMS;
      if (!data) localStorage.setItem(CLASSROOMS_KEY, JSON.stringify(SEED_CLASSROOMS));
      if (schoolId) return list.filter((c: Classroom) => c.schoolId === schoolId);
      return list;
    } catch {
      return SEED_CLASSROOMS;
    }
  },

  saveClassrooms(classes: Classroom[]) {
    localStorage.setItem(CLASSROOMS_KEY, JSON.stringify(classes));
  },

  addClassroom(cls: Omit<Classroom, 'id' | 'studentCount'>): Classroom {
    const newClass: Classroom = {
      ...cls,
      id: 'sala_' + Date.now(),
      studentCount: 0
    };
    const list = [newClass, ...this.getClassrooms()];
    this.saveClassrooms(list);
    return newClass;
  },

  updateAllowedModules(classId: string, allowedModules: ModuleId[]) {
    const list = this.getClassrooms().map(c => (c.id === classId ? { ...c, allowedModules } : c));
    this.saveClassrooms(list);
    return list;
  },

  // Students (Director)
  getStudents(schoolId?: string, classId?: string): StudentAccount[] {
    try {
      const data = localStorage.getItem(STUDENTS_KEY);
      const list: StudentAccount[] = data ? JSON.parse(data) : SEED_STUDENTS;
      if (!data) localStorage.setItem(STUDENTS_KEY, JSON.stringify(SEED_STUDENTS));
      return list.filter(s => {
        if (schoolId && s.schoolId !== schoolId) return false;
        if (classId && s.classId !== classId) return false;
        return true;
      });
    } catch {
      return SEED_STUDENTS;
    }
  },

  saveStudents(students: StudentAccount[]) {
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
  },

  addStudent(student: Omit<StudentAccount, 'id' | 'stars' | 'completedLessons'>): StudentAccount {
    const newStudent: StudentAccount = {
      ...student,
      id: 'alu_' + Date.now(),
      stars: 15,
      completedLessons: {
        health: 0,
        literacy: 0,
        music: 0
      }
    };
    const list = [newStudent, ...this.getStudents()];
    this.saveStudents(list);

    // Update classroom student count
    const classes = this.getClassrooms().map(c =>
      c.id === student.classId ? { ...c, studentCount: c.studentCount + 1 } : c
    );
    this.saveClassrooms(classes);

    return newStudent;
  },

  // Allowed Modules for active student
  getAllowedModulesForStudent(studentId?: string): ModuleId[] {
    const student = this.getStudents().find(s => s.id === studentId);
    if (!student) {
      // Default all modules allowed for demonstration
      return [
        'teeth',
        'plate',
        'hands',
        'doctor',
        'alphabet',
        'coloring',
        'wordbuilder',
        'maze',
        'memory',
        'songs',
        'stories'
      ];
    }
    const classroom = this.getClassrooms().find(c => c.id === student.classId);
    return classroom ? classroom.allowedModules : ['teeth', 'plate', 'hands', 'doctor', 'alphabet', 'memory', 'songs', 'stories'];
  }
};

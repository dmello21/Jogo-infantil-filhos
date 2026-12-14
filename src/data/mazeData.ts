export interface MazeCollectible {
  row: number;
  col: number;
  emoji: string;
  name: string;
}

export interface MazeLevel {
  id: number;
  title: string;
  subtitle: string;
  size: number; // 5 for 5x5, 6 for 6x6
  grid: number[][]; // 0: path, 1: wall
  start: { row: number; col: number };
  goal: { row: number; col: number };
  collectibles: MazeCollectible[];
  goalEmoji: string;
  goalName: string;
}

/**
 * BFS Path validator to guarantee solvability
 */
export function isMazeSolvable(maze: MazeLevel): boolean {
  return findShortestPath(maze, maze.start, maze.goal) !== null;
}

/**
 * Finds shortest path between two points on the maze
 */
export function findShortestPath(
  maze: MazeLevel,
  from: { row: number; col: number },
  to: { row: number; col: number }
): Array<{ row: number; col: number }> | null {
  const { size, grid } = maze;
  if (grid[to.row][to.col] === 1) return null;

  const queue: Array<{ row: number; col: number; path: Array<{ row: number; col: number }> }> = [
    { row: from.row, col: from.col, path: [from] },
  ];
  const visited = new Set<string>();
  visited.add(`${from.row},${from.col}`);

  const dirs = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr.row === to.row && curr.col === to.col) {
      return curr.path;
    }

    for (const [dr, dc] of dirs) {
      const nr = curr.row + dr;
      const nc = curr.col + dc;
      if (
        nr >= 0 &&
        nr < size &&
        nc >= 0 &&
        nc < size &&
        grid[nr][nc] === 0 &&
        !visited.has(`${nr},${nc}`)
      ) {
        visited.add(`${nr},${nc}`);
        queue.push({
          row: nr,
          col: nc,
          path: [...curr.path, { row: nr, col: nc }],
        });
      }
    }
  }

  return null;
}

export const MAZE_LEVELS: MazeLevel[] = [
  // --- FASE 1: O Caminho da Águinha Pura (5x5) ---
  {
    id: 1,
    title: 'Fase 1: O Caminho da Águinha Pura 💧',
    subtitle: 'Ajude a gotinha a colher as maçãs e chegar ao coração!',
    size: 5,
    grid: [
      [0, 0, 0, 0, 0],
      [1, 1, 0, 1, 0],
      [0, 0, 0, 1, 0],
      [0, 1, 0, 0, 0],
      [0, 1, 1, 1, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 2, emoji: '🍎', name: 'Maçã Vermelha' },
      { row: 2, col: 1, emoji: '🍐', name: 'Pêra Doce' },
      { row: 3, col: 3, emoji: '🍓', name: 'Moranguinho' },
    ],
    goalEmoji: '❤️',
    goalName: 'Coração Saudável',
  },

  // --- FASE 2: Pomar de Frutinhas Coloridas (5x5) ---
  {
    id: 2,
    title: 'Fase 2: Pomar de Frutinhas Coloridas 🍎',
    subtitle: 'Siga a trilha ensolarada sem bater nos tijolinhos!',
    size: 5,
    grid: [
      [0, 1, 0, 0, 0],
      [0, 1, 0, 1, 0],
      [0, 0, 0, 1, 0],
      [1, 1, 0, 0, 0],
      [0, 0, 0, 1, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 2, col: 0, emoji: '🍌', name: 'Banana' },
      { row: 0, col: 3, emoji: '🍊', name: 'Laranja' },
      { row: 4, col: 2, emoji: '🍇', name: 'Uva' },
    ],
    goalEmoji: '❤️',
    goalName: 'Coração Forte',
  },

  // --- FASE 3: O Parque da Hidratação (5x5) ---
  {
    id: 3,
    title: 'Fase 3: O Parque da Hidratação 🌊',
    subtitle: 'Caminhe pelas curvas do parque para encher a garrafinha!',
    size: 5,
    grid: [
      [0, 0, 0, 1, 0],
      [0, 1, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 1, 0],
      [1, 1, 0, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 1, col: 3, emoji: '💧', name: 'Água Pura' },
      { row: 3, col: 1, emoji: '🍉', name: 'Melancia' },
      { row: 4, col: 2, emoji: '🥥', name: 'Água de Coco' },
    ],
    goalEmoji: '🌟',
    goalName: 'Estrela Brilhante',
  },

  // --- FASE 4: Bosque dos Vegetais Mágicos (5x5) ---
  {
    id: 4,
    title: 'Fase 4: Bosque dos Vegetais Mágicos 🥦',
    subtitle: 'Desvie das cerquinhas de madeira e colha vitaminas!',
    size: 5,
    grid: [
      [0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 1, 0],
      [1, 1, 0, 1, 0],
      [0, 0, 0, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 4, emoji: '🥦', name: 'Brócolis' },
      { row: 2, col: 2, emoji: '🥕', name: 'Cenoura' },
      { row: 4, col: 0, emoji: '🍅', name: 'Tomate' },
    ],
    goalEmoji: '❤️',
    goalName: 'Coração Campeão',
  },

  // --- FASE 5: Castelo dos Dentes Limpinhos (5x5) ---
  {
    id: 5,
    title: 'Fase 5: Castelo dos Dentes Limpinhos 🦷',
    subtitle: 'Encontre a escova e a pasta pelo labirinto!',
    size: 5,
    grid: [
      [0, 1, 0, 0, 0],
      [0, 0, 0, 1, 0],
      [1, 1, 0, 1, 0],
      [0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 1, col: 1, emoji: '🪥', name: 'Escovinha' },
      { row: 0, col: 4, emoji: '🧴', name: 'Pasta' },
      { row: 3, col: 2, emoji: '🫧', name: 'Espuminha' },
    ],
    goalEmoji: '🦷',
    goalName: 'Super Dentinho',
  },

  // --- FASE 6: Trilha da Higiene das Mãos (5x5) ---
  {
    id: 6,
    title: 'Fase 6: Trilha da Higiene das Mãos 🧼',
    subtitle: 'Espalhe sabonete e água para vencer os micróbios!',
    size: 5,
    grid: [
      [0, 0, 0, 0, 0],
      [1, 0, 1, 1, 0],
      [0, 0, 0, 0, 0],
      [0, 1, 1, 0, 1],
      [0, 0, 0, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 3, emoji: '🧼', name: 'Sabão Cheiroso' },
      { row: 2, col: 1, emoji: '🫧', name: 'Bolha' },
      { row: 4, col: 1, emoji: '💧', name: 'Água Limpa' },
    ],
    goalEmoji: '✨',
    goalName: 'Mãos Brilhantes',
  },

  // --- FASE 7: Labirinto do Sol da Manhã (5x5) ---
  {
    id: 7,
    title: 'Fase 7: Labirinto do Sol da Manhã ☀️',
    subtitle: 'Aqueça o corpinho com raios de sol e ar puro!',
    size: 5,
    grid: [
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 1],
      [0, 0, 0, 0, 0],
      [1, 0, 1, 1, 0],
      [0, 0, 0, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 4, emoji: '☀️', name: 'Raio de Sol' },
      { row: 2, col: 2, emoji: '🍊', name: 'Laranja' },
      { row: 4, col: 1, emoji: '🏃', name: 'Energia' },
    ],
    goalEmoji: '🌈',
    goalName: 'Arco-Íris Saudável',
  },

  // --- FASE 8: Recanto da Soneca Gostosa (5x5) ---
  {
    id: 8,
    title: 'Fase 8: Recanto da Soneca Gostosa 🌙',
    subtitle: 'Pegue as estrelinhas e chegue à caminha dos bons sonhos!',
    size: 5,
    grid: [
      [0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 4, emoji: '⭐', name: 'Estrelinha' },
      { row: 2, col: 2, emoji: '✨', name: 'Bons Sonhos' },
      { row: 4, col: 0, emoji: '🧸', name: 'Ursinho' },
    ],
    goalEmoji: '🛌',
    goalName: 'Caminha Fofa',
  },

  // --- FASE 9: A Horta da Enfermeira Mel (5x5) ---
  {
    id: 9,
    title: 'Fase 9: A Horta da Enfermeira Mel 👩‍⚕️',
    subtitle: 'Colha todos os vegetais fresquinhos do canteiro!',
    size: 5,
    grid: [
      [0, 1, 0, 0, 0],
      [0, 1, 0, 1, 0],
      [0, 0, 0, 1, 0],
      [1, 0, 0, 0, 0],
      [0, 0, 1, 1, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 1, col: 2, emoji: '🥕', name: 'Cenoura' },
      { row: 3, col: 1, emoji: '🥬', name: 'Alface' },
      { row: 0, col: 4, emoji: '🍅', name: 'Tomatinho' },
    ],
    goalEmoji: '🥗',
    goalName: 'Salada Mista',
  },

  // --- FASE 10: O Vale dos Super Heróis (5x5) ---
  {
    id: 10,
    title: 'Fase 10: O Vale dos Super Heróis 🦸',
    subtitle: 'Mostre sua agilidade e conquiste o troféu da saúde!',
    size: 5,
    grid: [
      [0, 0, 0, 1, 0],
      [1, 1, 0, 0, 0],
      [0, 0, 0, 1, 0],
      [0, 1, 0, 1, 0],
      [0, 1, 0, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 1, col: 3, emoji: '💪', name: 'Força' },
      { row: 2, col: 1, emoji: '🍎', name: 'Maçã' },
      { row: 4, col: 2, emoji: '💧', name: 'Água' },
    ],
    goalEmoji: '🏆',
    goalName: 'Troféu Campeão',
  },

  // --- FASES 11 a 25 (Desafios Ampliados 6x6 e 5x5) ---
  {
    id: 11,
    title: 'Fase 11: O Labirinto das Frutas Vermelhas 🍓',
    subtitle: 'Encontre o caminho entre os arbustos do bosque!',
    size: 5,
    grid: [
      [0, 0, 0, 0, 0],
      [0, 1, 0, 1, 0],
      [0, 1, 0, 1, 0],
      [0, 1, 0, 0, 0],
      [0, 0, 0, 1, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 2, emoji: '🍓', name: 'Morango' },
      { row: 2, col: 2, emoji: '🍒', name: 'Cereja' },
      { row: 3, col: 3, emoji: '🍎', name: 'Maçã' },
    ],
    goalEmoji: '❤️',
    goalName: 'Coração Saudável',
  },

  {
    id: 12,
    title: 'Fase 12: A Trilha das Águas Cristalinas 🌊',
    subtitle: 'A água da nascente desce pela montanha limpa!',
    size: 5,
    grid: [
      [0, 1, 0, 0, 0],
      [0, 0, 0, 1, 0],
      [0, 1, 0, 1, 0],
      [0, 1, 0, 0, 0],
      [0, 0, 0, 1, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 1, col: 2, emoji: '💧', name: 'Água Doce' },
      { row: 3, col: 3, emoji: '🍉', name: 'Melancia' },
      { row: 4, col: 0, emoji: '🥥', name: 'Coco' },
    ],
    goalEmoji: '💎',
    goalName: 'Diamante Puro',
  },

  {
    id: 13,
    title: 'Fase 13: Caminho do Postinho Amigo 🏥',
    subtitle: 'Vamos visitar o consultório para fazer um checkup!',
    size: 5,
    grid: [
      [0, 0, 0, 1, 0],
      [1, 1, 0, 1, 0],
      [0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 2, emoji: '🩺', name: 'Estetoscópio' },
      { row: 2, col: 2, emoji: '🩹', name: 'Curativo' },
      { row: 4, col: 1, emoji: '🌡️', name: 'Termômetro' },
    ],
    goalEmoji: '🏥',
    goalName: 'Hospital Infantil',
  },

  {
    id: 14,
    title: 'Fase 14: Jardim das Borboletas 🦋',
    subtitle: 'Respire o perfume das flores e sinta a natureza!',
    size: 5,
    grid: [
      [0, 0, 1, 0, 0],
      [0, 0, 0, 0, 1],
      [1, 1, 0, 1, 0],
      [0, 0, 0, 0, 0],
      [0, 1, 1, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 3, emoji: '🌷', name: 'Tulipa' },
      { row: 2, col: 2, emoji: '🌻', name: 'Girassol' },
      { row: 3, col: 1, emoji: '🦋', name: 'Borboleta' },
    ],
    goalEmoji: '🌺',
    goalName: 'Flor Radiante',
  },

  {
    id: 15,
    title: 'Fase 15: Pista da Bicicletinha 🚲',
    subtitle: 'Pedale com atenção e desvie dos cones de brinquedo!',
    size: 5,
    grid: [
      [0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 1, 0, 0, 0],
      [0, 1, 0, 1, 1],
      [0, 0, 0, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 4, emoji: '🚲', name: 'Bicicleta' },
      { row: 2, col: 2, emoji: '⛑️', name: 'Capacete' },
      { row: 4, col: 1, emoji: '🛴', name: 'Patinete' },
    ],
    goalEmoji: '🏁',
    goalName: 'Linha de Chegada',
  },

  {
    id: 16,
    title: 'Fase 16: O Bosque dos Bons Hábitos 🌳',
    subtitle: 'Árvores altas que filtram o oxigênio para nós!',
    size: 5,
    grid: [
      [0, 1, 0, 0, 0],
      [0, 1, 0, 1, 0],
      [0, 0, 0, 1, 0],
      [1, 1, 0, 0, 0],
      [0, 0, 0, 1, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 1, col: 2, emoji: '🍃', name: 'Folha Verde' },
      { row: 3, col: 3, emoji: '🍎', name: 'Maçã' },
      { row: 4, col: 0, emoji: '🌳', name: 'Árvore' },
    ],
    goalEmoji: '🏡',
    goalName: 'Casinha Acolhedora',
  },

  {
    id: 17,
    title: 'Fase 17: A Dança do Fio Dental 🧵',
    subtitle: 'Passando suave entre os dentes para não deixar sujeira!',
    size: 5,
    grid: [
      [0, 0, 0, 1, 0],
      [0, 1, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 1, 0],
      [1, 1, 0, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 2, emoji: '🧵', name: 'Fio Dental' },
      { row: 3, col: 1, emoji: '🦷', name: 'Dente' },
      { row: 4, col: 2, emoji: '✨', name: 'Brilho' },
    ],
    goalEmoji: '😁',
    goalName: 'Sorriso Nota Dez',
  },

  {
    id: 18,
    title: 'Fase 18: Festival das Cores Nutritivas 🥗',
    subtitle: 'Quanto mais colorido o prato, mais forte você fica!',
    size: 5,
    grid: [
      [0, 0, 0, 0, 0],
      [1, 1, 0, 1, 0],
      [0, 0, 0, 1, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 3, emoji: '🥕', name: 'Cenoura Laranja' },
      { row: 2, col: 1, emoji: '🥦', name: 'Brócolis Verde' },
      { row: 4, col: 2, emoji: '🍅', name: 'Tomate Vermelho' },
    ],
    goalEmoji: '🍲',
    goalName: 'Prato do Campeão',
  },

  {
    id: 19,
    title: 'Fase 19: A Lagoa dos Patinhos Limpinhos 🦆',
    subtitle: 'Água limpa e fresca para refrescar no verão!',
    size: 5,
    grid: [
      [0, 1, 0, 0, 0],
      [0, 0, 0, 1, 0],
      [1, 1, 0, 1, 0],
      [0, 0, 0, 0, 0],
      [0, 1, 0, 1, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 3, emoji: '🦆', name: 'Patinho' },
      { row: 3, col: 1, emoji: '💧', name: 'Gotinha' },
      { row: 4, col: 2, emoji: '🫧', name: 'Espuminha' },
    ],
    goalEmoji: '🌈',
    goalName: 'Arco-Íris',
  },

  {
    id: 20,
    title: 'Fase 20: Academia dos Pequenos Fortes 🏋️',
    subtitle: 'Alongue os bracinhos, pule e respire bem fundo!',
    size: 5,
    grid: [
      [0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 0, 0],
      [1, 1, 0, 1, 1],
      [0, 0, 0, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 2, emoji: '⚽', name: 'Bola' },
      { row: 2, col: 3, emoji: '🏃', name: 'Tênis' },
      { row: 4, col: 1, emoji: '🥇', name: 'Medalha' },
    ],
    goalEmoji: '🏆',
    goalName: 'Troféu Ouro',
  },

  {
    id: 21,
    title: 'Fase 21: Reino das Vitaminas A, B, C e D 👑',
    subtitle: 'Encontre os alimentos que protegem seu corpinho!',
    size: 5,
    grid: [
      [0, 0, 1, 0, 0],
      [1, 0, 1, 0, 1],
      [0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 3, emoji: '🍊', name: 'Vitamina C' },
      { row: 2, col: 1, emoji: '🥛', name: 'Cálcio' },
      { row: 4, col: 2, emoji: '🥚', name: 'Proteína' },
    ],
    goalEmoji: '👑',
    goalName: 'Coroa da Saúde',
  },

  {
    id: 22,
    title: 'Fase 22: O Pomar Secreto de Bananas 🍌',
    subtitle: 'Caminhe até o ninho das frutas amarelinhas!',
    size: 5,
    grid: [
      [0, 0, 0, 0, 0],
      [1, 1, 0, 1, 0],
      [0, 0, 0, 1, 0],
      [0, 1, 0, 0, 0],
      [0, 1, 1, 1, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 4, emoji: '🍌', name: 'Banana Nanica' },
      { row: 2, col: 1, emoji: '🍌', name: 'Banana Prata' },
      { row: 3, col: 3, emoji: '🍌', name: 'Banana Ouro' },
    ],
    goalEmoji: '❤️',
    goalName: 'Coração Contente',
  },

  {
    id: 23,
    title: 'Fase 23: A Fonte da Longevidade ⛲',
    subtitle: 'Água que corre livre trazendo frescor e pureza!',
    size: 5,
    grid: [
      [0, 1, 0, 0, 0],
      [0, 1, 0, 1, 0],
      [0, 0, 0, 1, 0],
      [0, 1, 0, 0, 0],
      [0, 1, 1, 1, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 2, col: 0, emoji: '⛲', name: 'Fonte' },
      { row: 0, col: 3, emoji: '💧', name: 'Gotinha' },
      { row: 3, col: 2, emoji: '🌿', name: 'Menta' },
    ],
    goalEmoji: '💖',
    goalName: 'Coração Iluminado',
  },

  {
    id: 24,
    title: 'Fase 24: O Caminho da Coragem e do Abraço 🫂',
    subtitle: 'Sem medo do médico e sempre pronto para aprender!',
    size: 5,
    grid: [
      [0, 0, 0, 1, 0],
      [0, 1, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 1, 0],
      [1, 1, 0, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 1, emoji: '🫂', name: 'Abraço' },
      { row: 1, col: 4, emoji: '⭐', name: 'Coragem' },
      { row: 3, col: 2, emoji: '🥰', name: 'Carinho' },
    ],
    goalEmoji: '🌟',
    goalName: 'Estrela Mágica',
  },

  {
    id: 25,
    title: 'Fase 25: O Grande Castelo da Saúde Plena 🏰',
    subtitle: 'A grande formatura do Clube da Saúde Kids!',
    size: 5,
    grid: [
      [0, 0, 0, 0, 0],
      [1, 0, 1, 1, 0],
      [0, 0, 0, 0, 0],
      [0, 1, 1, 0, 1],
      [0, 0, 0, 0, 0],
    ],
    start: { row: 0, col: 0 },
    goal: { row: 4, col: 4 },
    collectibles: [
      { row: 0, col: 2, emoji: '🎓', name: 'Capelo' },
      { row: 2, col: 2, emoji: '📜', name: 'Diploma' },
      { row: 4, col: 1, emoji: '🥇', name: 'Medalha de Ouro' },
    ],
    goalEmoji: '🏰',
    goalName: 'Castelo da Saúde Kids',
  },
];

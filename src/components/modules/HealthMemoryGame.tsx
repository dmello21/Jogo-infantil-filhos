import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { audio } from '../../services/audioService';
import { tts } from '../../services/ttsService';
import { storage } from '../../services/storageService';
import { NarratedHelpButton } from '../NarratedHelpButton';
import { CelebrationModal } from '../CelebrationModal';
import { RotateCcw, Sparkles, ArrowLeft, ArrowRight, ListFilter, X, Brain, Trophy, Star } from 'lucide-react';

interface MemoryCard {
  id: number;
  pairId: string;
  type: 'image' | 'word';
  content: string;
  label: string;
  matched: boolean;
}

interface MemoryPhase {
  id: number;
  title: string;
  category: string;
  emoji: string;
  pairs: Array<{ pairId: string; emoji: string; word: string; note: string }>;
}

// Exactly 6 pairs = 12 cards in every single phase!
const MEMORY_PHASES: MemoryPhase[] = [
  {
    id: 1,
    title: 'Fase 1: Frutas Frescas vs Doces',
    category: 'Alimentação Saudável',
    emoji: '🍎',
    pairs: [
      { pairId: 'maca', emoji: '🍎', word: 'MAÇÃ CROCANTE', note: 'Maçã limpa os dentes e dá energia!' },
      { pairId: 'banana', emoji: '🍌', word: 'BANANA DOCINHA', note: 'Banana tem potássio para os músculos!' },
      { pairId: 'uva', emoji: '🍇', word: 'UVA ROXINHA', note: 'Uva é rica em água e vitaminas!' },
      { pairId: 'morango', emoji: '🍓', word: 'MORANGO FRESCO', note: 'Morango protege o corpinho de gripes!' },
      { pairId: 'laranja', emoji: '🍊', word: 'LARANJA NATURAL', note: 'Laranja tem muita vitamina C!' },
      { pairId: 'melancia', emoji: '🍉', word: 'MELANCIA GELADINHA', note: 'Melancia hidrata todo o corpinho!' },
    ],
  },
  {
    id: 2,
    title: 'Fase 2: Higiene e Cuidados Diários',
    category: 'Higiene Infantil',
    emoji: '🧼',
    pairs: [
      { pairId: 'agua', emoji: '💧', word: 'ÁGUA CORRENTE', note: 'Água limpa manda embora a sujeira!' },
      { pairId: 'sabao', emoji: '🧼', word: 'SABONETE', note: 'Espuminha perfumada contra bactérias!' },
      { pairId: 'toalha', emoji: '🧖', word: 'TOALHA MACIA', note: 'Secar bem o corpinho evita micoses!' },
      { pairId: 'shampoo', emoji: '🧴', word: 'SHAMPOO INFANTIL', note: 'Cabelinho cheiroso e sem bichinhos!' },
      { pairId: 'espuma', emoji: '🫧', word: 'ESPUMA DE BANHO', note: 'Hora do banho divertido e refrescante!' },
      { pairId: 'unhas', emoji: '✂️', word: 'UNHAS CORTADAS', note: 'Unhas limpas não guardam micróbios!' },
    ],
  },
  {
    id: 3,
    title: 'Fase 3: Super Dentes Sem Cárie',
    category: 'Saúde Bucal',
    emoji: '🦷',
    pairs: [
      { pairId: 'dente', emoji: '🦷', word: 'DENTINHO LIMPO', note: 'Dente brilhando como uma estrelinha!' },
      { pairId: 'escova', emoji: '🪥', word: 'ESCOVA MACIA', note: 'Escovar em movimentos circulares!' },
      { pairId: 'pasta', emoji: '🪥', word: 'PASTA COM FLÚOR', note: 'Uma gotinha do tamanho de uma ervilha!' },
      { pairId: 'fiodental', emoji: '🧵', word: 'FIO DENTAL', note: 'Passar entre todos os dentinhos!' },
      { pairId: 'enxague', emoji: '🥛', word: 'COPINHO D ÁGUA', note: 'Enxaguar e cuspir a espuminha!' },
      { pairId: 'sorriso', emoji: '😁', word: 'SORRISO CAMPEÃO', note: 'Sorriso branquinho e hálito puro!' },
    ],
  },
  {
    id: 4,
    title: 'Fase 4: Legumes Fortes e Coloridos',
    category: 'Nutrição dos Campeões',
    emoji: '🥦',
    pairs: [
      { pairId: 'cenoura', emoji: '🥕', word: 'CENOURA CROCANTE', note: 'Cenoura faz bem para a visão!' },
      { pairId: 'brocolis', emoji: '🥦', word: 'BRÓCOLIS ARVOREZINHA', note: 'Brócolis dá super força nos ossos!' },
      { pairId: 'tomate', emoji: '🍅', word: 'TOMATE VERMELHO', note: 'Tomate protege o coraçãozinho!' },
      { pairId: 'milho', emoji: '🌽', word: 'MILHO DOCE', note: 'Milho dá energia para correr muito!' },
      { pairId: 'alface', emoji: '🥬', word: 'ALFACE VERDINHA', note: 'Folhinhas crocantes cheias de fibras!' },
      { pairId: 'abobora', emoji: '🎃', word: 'ABÓBORA MACIA', note: 'Abóbora saborosa e nutritiva!' },
    ],
  },
  {
    id: 5,
    title: 'Fase 5: Conhecendo Nosso Corpinho',
    category: 'Corpo Humano',
    emoji: '❤️',
    pairs: [
      { pairId: 'coracao', emoji: '❤️', word: 'CORAÇÃO FORTE', note: 'Tum-tum! Bate feliz quando brincamos!' },
      { pairId: 'pulmao', emoji: '🫁', word: 'PULMÃO QUE RESPIRA', note: 'Respira ar puro e solta bem devagar!' },
      { pairId: 'olhos', emoji: '👁️', word: 'OLHINHOS ATENTOS', note: 'Enxergam as cores lindas do mundo!' },
      { pairId: 'orelha', emoji: '👂', word: 'OUVIDOS BONS', note: 'Escutam a musiquinha e a mamãe!' },
      { pairId: 'maos', emoji: '🖐️', word: 'MÃOS AMIGAS', note: 'Constroem, desenham e dão abraços!' },
      { pairId: 'pernas', emoji: '🦵', word: 'PERNAS VELOZES', note: 'Prontas para pular amarelinha e correr!' },
    ],
  },
  {
    id: 6,
    title: 'Fase 6: Bebidas do Bem vs Refrigerantes',
    category: 'Hidratação Pura',
    emoji: '💧',
    pairs: [
      { pairId: 'aguamineral', emoji: '💧', word: 'ÁGUA PURA', note: 'O melhor combustível do nosso corpo!' },
      { pairId: 'coco', emoji: '🥥', word: 'ÁGUA DE COCO', note: 'Isotônico natural doce e fresquinho!' },
      { pairId: 'sucolaranja', emoji: '🍊', word: 'SUCO NATURAL', note: 'Feito da fruta espremida na hora!' },
      { pairId: 'cha', emoji: '🍵', word: 'CHÁ DE CAMOMILA', note: 'Cházinho morno que acalma o sono!' },
      { pairId: 'leite', emoji: '🥛', word: 'LEITE NUTRITIVO', note: 'Cálcio forte para dentes e ossos!' },
      { pairId: 'melancia_suco', emoji: '🍉', word: 'SUCO DE MELANCIA', note: 'Refrescante sem adição de açúcar!' },
    ],
  },
  {
    id: 7,
    title: 'Fase 7: Visita Amiga ao Consultório',
    category: 'Consultório do Bem',
    emoji: '🩺',
    pairs: [
      { pairId: 'esteto', emoji: '🩺', word: 'ESTETOSCÓPIO', note: 'Ouve o coraçãozinho fazer tum-tum!' },
      { pairId: 'curativo', emoji: '🩹', word: 'CURATIVO COLORIDO', note: 'Protege o dodói até sarar!' },
      { pairId: 'termo', emoji: '🌡️', word: 'TERMÔMETRO', note: 'Mede a temperatura do corpinho!' },
      { pairId: 'vacina', emoji: '💉', word: 'GOTINHA PROTETORA', note: 'Escudo invisível contra doenças!' },
      { pairId: 'medico', emoji: '👩‍⚕️', word: 'MÉDICA AMIGA', note: 'Cuida da gente com carinho!' },
      { pairId: 'balao', emoji: '🎈', word: 'BALÃO DE CORAGEM', note: 'Recompensa por ser muito corajoso!' },
    ],
  },
  {
    id: 8,
    title: 'Fase 8: Hora do Sono Reparador',
    category: 'Sono e Descanso',
    emoji: '🌙',
    pairs: [
      { pairId: 'lua', emoji: '🌙', word: 'LUA TRANQUILA', note: 'Sinal que a noite chegou!' },
      { pairId: 'cama', emoji: '🛌', word: 'CAMA ACONCHEGANTE', note: 'Lugar de recarregar as energias!' },
      { pairId: 'travesseiro', emoji: '☁️', word: 'TRAVESSEIRO FOFO', note: 'Descansa a cabecinha pensante!' },
      { pairId: 'estrela', emoji: '⭐', word: 'ESTRELA DA NOITE', note: 'Brilha no céu enquanto sonhamos!' },
      { pairId: 'historia', emoji: '📖', word: 'HISTÓRIA ANTES DORMIR', note: 'História calma relaxa a mente!' },
      { pairId: 'sonho', emoji: '😴', word: 'SONINHO GOSTOSO', note: 'Oito a dez horas de sono por noite!' },
    ],
  },
  {
    id: 9,
    title: 'Fase 9: Brincadeiras e Movimento Ativo',
    category: 'Atividade Física',
    emoji: '🏃',
    pairs: [
      { pairId: 'bola', emoji: '⚽', word: 'BOLA NO CAMPO', note: 'Trabalho em equipe e diversão!' },
      { pairId: 'corda', emoji: '🪢', word: 'PULAR CORDA', note: 'Coordenação e ritmo para o coração!' },
      { pairId: 'bicicleta', emoji: '🚲', word: 'BICICLETA COM CAPACETE', note: 'Passeio ao ar livre com segurança!' },
      { pairId: 'danca', emoji: '💃', word: 'DANÇA ALEGRE', note: 'Movimentar o corpo no compasso da música!' },
      { pairId: 'parque', emoji: '🛝', word: 'ESCORREGADOR', note: 'Brincar no parquinho da praça!' },
      { pairId: 'natacao', emoji: '🏊', word: 'NATAÇÃO TCHIBUM', note: 'Nadar fortalece a respiração!' },
    ],
  },
  {
    id: 10,
    title: 'Fase 10: O Almoço Equilibrado',
    category: 'Prato Colorido',
    emoji: '🍽️',
    pairs: [
      { pairId: 'arroz', emoji: '🍚', word: 'ARROZ BRANQUINHO', note: 'Carboidrato bom que dá energia!' },
      { pairId: 'feijao', emoji: '🫘', word: 'FEIJÃO COM FERRO', note: 'Dupla perfeita contra anemia!' },
      { pairId: 'ovo', emoji: '🥚', word: 'OVO COZIDO', note: 'Proteína pura para os músculos!' },
      { pairId: 'peixe', emoji: '🐟', word: 'PEIXINHO GRELHADO', note: 'Ômega 3 bom para a memória!' },
      { pairId: 'salada', emoji: '🥗', word: 'SALADINHA FRESCA', note: 'Muitas folhinhas e azeite bom!' },
      { pairId: 'batata', emoji: '🥔', word: 'BATATA COZIDA', note: 'Nutritiva e cheia de sabor!' },
    ],
  },
  {
    id: 11,
    title: 'Fase 11: Sol e Ar Livre',
    category: 'Natureza e Vitamina D',
    emoji: '☀️',
    pairs: [
      { pairId: 'sol', emoji: '☀️', word: 'SOL DA MANHÃ', note: 'Vitamina D que fixa cálcio nos ossos!' },
      { pairId: 'protetor', emoji: '🧴', word: 'PROTETOR SOLAR', note: 'Passar na pele antes de ir pro sol!' },
      { pairId: 'bone', emoji: '🧢', word: 'BONÉ PROTETOR', note: 'Protege os olhinhos da claridade!' },
      { pairId: 'arvore', emoji: '🌳', word: 'SOMBRA DA ÁRVORE', note: 'Descanso fresquinho no parque!' },
      { pairId: 'ar_puro', emoji: '🍃', word: 'AR PURO DA NATUREZA', note: 'Encher o peito de ar saudável!' },
      { pairId: 'flores', emoji: '🌷', word: 'JARDIM COLORIDO', note: 'Apreciar as flores e os passarinhos!' },
    ],
  },
  {
    id: 12,
    title: 'Fase 12: Emoções e Carinho',
    category: 'Saúde Emocional',
    emoji: '💖',
    pairs: [
      { pairId: 'abraco', emoji: '🫂', word: 'ABRAÇO APERTADO', note: 'Acalma o coração e traz paz!' },
      { pairId: 'sorriso_alegre', emoji: '😄', word: 'GARGALHADA GOSTOSA', note: 'Rir libera substâncias de alegria!' },
      { pairId: 'conversa', emoji: '🗣️', word: 'FALAR O QUE SENTE', note: 'Conversar com quem a gente ama ajuda muito!' },
      { pairId: 'amizade', emoji: '🤝', word: 'COMPARTILHAR BRINQUEDO', note: 'Brincar junto é muito mais legal!' },
      { pairId: 'respirar', emoji: '🧘', word: 'RESPIRAR COM CALMA', note: 'Cheirar a flor e soprar a vela!' },
      { pairId: 'amor', emoji: '💖', word: 'AMOR DA FAMÍLIA', note: 'Nosso porto seguro todos os dias!' },
    ],
  },
  {
    id: 13,
    title: 'Fase 13: Frutas Cítricas Campeãs',
    category: 'Vitaminas',
    emoji: '🍋',
    pairs: [
      { pairId: 'limao', emoji: '🍋', word: 'LIMÃO AZEDINHO', note: 'Cheio de vitamina C protetora!' },
      { pairId: 'kiwi', emoji: '🥝', word: 'KIWI VERDINHO', note: 'Muito gostoso e nutritivo!' },
      { pairId: 'abacaxi', emoji: '🍍', word: 'ABACAXI DOCE', note: 'Ajuda na digestão do almoço!' },
      { pairId: 'maracuja', emoji: '🟡', word: 'MARACUJÁ TRANQUILO', note: 'Fruta que ajuda a relaxar!' },
      { pairId: 'acerola', emoji: '🍒', word: 'ACEROLA PODEROSA', note: 'Campeã mundial em vitamina C!' },
      { pairId: 'tangerina', emoji: '🍊', word: 'TANGERINA GOMINHOS', note: 'Gominho fácil de descascar e comer!' },
    ],
  },
  {
    id: 14,
    title: 'Fase 14: Cuidados Antes de Comer',
    category: 'Rotina de Alimentação',
    emoji: '🧼',
    pairs: [
      { pairId: 'lavar_maos', emoji: '🧼', word: 'LAVAR AS MÃOS', note: 'Regra número um de todo banquete!' },
      { pairId: 'lavar_fruta', emoji: '🍎', word: 'LAVAR AS FRUTINHAS', note: 'Água corrente tira qualquer poeirinha!' },
      { pairId: 'mastigar', emoji: '👄', word: 'MASTIGAR DEVAGAR', note: 'Mastigar bem ajuda a digerir!' },
      { pairId: 'guardanapo', emoji: '🧻', word: 'GUARDANAPO LIMPO', note: 'Limpar a boquinha com capricho!' },
      { pairId: 'sem_telas', emoji: '📵', word: 'SEM CELULAR NA MESA', note: 'Prestar atenção na comidinha gostosa!' },
      { pairId: 'agradecer', emoji: '🙏', word: 'BOM APETITE', note: 'Agradecer pelo prato saboroso!' },
    ],
  },
  {
    id: 15,
    title: 'Fase 15: Postura e Coluna Reta',
    category: 'Ergonomia Infantil',
    emoji: '🧍',
    pairs: [
      { pairId: 'costas', emoji: '🧍', word: 'COSTAS RETINHAS', note: 'Coluna firme como o tronco de uma árvore!' },
      { pairId: 'mochila', emoji: '🎒', word: 'MOCHILA NOS DOIS OMBROS', note: 'Não carregar peso só de um lado!' },
      { pairId: 'cadeira', emoji: '🪑', word: 'PÉS NO CHÃO', note: 'Sentar bem apoiado para desenhar!' },
      { pairId: 'alongar', emoji: '🙆', word: 'ALONGAMENTO DO GATO', note: 'Espreguiçar bem gostoso de manhã!' },
      { pairId: 'caminhar', emoji: '🚶', word: 'PASSO FIRME', note: 'Caminhar olhando pra frente com alegria!' },
      { pairId: 'pe_descalco', emoji: '🦶', word: 'PÉ NA GRAMA', note: 'Pisar descalço fortalece a sola dos pés!' },
    ],
  },
  {
    id: 16,
    title: 'Fase 16: Frutas Vermelhas Protetoras',
    category: 'Super Frutas',
    emoji: '🍒',
    pairs: [
      { pairId: 'cereja', emoji: '🍒', word: 'CEREJA BRILHANTE', note: 'Adoça o lanche sem corantes!' },
      { pairId: 'framboesa', emoji: '🍇', word: 'FRAMBOESA DOCE', note: 'Antioxidante natural que protege as células!' },
      { pairId: 'mirtilo', emoji: '🫐', word: 'MIRTILO MÁGICO', note: 'Frutinha azul que ajuda o cérebro!' },
      { pairId: 'amora', emoji: '🟣', word: 'AMORA DA HORTA', note: 'Colhida fresquinha do pé!' },
      { pairId: 'romã', emoji: '🔴', word: 'ROMÃ ESPECIAL', note: 'Sementinhas vermelhas cheias de saúde!' },
      { pairId: 'goiaba', emoji: '🟢', word: 'GOIABA VERMELHA', note: 'Mais vitamina que a laranja!' },
    ],
  },
  {
    id: 17,
    title: 'Fase 17: Horta Escolar e Ervas Aromáticas',
    category: 'Temperos da Terra',
    emoji: '🌱',
    pairs: [
      { pairId: 'hortela', emoji: '🌿', word: 'HORTELÃ FRESCA', note: 'Cheirinho bom e hálito refrescante!' },
      { pairId: 'manjericao', emoji: '🍃', word: 'MANJERICÃO CHEIROSO', note: 'Combina com tomate e macarrão!' },
      { pairId: 'alecrim', emoji: '🌱', word: 'ALECRIM DOURADO', note: 'Tempero natural do bem!' },
      { pairId: 'salsinha', emoji: '☘️', word: 'SALSINHA VERDE', note: 'Folhinhas nutritivas picadinhas!' },
      { pairId: 'cebolinha', emoji: '🎋', word: 'CEBOLINHA DA HORTA', note: 'Dá sabor sem precisar de sal em excesso!' },
      { pairId: 'rega', emoji: '🪴', word: 'REGADOR DE ÁGUA', note: 'Cuidar das plantinhas com carinho!' },
    ],
  },
  {
    id: 18,
    title: 'Fase 18: Cuidados com a Pele no Verão',
    category: 'Dermatologia Kids',
    emoji: '🧴',
    pairs: [
      { pairId: 'creme', emoji: '🧴', word: 'HIDRATANTE SUAVE', note: 'Deixa a pele macia pós-banho!' },
      { pairId: 'oculos', emoji: '🕶️', word: 'ÓCULOS DE SOL', note: 'Protege a vista dos raios solares!' },
      { pairId: 'guarda_sol', emoji: '⛱️', word: 'GUARDA-SOL NA PRAIA', note: 'Ficar na sombra no meio-dia!' },
      { pairId: 'repelente', emoji: '🦟', word: 'REPELENTE AMIGO', note: 'Mosquitinho vai embora!' },
      { pairId: 'roupa_uv', emoji: '👕', word: 'CAMISETA COM UV', note: 'Proteção extra na água!' },
      { pairId: 'chinelo', emoji: '🩴', word: 'CHINELO NA AREIA', note: 'Não queimar a sola dos pés!' },
    ],
  },
  {
    id: 19,
    title: 'Fase 19: Café da Manhã dos Campeões',
    category: 'Energia Matinal',
    emoji: '🥞',
    pairs: [
      { pairId: 'aveia', emoji: '🥣', word: 'AVEIA COM BANANA', note: 'Dá saciedade e energia a manhã toda!' },
      { pairId: 'pao_integral', emoji: '🍞', word: 'PÃO INTEGRAL', note: 'Com sementinhas boas!' },
      { pairId: 'queijo_branco', emoji: '🧀', word: 'QUEIJINHO BRANCO', note: 'Leve, macio e com cálcio!' },
      { pairId: 'iogurte', emoji: '🥛', word: 'IOGURTE NATURAL', note: 'Bactérias boas pro intestino!' },
      { pairId: 'maca_fatiada', emoji: '🍏', word: 'MAÇÃ VERDE FATIADA', note: 'Crocância saudável!' },
      { pairId: 'mel', emoji: '🍯', word: 'GOTINHA DE MEL', note: 'Doçura pura das abelhinhas!' },
    ],
  },
  {
    id: 20,
    title: 'Fase 20: Amigos da Vacinação',
    category: 'Imunização e Saúde',
    emoji: '🛡️',
    pairs: [
      { pairId: 'escudo', emoji: '🛡️', word: 'ESCUDO DA VACINA', note: 'Defesa blindada contra vírus!' },
      { pairId: 'carteirinha', emoji: '📋', word: 'CARTEIRA DE VACINAÇÃO', note: 'Tudo anotadinho em dia!' },
      { pairId: 'coragem', emoji: '🦁', word: 'CORAGEM DE LEÃO', note: 'É só uma picadinha rápida de nada!' },
      { pairId: 'sorriso_medico', emoji: '🧑‍⚕️', word: 'ENFERMEIRA CARINHOSA', note: 'Aplica com jeitinho e sopra!' },
      { pairId: 'selinho', emoji: '🎖️', word: 'MEDALHA DE VALENTIA', note: 'Orgulho de proteger todo mundo!' },
      { pairId: 'saude_coletiva', emoji: '🌍', word: 'CUIDAR DE TODOS', note: 'Criança vacinada protege os amigos!' },
    ],
  },
  {
    id: 21,
    title: 'Fase 21: Saúde Ocular e Telas',
    category: 'Olhinhos Protegidos',
    emoji: '👓',
    pairs: [
      { pairId: 'descanso_olhos', emoji: '👀', word: 'PISCAR COM FREQUÊNCIA', note: 'Mantém a córnea lubrificada!' },
      { pairId: 'distancia', emoji: '📏', word: 'DISTÂNCIA DA TELA', note: 'Nada de grudar o rostinho no tablet!' },
      { pairId: 'luz_ambiente', emoji: '💡', word: 'QUARTO ILUMINADO', note: 'Não ler no escuro total!' },
      { pairId: 'pausa_20min', emoji: '⏱️', word: 'PAUSA A CADA 20 MINUTOS', note: 'Olhar pela janela bem longe!' },
      { pairId: 'livro_papel', emoji: '📚', word: 'LIVRO DE PAPEL', note: 'Desenhos e histórias impressas!' },
      { pairId: 'lapis_cor', emoji: '✏️', word: 'DESENHAR NO PAPEL', note: 'Treinar a mãozinha e a imaginação!' },
    ],
  },
  {
    id: 22,
    title: 'Fase 22: O Poder do Abraço e Gratidão',
    category: 'Coração Contente',
    emoji: '🫂',
    pairs: [
      { pairId: 'obrigado', emoji: '🗣️', word: 'PALAVRA OBRIGADO', note: 'Educação que alegra o dia!' },
      { pairId: 'por_favor', emoji: '🤲', word: 'POR FAVOR', note: 'Gentileza gera gentileza!' },
      { pairId: 'ajudar', emoji: '🤝', word: 'AJUDAR O COLEGA', note: 'Estender a mão para quem caiu!' },
      { pairId: 'guardar', emoji: '🧸', word: 'GUARDAR OS BRINQUEDOS', note: 'Responsabilidade e quarto arrumado!' },
      { pairId: 'elogio', emoji: '🌟', word: 'ELOGIAR O AMIGO', note: 'Dizer palavras doces faz bem!' },
      { pairId: 'paz_coracao', emoji: '🕊️', word: 'PAZ NO CORAÇÃO', note: 'Dormir leve e feliz!' },
    ],
  },
  {
    id: 23,
    title: 'Fase 23: Respiração e Calma',
    category: 'Mente Serena',
    emoji: '🧘',
    pairs: [
      { pairId: 'cheirar_flor', emoji: '🌸', word: 'CHEIRAR A FLORZINHA', note: 'Puxar o ar fundo pelo nariz!' },
      { pairId: 'soprar_vela', emoji: '🕯️', word: 'SOPRAR A VELINHA', note: 'Soltar o ar devagar pela boca!' },
      { pairId: 'balao_barriga', emoji: '🎈', word: 'BARRIGA DE BALÃO', note: 'Sentir a barriguinha encher e esvaziar!' },
      { pairId: 'som_passarinho', emoji: '🐦', word: 'OUVIR O PASSARINHO', note: 'Prestar atenção nos sons suaves!' },
      { pairId: 'gotas_chuva', emoji: '🌧️', word: 'SOM DA CHUVINHA', note: 'Barulhinho de chuva relaxante!' },
      { pairId: 'abraco_urso', emoji: '🧸', word: 'ABRAÇO DE URSO', note: 'Sentir o calor e a segurança!' },
    ],
  },
  {
    id: 24,
    title: 'Fase 24: Higiene Auditiva e Sons',
    category: 'Ouvidos Saudáveis',
    emoji: '🎧',
    pairs: [
      { pairId: 'som_baixo', emoji: '🔉', word: 'VOLUME BAIXINHO', note: 'Som alto machuca o tímpano!' },
      { pairId: 'secar_orelha', emoji: '🧖', word: 'SECAR COM A TOALHA', note: 'Nada de enfiar cotonete no canal do ouvido!' },
      { pairId: 'musica_suave', emoji: '🎶', word: 'MÚSICA SUAVE', note: 'Canções de ninar e melodias calmas!' },
      { pairId: 'silencio', emoji: '🤫', word: 'MOMENTO DE SILÊNCIO', note: 'Descansar os ouvidinhos do barulho!' },
      { pairId: 'vento', emoji: '🍃', word: 'SUSSURO DO VENTO', note: 'Sons bonitos da natureza!' },
      { pairId: 'risada_mae', emoji: '👩', word: 'VOZ DOCE DA MAMÃE', note: 'O som mais bonito do mundo!' },
    ],
  },
  {
    id: 25,
    title: 'Fase 25: O Grande Diploma da Saúde',
    category: 'Formatura Mini Doutor',
    emoji: '🎓',
    pairs: [
      { pairId: 'diploma', emoji: '📜', word: 'DIPLOMA OFICIAL', note: 'Campeão da Mini Faculdade de Saúde!' },
      { pairId: 'trofeu', emoji: '🏆', word: 'TROFÉU DOURADO', note: 'Você completou todas as lições!' },
      { pairId: 'medalha', emoji: '🥇', word: 'MEDALHA DE OURO', note: 'Higiene, alimentação e carinho nota 10!' },
      { pairId: 'coroa', emoji: '👑', word: 'COROA DO SABER', note: 'Conhecimento que vai durar a vida toda!' },
      { pairId: 'confete', emoji: '🎉', word: 'FESTA DA SAÚDE', note: 'Parabéns com muita alegria!' },
      { pairId: 'estrela_guia', emoji: '⭐', word: 'SUPER ESTRELA', note: 'Você é um orgulho para a família!' },
    ],
  },
];

export const HealthMemoryGame: React.FC = () => {
  const [currentPhaseIdx, setCurrentPhaseIdx] = useState(0);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showPhaseModal, setShowPhaseModal] = useState(false);

  const currentPhase = MEMORY_PHASES[currentPhaseIdx];

  useEffect(() => {
    initDeck(currentPhaseIdx);
  }, [currentPhaseIdx]);

  // Builds exactly 12 cards (6 pairs)
  const initDeck = (idx: number) => {
    const phase = MEMORY_PHASES[idx] || MEMORY_PHASES[0];
    const deck: MemoryCard[] = [];
    let idCounter = 1;

    phase.pairs.forEach(p => {
      // Image card
      deck.push({
        id: idCounter++,
        pairId: p.pairId,
        type: 'image',
        content: p.emoji,
        label: p.word,
        matched: false,
      });
      // Word / Pair card
      deck.push({
        id: idCounter++,
        pairId: p.pairId,
        type: 'word',
        content: p.word,
        label: p.word,
        matched: false,
      });
    });

    // Shuffle precisely
    setCards(deck.sort(() => Math.random() - 0.5));
    setFlippedIds([]);
    setIsCompleted(false);
    setMoves(0);
    setStreak(0);

    const narrator = tts.getVoiceName();
    tts.speak(
      `${phase.title}! Toque nas 12 cartinhas e encontre os 6 pares saudáveis com a ${narrator}!`,
      { forceServer: true }
    );
  };

  const handleCardClick = (card: MemoryCard) => {
    if (card.matched || flippedIds.includes(card.id) || flippedIds.length >= 2) return;

    audio.playBubblePop();
    // Speak card with active AI voice
    tts.speak(card.label);

    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves(m => m + 1);
      const [id1, id2] = nextFlipped;
      const c1 = cards.find(c => c.id === id1);
      const c2 = cards.find(c => c.id === id2);

      if (c1 && c2 && c1.pairId === c2.pairId) {
        // MATCHED!
        setTimeout(() => {
          audio.playChime();
          const narrator = tts.getVoiceName();

          // Confetti on match!
          confetti({
            particleCount: 35,
            spread: 55,
            origin: { y: 0.65 }
          });

          // Score points
          setScore(prev => prev + 100 + (streak * 20));
          setStreak(prev => prev + 1);

          const pairObj = currentPhase.pairs.find(p => p.pairId === c1.pairId);
          const feedback = pairObj?.note || `Par perfeito! ${c1.label}!`;
          tts.speak(`Par perfeito! ${feedback}`);

          setCards(prev =>
            prev.map(c => (c.pairId === c1.pairId ? { ...c, matched: true } : c))
          );
          setFlippedIds([]);

          // Check if all 12 cards matched (6 pairs)
          const remainingUnmatched = cards.filter(c => !c.matched && c.pairId !== c1.pairId);
          if (remainingUnmatched.length === 0) {
            setTimeout(() => {
              setIsCompleted(true);
              setScore(prev => prev + 300); // Phase victory bonus
              storage.recordActivityCompleted('memory');

              // Massive celebratory confetti!
              confetti({
                particleCount: 120,
                spread: 100,
                origin: { y: 0.5 }
              });

              tts.speak(
                `Sensacional! Você encontrou todos os 6 pares e completou a ${currentPhase.title} com louvor!`
              );
            }, 400);
          }
        }, 450);
      } else {
        // Not matched
        setStreak(0);
        setTimeout(() => {
          setFlippedIds([]);
        }, 1100);
      }
    }
  };

  const handleNextPhase = () => {
    audio.playBubblePop();
    const next = (currentPhaseIdx + 1) % MEMORY_PHASES.length;
    setCurrentPhaseIdx(next);
  };

  const handlePrevPhase = () => {
    audio.playBubblePop();
    const prev = currentPhaseIdx > 0 ? currentPhaseIdx - 1 : MEMORY_PHASES.length - 1;
    setCurrentPhaseIdx(prev);
  };

  const matchedPairsCount = cards.filter(c => c.matched).length / 2;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-lg border-3 border-purple-300 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-black text-purple-950 flex items-center gap-2">
              <span>Jogo da Memória Saudável</span>
              <span className="text-2xl">🧠</span>
            </h2>
            <NarratedHelpButton
              title="Jogo da Memória com 12 Cartas"
              explanation="Toque nas 12 cartas para virar. Encontre os 6 pares com ilustrações saudáveis e palavras para ganhar pontos e ativar confetes!"
            />
          </div>
          <p className="text-xs sm:text-sm font-semibold text-purple-700 mt-1">
            Encontre os 6 pares de saúde (12 cartas)! Narrado por {tts.getVoiceName()}!
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Points Badge */}
          <div className="px-3.5 py-1.5 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-md">
            <Trophy size={16} />
            <span>{score} pts</span>
          </div>

          <button
            onClick={() => setShowPhaseModal(true)}
            className="p-2.5 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold text-xs flex items-center gap-1.5 border border-purple-200 transition"
          >
            <ListFilter size={16} />
            <span>25 Fases</span>
          </button>

          <button
            onClick={() => initDeck(currentPhaseIdx)}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition flex items-center gap-1.5 text-xs"
          >
            <RotateCcw size={16} />
            <span className="hidden sm:inline">Embaralhar</span>
          </button>
        </div>
      </div>

      {/* Phase Navigator Banner */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-purple-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white font-black text-base flex items-center justify-center shadow-md">
            {currentPhase.id}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{currentPhase.emoji}</span>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight">
                {currentPhase.title}
              </h3>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[11px] font-bold text-purple-700">
                {matchedPairsCount} de 6 pares encontrados
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-[11px] font-semibold text-slate-500">
                12 Cartas no Tabuleiro
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevPhase}
            className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-purple-50 text-slate-700 font-bold text-xs border border-slate-200 transition"
          >
            ◀ Anterior
          </button>

          <div className="bg-purple-100 px-3.5 py-1.5 rounded-xl text-center">
            <span className="text-xs font-black text-purple-900">{moves} Tentativas</span>
          </div>

          <button
            onClick={handleNextPhase}
            className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-purple-50 text-slate-700 font-bold text-xs border border-slate-200 transition"
          >
            Próxima ▶
          </button>
        </div>
      </div>

      {/* Cards Grid Arena - Exactly 12 Cards in a 3x4 or 4x3 responsive layout */}
      <div className="bg-gradient-to-br from-purple-100/70 via-indigo-50 to-sky-100/60 rounded-3xl p-4 sm:p-6 shadow-xl border-4 border-purple-200 min-h-[420px] flex items-center justify-center">
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4 w-full max-w-2xl mx-auto">
          {cards.map(card => {
            const isFlipped = flippedIds.includes(card.id) || card.matched;
            return (
              <button
                key={card.id}
                onClick={() => handleCardClick(card)}
                disabled={card.matched}
                className={`h-28 sm:h-32 rounded-3xl flex flex-col items-center justify-center p-2 text-center transition-all duration-300 transform active:scale-95 shadow-md relative ${
                  card.matched
                    ? 'bg-emerald-100 border-4 border-emerald-400 text-emerald-900 opacity-95 scale-95 shadow-inner'
                    : isFlipped
                    ? 'bg-white border-4 border-purple-400 shadow-xl scale-102 ring-4 ring-purple-200/60'
                    : 'bg-gradient-to-br from-purple-600 via-indigo-600 to-sky-600 border-4 border-white text-white cursor-pointer hover:scale-102 hover:shadow-xl hover:rotate-1'
                }`}
              >
                {isFlipped ? (
                  card.type === 'image' ? (
                    <div className="flex flex-col items-center justify-center">
                      <span className="text-4xl sm:text-5xl drop-shadow-sm animate-in fade-in zoom-in duration-200">
                        {card.content}
                      </span>
                      <span className="text-[10px] sm:text-xs font-black text-purple-800 mt-1 line-clamp-1">
                        {card.label}
                      </span>
                    </div>
                  ) : (
                    <div className="px-1 flex flex-col items-center justify-center">
                      <span className="text-xs sm:text-sm font-black text-purple-950 leading-tight block uppercase">
                        {card.content}
                      </span>
                      <span className="text-[10px] text-emerald-700 font-extrabold mt-1 px-2 py-0.5 rounded-full bg-emerald-100/80">
                        ✨ Par Saudável
                      </span>
                    </div>
                  )
                ) : (
                  <div className="flex flex-col items-center justify-center">
                    <span className="text-3xl text-purple-200 opacity-90 drop-shadow">🌟</span>
                    <span className="text-[10px] font-black uppercase text-purple-100 tracking-wider mt-1 opacity-80">
                      Saúde
                    </span>
                  </div>
                )}

                {card.matched && (
                  <div className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-black shadow-xs">
                    ✓
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Completion Modal */}
      <CelebrationModal
        isOpen={isCompleted}
        title="Parabéns, Memória de Elefante! 🐘🎉"
        subtitle={`Você encontrou os 6 pares da ${currentPhase.title} em ${moves} tentativas e somou ${score} pontos!`}
        starsEarned={3}
        onPlayAgain={() => initDeck(currentPhaseIdx)}
        onContinue={handleNextPhase}
      />

      {/* Phase Selection Modal */}
      {showPhaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border-4 border-purple-300 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🧠</span>
                <div>
                  <h3 className="text-lg font-black text-purple-950">25 Fases da Memória Saudável</h3>
                  <p className="text-xs text-purple-700 font-medium">12 Cartas (6 Pares) em cada fase</p>
                </div>
              </div>
              <button
                onClick={() => setShowPhaseModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MEMORY_PHASES.map((ph, idx) => (
                <button
                  key={ph.id}
                  onClick={() => {
                    setCurrentPhaseIdx(idx);
                    setShowPhaseModal(false);
                  }}
                  className={`p-3 rounded-2xl text-left border-2 transition flex items-center gap-2.5 ${
                    currentPhaseIdx === idx
                      ? 'border-purple-500 bg-purple-50 text-purple-900 font-black shadow-xs ring-2 ring-purple-200'
                      : 'border-slate-200 bg-white hover:border-purple-200 hover:bg-slate-50 font-bold text-slate-800'
                  }`}
                >
                  <span className="text-2xl shrink-0">{ph.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <span className="block text-xs font-black truncate">{ph.title}</span>
                    <span className="text-[10px] text-purple-600 block">{ph.category}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

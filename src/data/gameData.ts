import { SongItem, LetterGuide } from '../types';

export const NURSERY_SONGS: SongItem[] = [
  {
    id: 'teeth-song',
    title: 'A Dança da Escovinha 🦷',
    theme: 'Higiene Bucal & Sorriso Lindo',
    lyrics: [
      'Chic, chic, chic pra lá! 🎵',
      'Chic, chic, chic pra cá! ✨',
      'A escovinha vai dançar, 🪥',
      'Meu sorriso vai brilhar! 🌟',
      'Limpa em cima e limpa embaixo, 🫧',
      'Dente limpo é um barato! 😁'
    ],
    tempo: 120,
    notes: [
      { note: 'C4', duration: 0.3 }, { note: 'C4', duration: 0.3 }, { note: 'G4', duration: 0.3 }, { note: 'G4', duration: 0.3 },
      { note: 'A4', duration: 0.3 }, { note: 'A4', duration: 0.3 }, { note: 'G4', duration: 0.6 },
      { note: 'F4', duration: 0.3 }, { note: 'F4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'E4', duration: 0.3 },
      { note: 'D4', duration: 0.3 }, { note: 'D4', duration: 0.3 }, { note: 'C4', duration: 0.6 }
    ]
  },
  {
    id: 'food-song',
    title: 'O Pratinho Colorido 🍎',
    theme: 'Nutrição & Energia Forte',
    lyrics: [
      'Tem vermelho da maçã! 🍎',
      'Tem o verde do espinafre! 🥦',
      'A banana amarela de manhã! 🍌',
      'Cenourinha que faz crac! 🥕',
      'Comida boa e de montão, 🍲',
      'Dá força pro meu coração! ❤️'
    ],
    tempo: 110,
    notes: [
      { note: 'E4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'F4', duration: 0.3 }, { note: 'G4', duration: 0.3 },
      { note: 'G4', duration: 0.3 }, { note: 'F4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'D4', duration: 0.3 },
      { note: 'C4', duration: 0.3 }, { note: 'C4', duration: 0.3 }, { note: 'D4', duration: 0.3 }, { note: 'E4', duration: 0.5 },
      { note: 'D4', duration: 0.4 }, { note: 'C4', duration: 0.6 }
    ]
  },
  {
    id: 'hands-song',
    title: 'Água e Sabão contra os Bichinhos 🧼',
    theme: 'Lavar as Mãozinhas & Prevenção',
    lyrics: [
      'Abre a torneira, tchibum! 💧',
      'Faz espuminha com o sabão! 🫧',
      'Entre os dedinhos vou esfregar, 🤲',
      'Nenhum micróbio vai ficar! 🦠🚫',
      'Mãozinha limpa, cheirosa e sã, ✨',
      'Mais saúde pro amanhã! 🌈'
    ],
    tempo: 125,
    notes: [
      { note: 'G4', duration: 0.25 }, { note: 'E4', duration: 0.25 }, { note: 'E4', duration: 0.5 },
      { note: 'F4', duration: 0.25 }, { note: 'D4', duration: 0.25 }, { note: 'D4', duration: 0.5 },
      { note: 'C4', duration: 0.25 }, { note: 'D4', duration: 0.25 }, { note: 'E4', duration: 0.25 }, { note: 'F4', duration: 0.25 },
      { note: 'G4', duration: 0.25 }, { note: 'G4', duration: 0.25 }, { note: 'G4', duration: 0.5 }
    ]
  },
  {
    id: 'abc-health-song',
    title: 'O ABC da Saúde Divertida 🔤',
    theme: 'Alfabeto & Hábitos do Bem',
    lyrics: [
      'A de Água bem fresquinha! 💧',
      'B de Banho com espuminha! 🛁',
      'C de Correr pelo jardim! 🏃',
      'D de Dente brilhante assim! ✨',
      'S de Saúde e Sorriso! 😁',
      'Cuidar do corpo é preciso! 🌟'
    ],
    tempo: 130,
    notes: [
      { note: 'C4', duration: 0.35 }, { note: 'E4', duration: 0.35 }, { note: 'G4', duration: 0.35 }, { note: 'C5', duration: 0.5 },
      { note: 'B4', duration: 0.25 }, { note: 'A4', duration: 0.25 }, { note: 'G4', duration: 0.5 },
      { note: 'A4', duration: 0.3 }, { note: 'G4', duration: 0.3 }, { note: 'F4', duration: 0.3 }, { note: 'E4', duration: 0.3 },
      { note: 'D4', duration: 0.4 }, { note: 'C4', duration: 0.7 }
    ]
  },
  {
    id: 'water-song',
    title: 'Gotinha de Água Pura 💧',
    theme: 'Hidratação & Frescor',
    lyrics: [
      'Plic, plac, ploc, a água caiu! 💧',
      'No meu copinho ela sorriu! 🥤',
      'Bebo de manhã e de montão, 🌞',
      'Água limpa pro coração! ❤️',
      'Corpo hidratado brinca sem parar, 🛝',
      'Viva a água boa de tomar! ✨'
    ],
    tempo: 120,
    notes: [
      { note: 'E4', duration: 0.3 }, { note: 'G4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'C4', duration: 0.6 },
      { note: 'D4', duration: 0.3 }, { note: 'F4', duration: 0.3 }, { note: 'E4', duration: 0.6 },
      { note: 'G4', duration: 0.3 }, { note: 'A4', duration: 0.3 }, { note: 'G4', duration: 0.3 }, { note: 'C5', duration: 0.6 }
    ]
  },
  {
    id: 'germs-bye',
    title: 'Xô Micróbio Feio! 🦠',
    theme: 'Higiene & Proteção',
    lyrics: [
      'Xô micróbio, xô poeirinha! 🚫',
      'Sai da minha mãozinha! 🧼',
      'Espuma branca vai te pegar, 🫧',
      'Pelo ralo você vai viajar! 🌊',
      'Fui brincar e voltei limpinho, 🧸',
      'Pronto para ganhar carinho! 🥰'
    ],
    tempo: 135,
    notes: [
      { note: 'G4', duration: 0.2 }, { note: 'G4', duration: 0.2 }, { note: 'E4', duration: 0.4 },
      { note: 'A4', duration: 0.2 }, { note: 'A4', duration: 0.2 }, { note: 'G4', duration: 0.5 },
      { note: 'F4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'D4', duration: 0.3 }, { note: 'C4', duration: 0.6 }
    ]
  },
  {
    id: 'sleep-tight',
    title: 'Hora da Soneca & Bons Sonhos 🌙',
    theme: 'Sono Tranquilo & Descanso',
    lyrics: [
      'A lua brilha lá no céu, 🌙',
      'O céu parece de pastel! ☁️',
      'Fecho os olhinhos devagar, 😴',
      'Com anjinhos vou sonhar! ⭐',
      'Dormir cedo faz crescer, 🛌',
      'Amanhã tem muito pra aprender! 🌈'
    ],
    tempo: 90,
    notes: [
      { note: 'C4', duration: 0.5 }, { note: 'E4', duration: 0.5 }, { note: 'G4', duration: 0.8 },
      { note: 'F4', duration: 0.4 }, { note: 'E4', duration: 0.4 }, { note: 'D4', duration: 0.8 },
      { note: 'C4', duration: 0.5 }, { note: 'E4', duration: 0.5 }, { note: 'C4', duration: 1.0 }
    ]
  },
  {
    id: 'carrot-samba',
    title: 'O Samba da Cenourinha 🥕',
    theme: 'Legumes Crocantes & Visão',
    lyrics: [
      'A cenoura é laranjinha, 🥕',
      'Faz crac-crac na boquinha! 😋',
      'Cuida bem da minha visão, 👀',
      'E dá ritmo ao coração! ❤️',
      'Na sopa ou raladinha, 🥣',
      'Cenoura é uma gracinha! 🌟'
    ],
    tempo: 125,
    notes: [
      { note: 'F4', duration: 0.3 }, { note: 'A4', duration: 0.3 }, { note: 'C5', duration: 0.5 },
      { note: 'B4', duration: 0.3 }, { note: 'A4', duration: 0.3 }, { note: 'G4', duration: 0.5 },
      { note: 'E4', duration: 0.3 }, { note: 'G4', duration: 0.3 }, { note: 'F4', duration: 0.6 }
    ]
  },
  {
    id: 'bath-bubbles',
    title: 'Banho Gostoso com Espuma 🛁',
    theme: 'Banho Cheiroso & Limpeza',
    lyrics: [
      'Chuveiro faz tchibum no chão, 🚿',
      'Muita espuma com sabão! 🫧',
      'Lavo a orelha e o dedão, 👂',
      'Bato palmas com a mão! 👏',
      'Saio do banho cheirosinho, 🌸',
      'Pareço um ursinho fofinho! 🧸'
    ],
    tempo: 120,
    notes: [
      { note: 'C4', duration: 0.3 }, { note: 'D4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'F4', duration: 0.3 },
      { note: 'G4', duration: 0.4 }, { note: 'G4', duration: 0.4 }, { note: 'A4', duration: 0.4 }, { note: 'G4', duration: 0.6 },
      { note: 'F4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'D4', duration: 0.3 }, { note: 'C4', duration: 0.6 }
    ]
  },
  {
    id: 'jump-heart',
    title: 'Pula-Pula do Coração Feliz ❤️',
    theme: 'Exercício & Movimento',
    lyrics: [
      'Pula, pula com alegria! 🦘',
      'Tum-tum-tum todo o dia! ❤️',
      'O coração bate forte e contente, 💥',
      'Quando o corpo se movimenta pra frente! 🏃',
      'Braços pro alto, pé no chão, 🙆',
      'Saúde é a melhor diversão! 🏆'
    ],
    tempo: 130,
    notes: [
      { note: 'G4', duration: 0.3 }, { note: 'C5', duration: 0.4 }, { note: 'B4', duration: 0.3 }, { note: 'A4', duration: 0.4 },
      { note: 'G4', duration: 0.3 }, { note: 'F4', duration: 0.3 }, { note: 'E4', duration: 0.5 },
      { note: 'D4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'C4', duration: 0.7 }
    ]
  },
  {
    id: 'white-teeth',
    title: 'O Dente Branquinho que Brilha ✨',
    theme: 'Cuidado & Escovação Noturna',
    lyrics: [
      'Antes de dormir vou escovar, 🪥',
      'Pro bichinho da cárie não entrar! 🦷',
      'Faz massagem na gengiva com amor, 💖',
      'Dente limpo não tem dor! 😁',
      'Brilha, brilha como o luar, 🌙',
      'Prontinho para descansar! 🌟'
    ],
    tempo: 115,
    notes: [
      { note: 'E4', duration: 0.35 }, { note: 'G4', duration: 0.35 }, { note: 'C5', duration: 0.5 },
      { note: 'B4', duration: 0.3 }, { note: 'A4', duration: 0.3 }, { note: 'G4', duration: 0.5 },
      { note: 'F4', duration: 0.3 }, { note: 'D4', duration: 0.3 }, { note: 'C4', duration: 0.7 }
    ]
  },
  {
    id: 'sweet-fruit',
    title: 'A Frutinha é Minha Amiga 🍓',
    theme: 'Frutas Doces da Estação',
    lyrics: [
      'Manga doce, melancia gelada, 🍉',
      'Uva preta e descascada! 🍇',
      'A frutinha não tem doce ruim, 🍬🚫',
      'É saúde feita pra mim! 🍓',
      'No pratinho colorido vou comer, 🍽️',
      'Forte e esperto vou crescer! 🌟'
    ],
    tempo: 120,
    notes: [
      { note: 'C4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'G4', duration: 0.4 },
      { note: 'A4', duration: 0.3 }, { note: 'G4', duration: 0.3 }, { note: 'E4', duration: 0.4 },
      { note: 'F4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'D4', duration: 0.3 }, { note: 'C4', duration: 0.6 }
    ]
  },
  {
    id: 'doctor-friend',
    title: 'O Estetoscópio do Doutor 🩺',
    theme: 'Visita ao Consultório & Coragem',
    lyrics: [
      'Tum-tum-tum ouve o doutor, 🩺',
      'Com carinho e sem pavor! ❤️',
      'Olha a garganta e diz "Ahhh!", 😮',
      'Tudo certo por lá! ✨',
      'O médico é nosso amigo e protetor, 👨‍⚕️',
      'Cuidando de nós com amor! 🌈'
    ],
    tempo: 110,
    notes: [
      { note: 'D4', duration: 0.4 }, { note: 'F4', duration: 0.4 }, { note: 'A4', duration: 0.5 },
      { note: 'G4', duration: 0.3 }, { note: 'F4', duration: 0.3 }, { note: 'E4', duration: 0.5 },
      { note: 'D4', duration: 0.4 }, { note: 'C4', duration: 0.6 }
    ]
  },
  {
    id: 'broccoli-tree',
    title: 'Brócolis, Minha Mini Árvore 🥦',
    theme: 'Vegetais Verdes Poderosos',
    lyrics: [
      'Parece floresta no pratinho, 🥦',
      'Verde escuro e bem quentinho! 🌲',
      'Como a folha e o talinho com sabor, 😋',
      'Cresço forte com vigor! 💪',
      'Viva o brócolis campeão, 🏆',
      'Nota dez na nutrição! ✨'
    ],
    tempo: 118,
    notes: [
      { note: 'E4', duration: 0.3 }, { note: 'F4', duration: 0.3 }, { note: 'G4', duration: 0.4 },
      { note: 'A4', duration: 0.4 }, { note: 'G4', duration: 0.4 },
      { note: 'F4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'D4', duration: 0.4 }, { note: 'C4', duration: 0.6 }
    ]
  },
  {
    id: 'body-parts',
    title: 'Lava a Cabeça, Lava o Pé 🦶',
    theme: 'Conhecendo o Próprio Corpo',
    lyrics: [
      'Cabeça, ombro, joelho e pé! 🦶',
      'Lavo tudo no banho com fé! 🚿',
      'Olho, boca e nariz, 👃',
      'Criança limpa é feliz! 😁',
      'Mexo a perna e dou um giro, 🤸',
      'Pela saúde eu suspiro! 💖'
    ],
    tempo: 130,
    notes: [
      { note: 'G4', duration: 0.25 }, { note: 'G4', duration: 0.25 }, { note: 'E4', duration: 0.3 }, { note: 'F4', duration: 0.3 },
      { note: 'G4', duration: 0.4 }, { note: 'C5', duration: 0.5 },
      { note: 'B4', duration: 0.25 }, { note: 'A4', duration: 0.25 }, { note: 'G4', duration: 0.4 }, { note: 'C4', duration: 0.6 }
    ]
  },
  {
    id: 'fresh-air',
    title: 'Respira Fundo o Ar Puro 🌬️',
    theme: 'Respiração & Calma',
    lyrics: [
      'Puxa o ar pelo nariz como a flor, 🌷',
      'Solta o ar como o sopro do amor! 🌬️',
      'Enche o peitinho devagar, 🫁',
      'Sente a calma chegar! 🕊️',
      'Ar fresquinho da manhã, 🍃',
      'Faz a mente sã! 🧘'
    ],
    tempo: 85,
    notes: [
      { note: 'C4', duration: 0.6 }, { note: 'E4', duration: 0.6 }, { note: 'G4', duration: 0.9 },
      { note: 'A4', duration: 0.5 }, { note: 'G4', duration: 0.5 }, { note: 'E4', duration: 0.8 },
      { note: 'D4', duration: 0.6 }, { note: 'C4', duration: 1.0 }
    ]
  },
  {
    id: 'morning-sun',
    title: 'O Sol da Manhã e Vitamina D ☀️',
    theme: 'Natureza & Ossinhos Fortes',
    lyrics: [
      'O sol amarelinho acordou, ☀️',
      'A passarada já cantou! 🐦',
      'Vitamina D vai me doar, 🌞',
      'Meus ossinhos vão se alegrar! 🦴',
      'Brinco no sol com chapéuzinho, 👒',
      'Sempre protegido e no carinho! 💛'
    ],
    tempo: 122,
    notes: [
      { note: 'E4', duration: 0.3 }, { note: 'G4', duration: 0.3 }, { note: 'C5', duration: 0.5 },
      { note: 'A4', duration: 0.3 }, { note: 'F4', duration: 0.3 }, { note: 'G4', duration: 0.5 },
      { note: 'E4', duration: 0.3 }, { note: 'D4', duration: 0.3 }, { note: 'C4', duration: 0.7 }
    ]
  },
  {
    id: 'floss-fun',
    title: 'Fio Dental Saltitante 🧵',
    theme: 'Cuidado Entre os Dentes',
    lyrics: [
      'Entra no meinho do dente com cuidado, 🧵',
      'Tira a sujeira que ficou de lado! 🦷',
      'Nem a escova consegue ver, 🪥',
      'O fio dental vem proteger! ✨',
      'Sorriso lindo e gengiva sã, 😁',
      'Mais saúde pro amanhã! 🌟'
    ],
    tempo: 115,
    notes: [
      { note: 'C4', duration: 0.3 }, { note: 'D4', duration: 0.3 }, { note: 'E4', duration: 0.4 },
      { note: 'F4', duration: 0.3 }, { note: 'G4', duration: 0.4 },
      { note: 'A4', duration: 0.3 }, { note: 'G4', duration: 0.3 }, { note: 'C5', duration: 0.6 }
    ]
  },
  {
    id: 'chew-well',
    title: 'Mastiga, Mastiga Devagar 🥣',
    theme: 'Digestão & Paciência na Mesa',
    lyrics: [
      'Nhac, nhac, nhac bem devagarinho, 😋',
      'Mastigo tudo com carinho! 🥄',
      'A barriguinha vai agradecer, 🤰',
      'Comida boa pro meu ser! 🍲',
      'Sem pressa e sem confusão, 🧘',
      'Aproveitando cada porção! 🍎'
    ],
    tempo: 105,
    notes: [
      { note: 'F4', duration: 0.35 }, { note: 'A4', duration: 0.35 }, { note: 'F4', duration: 0.35 },
      { note: 'G4', duration: 0.35 }, { note: 'E4', duration: 0.35 }, { note: 'F4', duration: 0.6 },
      { note: 'D4', duration: 0.4 }, { note: 'C4', duration: 0.7 }
    ]
  },
  {
    id: 'vaccine-cape',
    title: 'O Super-Herói da Vacina 💉',
    theme: 'Imunização & Escudo Protetor',
    lyrics: [
      'Picadinha de formiguinha no bracinho, 🐜',
      'Seguro a mão com muito carinho! 🤝',
      'Ganho uma capa de campeão, 🦸',
      'Que me defende do vilão! 🛡️',
      'Vacina em dia é um ato de amor, 💖',
      'Xô gripe e xô dor! 🌈'
    ],
    tempo: 120,
    notes: [
      { note: 'C4', duration: 0.3 }, { note: 'G4', duration: 0.3 }, { note: 'A4', duration: 0.3 }, { note: 'G4', duration: 0.5 },
      { note: 'F4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'D4', duration: 0.4 }, { note: 'C4', duration: 0.6 }
    ]
  },
  {
    id: 'park-run',
    title: 'Correr no Parque com os Amigos 🏃',
    theme: 'Amizade & Atividade ao Ar Livre',
    lyrics: [
      'Balanço sobe até o céu azul, 🛝',
      'Corro de norte a sul! 🏃',
      'Brinco de roda com o amiguinho, 👫',
      'Dou risada no parquinho! 😄',
      'Cansou um pouco? Beba aguinha, 💧',
      'Para hidratar a gargantinha! 🌟'
    ],
    tempo: 128,
    notes: [
      { note: 'G4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'C4', duration: 0.4 },
      { note: 'D4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'F4', duration: 0.4 },
      { note: 'G4', duration: 0.3 }, { note: 'A4', duration: 0.3 }, { note: 'C5', duration: 0.6 }
    ]
  },
  {
    id: 'smile-champ',
    title: 'O Sorriso do Campeão 🏆',
    theme: 'Alegria & Autoestima Saudável',
    lyrics: [
      'Meu sorriso abre portas e janelas, 😁',
      'Traz historinhas lindas e belas! 📖',
      'Dente saudável e branquinho, ✨',
      'Cuidado com todo carinho! 🦷',
      'Sorria pra vida e ela sorri de volta, 🌟',
      'Felicidade bate à nossa porta! 🚪'
    ],
    tempo: 124,
    notes: [
      { note: 'E4', duration: 0.3 }, { note: 'G4', duration: 0.3 }, { note: 'C5', duration: 0.4 },
      { note: 'B4', duration: 0.3 }, { note: 'A4', duration: 0.3 }, { note: 'G4', duration: 0.4 },
      { note: 'F4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'D4', duration: 0.3 }, { note: 'C4', duration: 0.6 }
    ]
  },
  {
    id: 'rainbow-salad',
    title: 'Salada Colorida do Arco-Íris 🥗',
    theme: 'Variedade e Cores na Alimentação',
    lyrics: [
      'Verde do alface, vermelho do tomate, 🍅',
      'Roxo da beterraba no combate! 💜',
      'Amarelo do milho no pratinho, 🌽',
      'Fica gostoso e bonitinho! 🥗',
      'Comendo as cores do arco-íris, 🌈',
      'Meu corpinho só sorri! ✨'
    ],
    tempo: 118,
    notes: [
      { note: 'C4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'G4', duration: 0.4 },
      { note: 'A4', duration: 0.3 }, { note: 'F4', duration: 0.3 }, { note: 'G4', duration: 0.4 },
      { note: 'E4', duration: 0.3 }, { note: 'D4', duration: 0.3 }, { note: 'C4', duration: 0.6 }
    ]
  },
  {
    id: 'clean-nails',
    title: 'Corta a Unhinha e Lava a Mão ✂️',
    theme: 'Higiene das Mãozinhas & Cuidados',
    lyrics: [
      'Corta a pontinha com paciência, ✂️',
      'Higiene é pura inteligência! 💡',
      'Nenhuma terrinha vai ficar, 🧼',
      'Mãozinha limpa para brincar! 🖐️',
      'Toco no brinquedo e como o pãozinho, 🍞',
      'Sempre seguro e limpinho! 🌸'
    ],
    tempo: 116,
    notes: [
      { note: 'D4', duration: 0.3 }, { note: 'F4', duration: 0.3 }, { note: 'A4', duration: 0.4 },
      { note: 'G4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'F4', duration: 0.4 },
      { note: 'D4', duration: 0.3 }, { note: 'C4', duration: 0.6 }
    ]
  },
  {
    id: 'morning-stretch',
    title: 'Bocejo Gostoso e Estica o Braço 🥱',
    theme: 'Alongamento & Energia Matinal',
    lyrics: [
      'Um bocejo bem gostoso: aaaaah! 🥱',
      'O dia lindo vai começar! 🌅',
      'Estica o braço lá no alto, 🙆',
      'Dá um passinho e um salto! 🦘',
      'Pronto pra escola e pra brincar, 🏫',
      'Com saúde vou arrasar! 🌟'
    ],
    tempo: 112,
    notes: [
      { note: 'C4', duration: 0.4 }, { note: 'E4', duration: 0.4 }, { note: 'G4', duration: 0.5 },
      { note: 'A4', duration: 0.3 }, { note: 'G4', duration: 0.3 }, { note: 'C5', duration: 0.6 },
      { note: 'B4', duration: 0.3 }, { note: 'A4', duration: 0.3 }, { note: 'G4', duration: 0.6 }
    ]
  },
  {
    id: 'nurse-mel-anthem',
    title: 'Canção da Enfermeira Mel 👩‍⚕️',
    theme: 'Amor, Cuidados & Mini Escola',
    lyrics: [
      'A Enfermeira Mel veio ensinar, 👩‍⚕️',
      'Como do corpinho vou cuidar! 💖',
      'Água pura, dente limpo e bom pratinho, 🍎',
      'Muito carinho no caminho! 🌈',
      'No Clube da Saúde Kids a gente aprende, 🏫',
      'E um futuro lindo nos atende! 🏆'
    ],
    tempo: 125,
    notes: [
      { note: 'C4', duration: 0.3 }, { note: 'E4', duration: 0.3 }, { note: 'G4', duration: 0.3 }, { note: 'C5', duration: 0.5 },
      { note: 'B4', duration: 0.3 }, { note: 'A4', duration: 0.3 }, { note: 'G4', duration: 0.5 },
      { note: 'A4', duration: 0.3 }, { note: 'G4', duration: 0.3 }, { note: 'F4', duration: 0.3 }, { note: 'E4', duration: 0.3 },
      { note: 'D4', duration: 0.4 }, { note: 'C4', duration: 0.7 }
    ]
  }
];

export const ALPHABET_GUIDES: LetterGuide[] = [
  {
    char: 'A',
    word: 'Água',
    category: 'Hidratação',
    description: 'Água pura e fresquinha para manter o corpinho forte e hidratado!',
    points: [{ x: 50, y: 15 }, { x: 18, y: 85 }, { x: 82, y: 85 }, { x: 30, y: 55 }, { x: 70, y: 55 }],
    strokeOrder: 'Suba até o topo, desça até a base e corte ao meio!'
  },
  {
    char: 'B',
    word: 'Banho',
    category: 'Higiene',
    description: 'Banho gostoso com água e sabão para mandar a sujeira embora!',
    points: [{ x: 25, y: 15 }, { x: 25, y: 85 }, { x: 55, y: 32 }, { x: 60, y: 68 }],
    strokeOrder: 'Linha reta para baixo, depois duas barriguinhas redondinhas!'
  },
  {
    char: 'C',
    word: 'Cenoura',
    category: 'Alimentação',
    description: 'Cenoura crocante e cheia de betacaroteno para enxergar melhor!',
    points: [{ x: 75, y: 25 }, { x: 30, y: 50 }, { x: 75, y: 75 }],
    strokeOrder: 'Uma grande curva aberta como a boquinha comendo um lanche!'
  },
  {
    char: 'D',
    word: 'Dente',
    category: 'Odontologia Infantil',
    description: 'Dentinho limpo e escovado que brilha com um sorriso bem feliz!',
    points: [{ x: 25, y: 15 }, { x: 25, y: 85 }, { x: 70, y: 50 }],
    strokeOrder: 'Linha reta descendo, e uma grande barrigona redonda!'
  },
  {
    char: 'E',
    word: 'Exercício',
    category: 'Movimento & Brincadeira',
    description: 'Pular corda, correr e dançar para o coração bater contente!',
    points: [{ x: 25, y: 15 }, { x: 25, y: 85 }, { x: 75, y: 15 }, { x: 65, y: 50 }, { x: 75, y: 85 }],
    strokeOrder: 'Linha reta descendo, com três bracinhos retos para o lado!'
  },
  {
    char: 'F',
    word: 'Fruta',
    category: 'Nutrição',
    description: 'Frutinhas saborosas cheias de vitaminas coloridas!',
    points: [{ x: 25, y: 15 }, { x: 25, y: 85 }, { x: 75, y: 15 }, { x: 65, y: 50 }],
    strokeOrder: 'Linha descendo, e dois bracinhos apontando para a direita!'
  },
  {
    char: 'G',
    word: 'Goiaba',
    category: 'Fruta Saudável',
    description: 'Goiaba vermelhinha e cheirosa, cheia de vitamina C!',
    points: [{ x: 75, y: 25 }, { x: 30, y: 50 }, { x: 75, y: 75 }, { x: 75, y: 55 }, { x: 55, y: 55 }],
    strokeOrder: 'Faça uma curva redonda e entre com um bracinho no meio!'
  },
  {
    char: 'H',
    word: 'Horta',
    category: 'Natureza & Alimentos',
    description: 'Horta verdinha onde colhemos alimentos saudáveis!',
    points: [{ x: 25, y: 15 }, { x: 25, y: 85 }, { x: 75, y: 15 }, { x: 75, y: 85 }, { x: 50, y: 50 }],
    strokeOrder: 'Duas linhas retas descendo e uma ponte mágica no meio!'
  },
  {
    char: 'I',
    word: 'Imunidade',
    category: 'Defesa do Corpo',
    description: 'Imunidade forte é o escudo do nosso corpinho!',
    points: [{ x: 50, y: 15 }, { x: 50, y: 85 }, { x: 30, y: 15 }, { x: 70, y: 15 }],
    strokeOrder: 'Um risquinho em pé, retinho como uma vela acesa!'
  },
  {
    char: 'J',
    word: 'Jardim',
    category: 'Ar Puro & Natureza',
    description: 'Jardim florido para brincar ao ar livre e respirar frescor!',
    points: [{ x: 70, y: 15 }, { x: 70, y: 75 }, { x: 35, y: 75 }],
    strokeOrder: 'Desça retinho e faça uma curvinha como um anzol!'
  },
  {
    char: 'K',
    word: 'Kiwi',
    category: 'Super Fruta',
    description: 'Kiwi verdinho com pontinhos pretos cheios de fibras!',
    points: [{ x: 25, y: 15 }, { x: 25, y: 85 }, { x: 75, y: 20 }, { x: 30, y: 50 }, { x: 75, y: 85 }],
    strokeOrder: 'Linha reta descendo, um braço subindo e uma perna descendo!'
  },
  {
    char: 'L',
    word: 'Limpeza',
    category: 'Higiene',
    description: 'Mãos limpinhas e casa cheirosa protegem toda a família!',
    points: [{ x: 25, y: 15 }, { x: 25, y: 85 }, { x: 75, y: 85 }],
    strokeOrder: 'Desça retinho e puxe uma perninha para o lado!'
  },
  {
    char: 'M',
    word: 'Maçã',
    category: 'Alimentação Saudável',
    description: 'Maçã docinha que ajuda a limpar os dentes e dá muita saúde!',
    points: [{ x: 18, y: 85 }, { x: 18, y: 15 }, { x: 50, y: 55 }, { x: 82, y: 15 }, { x: 82, y: 85 }],
    strokeOrder: 'Sobe, desce no meio, sobe de novo e desce até o chão!'
  },
  {
    char: 'N',
    word: 'Nutrição',
    category: 'Alimentos Fortes',
    description: 'Nutrição é comer comidinhas boas que fazem o corpo sorrir!',
    points: [{ x: 25, y: 85 }, { x: 25, y: 15 }, { x: 75, y: 85 }, { x: 75, y: 15 }],
    strokeOrder: 'Sobe reto, desce inclinado e sobe retinho de novo!'
  },
  {
    char: 'O',
    word: 'Olho',
    category: 'Corpo & Visão',
    description: 'Olhos que brilham e enxergam as cores lindas do dia!',
    points: [{ x: 50, y: 15 }, { x: 20, y: 50 }, { x: 50, y: 85 }, { x: 80, y: 50 }],
    strokeOrder: 'Faça um grande círculo redondinho como uma bola!'
  },
  {
    char: 'P',
    word: 'Pêra',
    category: 'Fruta Doce',
    description: 'Pêra macia e muito saborosa no lanche da tarde!',
    points: [{ x: 25, y: 15 }, { x: 25, y: 85 }, { x: 65, y: 35 }, { x: 30, y: 55 }],
    strokeOrder: 'Linha reta descendo e uma barriguinha no topo!'
  },
  {
    char: 'Q',
    word: 'Queijo',
    category: 'Cálcio & Ossos',
    description: 'Queijinho com cálcio para dentes e ossinhos de aço!',
    points: [{ x: 50, y: 15 }, { x: 20, y: 50 }, { x: 50, y: 85 }, { x: 80, y: 50 }, { x: 70, y: 85 }],
    strokeOrder: 'Círculo redondinho com uma perninha saindo embaixo!'
  },
  {
    char: 'R',
    word: 'Respiração',
    category: 'Ar Puro & Vida',
    description: 'Respirar fundo ar puro acalma o coração e dá paz!',
    points: [{ x: 25, y: 15 }, { x: 25, y: 85 }, { x: 65, y: 35 }, { x: 30, y: 55 }, { x: 75, y: 85 }],
    strokeOrder: 'Linha descendo, barriguinha em cima e perninha descendo!'
  },
  {
    char: 'S',
    word: 'Saúde',
    category: 'Bem-estar',
    description: 'Saúde é a maior alegria: dormir bem, comer bem e brincar muito!',
    points: [{ x: 72, y: 25 }, { x: 50, y: 15 }, { x: 30, y: 35 }, { x: 70, y: 65 }, { x: 30, y: 80 }],
    strokeOrder: 'Curvinha como uma minhoquinha dançarina!'
  },
  {
    char: 'T',
    word: 'Tomate',
    category: 'Vegetal Vermelho',
    description: 'Tomatinho saboroso que colore a nossa salada!',
    points: [{ x: 20, y: 15 }, { x: 80, y: 15 }, { x: 50, y: 15 }, { x: 50, y: 85 }],
    strokeOrder: 'Trace uma linha deitada no topo e desça retinho no meio!'
  },
  {
    char: 'U',
    word: 'Uva',
    category: 'Fruta Roxa',
    description: 'Uvinhas cheias de suco natural e energia boa!',
    points: [{ x: 25, y: 15 }, { x: 25, y: 70 }, { x: 50, y: 85 }, { x: 75, y: 70 }, { x: 75, y: 15 }],
    strokeOrder: 'Desça retinho, faça a curva no chão e suba até o topo!'
  },
  {
    char: 'V',
    word: 'Vacina',
    category: 'Proteção & Amor',
    description: 'A vacina é uma supercapa mágica que protege nosso corpinho!',
    points: [{ x: 20, y: 15 }, { x: 50, y: 85 }, { x: 80, y: 15 }],
    strokeOrder: 'Desce deslizando até o ponto de baixo e sobe de volta!'
  },
  {
    char: 'W',
    word: 'Caminhada',
    category: 'Passeio Saudável',
    description: 'Passear no bosque ou caminhar com os pais faz bem ao coração!',
    points: [{ x: 15, y: 15 }, { x: 30, y: 85 }, { x: 50, y: 40 }, { x: 70, y: 85 }, { x: 85, y: 15 }],
    strokeOrder: 'Desce, sobe, desce e sobe de novo como duas ondas!'
  },
  {
    char: 'X',
    word: 'Xaropinho',
    category: 'Cuidado & Cura',
    description: 'Xaropinho de ervas doces que a mamãe dá quando a tosse vem!',
    points: [{ x: 20, y: 15 }, { x: 80, y: 85 }, { x: 80, y: 15 }, { x: 20, y: 85 }],
    strokeOrder: 'Cruze duas linhas formando um grande abraço em X!'
  },
  {
    char: 'Y',
    word: 'Alongamento',
    category: 'Yoga Infantil',
    description: 'Alongar o corpinho e respirar fundo traz flexibilidade e paz!',
    points: [{ x: 20, y: 15 }, { x: 50, y: 50 }, { x: 80, y: 15 }, { x: 50, y: 85 }],
    strokeOrder: 'Faça um Vzinho em cima e desça uma perninha no meio!'
  },
  {
    char: 'Z',
    word: 'Zelo',
    category: 'Cuidado & Amor',
    description: 'Zelo com a saúde, com os dentes, com o sono e com os amigos!',
    points: [{ x: 20, y: 15 }, { x: 80, y: 15 }, { x: 20, y: 85 }, { x: 80, y: 85 }],
    strokeOrder: 'Traço para a direita, deslize na diagonal e traço na base!'
  }
];

export const STICKER_COLLECTION = [
  { id: 'dentist_hero', title: 'Super Dentista 🪥', icon: '🦷', desc: 'Escovou todos os dentinhos até brilharem!' },
  { id: 'chef_nature', title: 'Chef da Natureza 🍎', icon: '🥗', desc: 'Montou pratos coloridos e saudáveis!' },
  { id: 'hand_clean', title: 'Guardião da Espuma 🧼', icon: '🫧', desc: 'Derrotou todos os micróbios das mãozinhas!' },
  { id: 'brave_heart', title: 'Coração Valente ❤️', icon: '🩺', desc: 'Visitou o consultório sem nenhum medo!' },
  { id: 'letter_master', title: 'Mestre do ABC 🔤', icon: '⭐', desc: 'Traçou as letras da saúde com precisão!' },
  { id: 'super_healthy', title: 'Campeão da Saúde 🏆', icon: '🎖️', desc: 'Concluiu todas as lições da Mini Escola!' },
  { id: 'sleep_well', title: 'Soninho dos Anjos 🌙', icon: '⭐', desc: 'Aprendeu a importância de descansar bem!' },
  { id: 'water_hero', title: 'Herói da Água Fresca 💧', icon: '🥤', desc: 'Bebeu água para hidratar o corpo!' }
];

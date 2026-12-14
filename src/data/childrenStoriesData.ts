export interface StoryPage {
  pageNumber: number;
  subtitle: string;
  illustrationEmoji: string;
  sceneTheme: string;
  paragraphs: string[];
  interactivePrompt?: string;
  happyEndingBadge?: string;
}

export interface ChildrenStory {
  id: string;
  title: string;
  subtitle: string;
  theme: string;
  emoji: string;
  coverGradient: string;
  moral: string;
  badge: string;
  pages: [StoryPage, StoryPage];
}

export const CHILDREN_STORIES: ChildrenStory[] = [
  {
    id: 'story_abraco_pais',
    title: 'O Abraço Mágico e o Conselho dos Pais',
    subtitle: 'Uma lição de carinho, proteção e amor em família',
    theme: 'Respeito e Amor aos Pais',
    emoji: '🐻',
    badge: 'Amor à Família',
    coverGradient: 'from-amber-400 to-rose-400',
    moral: 'Ouvir com carinho os conselhos do papai e da mamãe nos protege de todo perigo e enche a nossa casa de paz e alegria!',
    pages: [
      {
        pageNumber: 1,
        subtitle: 'Página 1: O Pequeno Léo e a Estrada dos Conselhos',
        illustrationEmoji: '🏡',
        sceneTheme: 'Na sala de casa com a família',
        paragraphs: [
          'O pequeno Léo adorava correr pela casa com sua capa de herói. Em uma tarde ensolarada, ele quis descer a escada correndo bem depressa com os olhinhos vendados para fingir que voava.',
          'Antes de dar o primeiro passo no escuro, o papai e a mamãe seguraram sua mãozinha com todo o carinho e disseram com voz doce: "Meu herói, os conselhos dos pais são como luzezinhas que iluminam o caminho para você nunca se machucar!".',
          'Léo parou, tirou a venda e viu o abraço acolhedor dos pais. Ele percebeu que ouvir a mamãe e o papai não é perder a brincadeira, mas sim ter os melhores protetores do mundo sempre por perto.'
        ],
        interactivePrompt: 'Você sabia que o papai e a mamãe sempre querem o seu bem? Um abraço neles tem poder de cura!'
      },
      {
        pageNumber: 2,
        subtitle: 'Página 2: O Abraço de Urso e o Final Feliz',
        illustrationEmoji: '⭐',
        sceneTheme: 'Família reunida no sofá quentinho',
        paragraphs: [
          'Léo sorriu com ternura, deu a mão aos pais e desceu a escada degrau por degrau, cantando uma musiquinha animada. Para agradecer o cuidado, ele ajudou a guardar os brinquedos na cesta sem ninguém precisar pedir duas vezes!',
          'A mamãe preparou um lanchinho saboroso com frutinhas frescas e o papai deu aquele abraço de urso apertado e gostoso que fez o coração de Léo bater quentinho de felicidade.',
          'Naquela noite, Léo dormiu com um sorriso sereno, sonhando com estrelas brilhantes e sabendo que respeitar e honrar os pais é o maior superpoder que uma criança pode ter!'
        ],
        happyEndingBadge: 'Final Feliz: Léo ganhou estrelas de obediência e o melhor abraço de urso do mundo!'
      }
    ]
  },
  {
    id: 'story_estrelinha_obediente',
    title: 'A Estrelinha que Sabia Escutar',
    subtitle: 'Por que o conselho de quem cuida de nós vale ouro',
    theme: 'Obediência Amorosa',
    emoji: '✨',
    badge: 'Sabedoria',
    coverGradient: 'from-indigo-500 to-sky-400',
    moral: 'Quando obedecemos com amor a quem cuida de nós, descobrimos as maiores maravilhas do mundo com segurança total!',
    pages: [
      {
        pageNumber: 1,
        subtitle: 'Página 1: A Brincadeira no Céu Azul',
        illustrationEmoji: '🌌',
        sceneTheme: 'No alto do céu entre nuvens fofas',
        paragraphs: [
          'Lá no alto do céu, vivia a estrelinha Pipoca, a mais brilhante e animada de todas. Ela adorava pular entre as nuvens de algodão até tarde da noite.',
          'Quando a Mamãe Estrela percebeu o vento frio se aproximando, chamou com ternura: "Pipoca, minha filhinha querida, venha para o berço de nuvem antes da chuva de vento!". Pipoca até pensou em dar mais um pulinho, mas lembrou do amor da mamãe e atendeu ao chamado na mesma hora.',
          'Pipoca recolheu suas pontinhas douradas e se aconchegou nos braços quentinhos da Mamãe Estrela, que cantou uma canção de ninar celeste.'
        ],
        interactivePrompt: 'Escutar a voz da mamãe logo na primeira vez demonstra amor e muita inteligência!'
      },
      {
        pageNumber: 2,
        subtitle: 'Página 2: O Espetáculo da Aurora Celeste',
        illustrationEmoji: '🌈',
        sceneTheme: 'O nascer do dia mais lindo do universo',
        paragraphs: [
          'Enquanto a tempestade de vento passava lá fora, Pipoca descansava segura e protegida de qualquer trovão, bem quentinha.',
          'Na manhã seguinte, a Mamãe Estrela, orgulhosa da filhinha que soube escutar, levou Pipoca para assistir ao balé da Aurora Boreal na primeira fila do céu.',
          'Cores verdes, rosas e lilases dançaram diante dos olhinhos maravilhados de Pipoca. Ela deu um beijinho de luz na bochecha da mamãe e disse: "Obrigada por me guardar, mamãe! Ouvir você me faz brilhar muito mais!".'
        ],
        happyEndingBadge: 'Final Feliz: Pipoca viu a aurora boreal mais mágica e brilhou com muita gratidão!'
      }
    ]
  },
  {
    id: 'story_frutinha_corajosa',
    title: 'A Grande Aventura da Frutinha Corajosa',
    subtitle: 'A maçã Nina e a banana Beto em missão de saúde',
    theme: 'Alimentação e Energia',
    emoji: '🍎',
    badge: 'Super Vitaminas',
    coverGradient: 'from-emerald-400 to-lime-500',
    moral: 'Comer frutas coloridas no lanche dá energia de verdade para correr, pular e ter um corpinho saudável!',
    pages: [
      {
        pageNumber: 1,
        subtitle: 'Página 1: A Fruteira Mágica das Vitaminas',
        illustrationEmoji: '🍌',
        sceneTheme: 'Na cozinha colorida das frutas',
        paragraphs: [
          'Na cesta mágica da cozinha, a maçãzinha Nina e a banana Beto se alongavam logo cedo. "Hoje é o grande dia!", comemorou Nina, brilhando com sua casca vermelha crocante.',
          '"Sim! Vamos para a lancheira da escola levar superpoderes de vitaminas para as crianças brincarem sem cansar!", respondeu Beto com seu sorriso amarelo e rico em potássio.',
          'As frutinhas sabiam que muitos doces cheios de açúcar tentavam roubar a atenção, mas nada vencia o frescor e a força natural de uma fruta saudável colhida com amor.'
        ],
        interactivePrompt: 'Qual é a sua frutinha favorita hoje? Maçã, banana, morango ou uva?'
      },
      {
        pageNumber: 2,
        subtitle: 'Página 2: Campeões do Recreio Escolar',
        illustrationEmoji: '🏃',
        sceneTheme: 'Pátio da escola cheio de alegria e saúde',
        paragraphs: [
          'No recreio, as crianças abriram suas lancheiras e morderam as frutinhas com vontade. Nina soltou um suco doce e revigorante, e Beto deu aquela energia rápida e boa para os músculos!',
          'A turma correu, jogou bola, pulou corda e deu gargalhadas a tarde toda com disposição total, sem dor de barriga e sem preguiça.',
          'Nina e Beto cumpriram sua missão com louvor e receberam palmas na fruteira. Alimentar o corpo com o que a natureza dá é o caminho dos verdadeiros campeões da saúde!'
        ],
        happyEndingBadge: 'Final Feliz: As crianças tiveram um dia cheio de energia pura e sorrisos saudáveis!'
      }
    ]
  },
  {
    id: 'story_ursinho_ted_sorriso',
    title: 'O Segredo do Sorriso do Ursinho Ted',
    subtitle: 'Como a escovinha mágica venceu a preguiça do bosque',
    theme: 'Higiene Bucal',
    emoji: '🪥',
    badge: 'Sorriso Campeão',
    coverGradient: 'from-sky-400 to-cyan-500',
    moral: 'Cuidar dos dentes todos os dias faz o nosso sorriso iluminar o mundo e protege a nossa saúde!',
    pages: [
      {
        pageNumber: 1,
        subtitle: 'Página 1: O Mel Gostoso e o Conselho do Papai Urso',
        illustrationEmoji: '🍯',
        sceneTheme: 'Na toca aconchegante da floresta',
        paragraphs: [
          'O ursinho Ted adorava comer morangos silvestres e mel do favo. Mas depois do jantar, quando os olhinhos começavam a pesar, ele tentava ir direto para a caminha de folhas macias.',
          'O Papai Urso percebeu e chamou com paciência: "Venha cá, meu filhote! Se os bichinhos da sujeira passarem a noite fazendo festa nos seus dentinhos, seu sorriso vai perder o brilho. Vamos usar a varinha de cerdas macias!".',
          'Ted ouviu o conselho do papai, pegou sua escova azul e colocou uma gotinha de pasta sabor menta suave. Ele aprendeu que escovar também é um momento de carinho e diversão.'
        ],
        interactivePrompt: 'Escovar em círculos por dois minutinhos manda todos os micróbios embora!'
      },
      {
        pageNumber: 2,
        subtitle: 'Página 2: O Sorriso que Iluminou a Floresta',
        illustrationEmoji: '✨',
        sceneTheme: 'No espelho brilhante da floresta encantada',
        paragraphs: [
          'O papai ensinou a canção do trem da escova: "Tchuc, tchuc na frente, tchuc, tchuc atrás, escovando a língua para o hálito de paz!". Ted deu boas risadas fazendo espuma branquinha.',
          'Ao enxaguar com água limpa, Ted olhou no espelho e viu seus dentes reluzindo como pequenas estrelas polidas. A boca ficou fresquinha e muito cheirosa!',
          'No dia seguinte, até a Dra. Coruja elogiou os dentinhos perfeitos de Ted. Ele deu um beijão de boa noite no Papai Urso e agradeceu por ensinar o segredo do sorriso mais bonito da floresta!'
        ],
        happyEndingBadge: 'Final Feliz: Dentes limpinhos, zero cáries e um diploma de Super Sorriso!'
      }
    ]
  },
  {
    id: 'story_maos_dadas_parque',
    title: 'Mãozinhas Dadas no Parque Encantado',
    subtitle: 'Segurança, confiança e respeito ao caminhar com os pais',
    theme: 'Segurança e Respeito aos Pais',
    emoji: '🤝',
    badge: 'Segurança',
    coverGradient: 'from-blue-500 to-indigo-600',
    moral: 'Segurar a mão dos nossos pais ao atravessar e em lugares movimentados é um gesto de sabedoria e amor!',
    pages: [
      {
        pageNumber: 1,
        subtitle: 'Página 1: A Chegada ao Grande Parque',
        illustrationEmoji: '🎡',
        sceneTheme: 'Entrada colorida do parque da cidade',
        paragraphs: [
          'O parque da cidade estava radiante, com balões vermelhos, pipoca quentinha e crianças brincando nos carrosséis. Lucas avistou os balanços gigantes e quis soltar a mão do papai para sair em disparada.',
          'O Papai abaixou-se carinhosamente na altura dos olhinhos de Lucas e falou com firmeza e doçura: "Lucas, filho querido, no meio de tantas pessoas e carros na rua, quem segura a mão do papai fica 100% seguro. Vamos juntos no mesmo passo!".',
          'Lucas respirou fundo, olhou nos olhos sinceros do pai e sentiu a segurança daquela mão protetora. Ele apertou a mão do pai com ternura e caminhou com confiança.'
        ],
        interactivePrompt: 'Segurar a mão da mamãe e do papai na rua mostra que você é responsável e amoroso!'
      },
      {
        pageNumber: 2,
        subtitle: 'Página 2: O Voo Alto no Balanço e o Piquenique',
        illustrationEmoji: '🎈',
        sceneTheme: 'No gramado verde sob a sombra da grande árvore',
        paragraphs: [
          'Juntinhos e em segurança, chegaram ao balanço. O papai empurrou Lucas bem alto com cuidado, e ele sentiu a brisa fresca no rosto como se estivesse voando até as nuvens, soltando risadas cristalinas!',
          'Depois, sentaram na toalha de piquenique sob a sombra fresca de uma grande árvore, dividiram um suco de laranja bem gelado e conversaram sobre seus sonhos.',
          'Lucas abraçou a cintura do papai e disse: "Papai, sua mão é o meu escudo favorito!". O papai sorriu emocionado, e os dois voltaram para casa com o coração transbordando de união!'
        ],
        happyEndingBadge: 'Final Feliz: Um dia inesquecível no parque com segurança, gargalhadas e carinho!'
      }
    ]
  },
  {
    id: 'story_fadinha_maos_limpas',
    title: 'As Mãozinhas Mágicas da Fadinha Sofia',
    subtitle: 'A dança da água e sabão que mandou os germes embora',
    theme: 'Higiene e Saúde',
    emoji: '🧼',
    badge: 'Higiene Perfeita',
    coverGradient: 'from-teal-400 to-emerald-500',
    moral: 'Lavar as mãozinhas antes de comer protege a nossa barriguinha e traz saúde para toda a família!',
    pages: [
      {
        pageNumber: 1,
        subtitle: 'Página 1: A Brincadeira de Terra e o Cheirinho de Bolo',
        illustrationEmoji: '🧚‍♀️',
        sceneTheme: 'No jardim das borboletas coloridas',
        paragraphs: [
          'A fadinha Sofia passou a manhã inteira no jardim plantando sementinhas e moldando castelos mágicos com terra fofa. Suas unhas e dedinhos estavam marronzinhos de terra.',
          'De repente, um cheiro maravilhoso de bolo de cenoura com calda de chocolate saiu pela janela da cozinha. Sofia já ia puxar a cadeira para pegar o primeiro pedaço com as mãos cheias de barro.',
          'A Mamãe Fada tocou suavemente em seu ombro: "Sofia, meu anjinho, antes do lanche, os germes invisíveis precisam ir embora. Vamos fazer a dança da espuma de sabão na torneira!".'
        ],
        interactivePrompt: 'Lavar entre os dedinhos e o polegar faz toda a diferença para ficar limpinho!'
      },
      {
        pageNumber: 2,
        subtitle: 'Página 2: A Dança da Espuminha e o Banquete Feliz',
        illustrationEmoji: '🍰',
        sceneTheme: 'Na pia da cozinha com bolhas perfumadas',
        paragraphs: [
          'Sofia ligou a torneira, pegou o sabonete de lavanda e começou a esfregar as palmas, as costas das mãos e entre os dedinhos, contando até vinte com ritmo de canção.',
          'Uma montanha de bolhas brilhantes subiu e, quando a água cristalina enxaguou tudo, as mãozinhas de Sofia ficaram macias, limpas e cheirosas como flores da primavera!',
          'Ela sentou à mesa e saboreou o bolo mais gostoso do mundo sem nenhum perigo de dorzinha na barriga. Sofia deu um beijo na mamãe e ensinou a dança da espuminha para todas as fadinhas amigas!'
        ],
        happyEndingBadge: 'Final Feliz: Mãos super limpas, barriguinha protegida e bolo delicioso!'
      }
    ]
  },
  {
    id: 'story_piquenique_familia',
    title: 'O Piquenique do Amor em Família',
    subtitle: 'Ajudar os pais com alegria torna qualquer dia especial',
    theme: 'Harmonia e Cooperação',
    emoji: '🧺',
    badge: 'Família Unida',
    coverGradient: 'from-pink-400 to-rose-500',
    moral: 'Ajudar os pais nas tarefas do lar com um sorriso no rosto enche a casa de carinho e gratidão!',
    pages: [
      {
        pageNumber: 1,
        subtitle: 'Página 1: Preparando a Cesta dos Campeões',
        illustrationEmoji: '🥪',
        sceneTheme: 'Na cozinha com toda a família reunida',
        paragraphs: [
          'No sábado de manhã ensolarada, a mamãe e o papai planejavam um piquenique surpresa na beira do lago. Clara e seu irmãozinho Pedro viram que havia muitas coisas para organizar.',
          'Em vez de ficarem na sala pedindo pressa, os dois lavaram as mãos e foram para a cozinha: "Mamãe, papai, como nós podemos ajudar?". A mamãe abriu um sorrisão de alegria pelo carinho dos filhos.',
          'Clara lavou os morangos fresquinhos com todo o cuidado, e Pedro ajudou a dobrar os guardanapos de pano e arrumar os sucos naturais na cesta térmica.'
        ],
        interactivePrompt: 'Você ajuda seus pais em casa? Guardar os sapatos e arrumar o pratinho ajuda muito!'
      },
      {
        pageNumber: 2,
        subtitle: 'Página 2: O Dia Mais Feliz à Beira do Lago',
        illustrationEmoji: '🌻',
        sceneTheme: 'Piquenique perfeito na beira da lagoa azul',
        paragraphs: [
          'Como todos ajudaram juntos, saíram rapidinho! No parque, estenderam a toalha xadrez sobre a grama macia enquanto os passarinhos cantavam nas copas das árvores.',
          'O lanche feito com união ficou dez vezes mais gostoso! O papai tocou violão, a mamãe cantou cirandas e Clara e Pedro dançaram de mãos dadas descalços na grama.',
          'No final da tarde, ao ver o pôr do sol dourado, Clara abraçou os pais e agradeceu: "O melhor de tudo não é o lugar, é estar com vocês!". Toda a família se abraçou bem forte em um laço de amor inquebrável!'
        ],
        happyEndingBadge: 'Final Feliz: Trabalho em equipe com os pais gerou um dia perfeito e inesquecível!'
      }
    ]
  },
  {
    id: 'story_coelhinho_sono_magico',
    title: 'O Coelhinho que Descobriu o Soninho Mágico',
    subtitle: 'Como a rotina da noite faz o corpinho crescer saudável',
    theme: 'Rotina e Sono Saudável',
    emoji: '🐰',
    badge: 'Bons Sonhos',
    coverGradient: 'from-purple-500 to-indigo-600',
    moral: 'Dormir na hora certa indicada pelos pais faz o corpinho descansar e a inteligência acordar brilhando!',
    pages: [
      {
        pageNumber: 1,
        subtitle: 'Página 1: O Bosque Escuro e o Coelhinho Pompom',
        illustrationEmoji: '🌙',
        sceneTheme: 'Na floresta à luz do luar suave',
        paragraphs: [
          'As corujas já começavam a piar e a lua cheia subia como uma grande lâmpada prateada. Quase todos os bichinhos já dormiam, mas o coelhinho Pompom ainda queria continuar pulando obstáculo por obstáculo.',
          'A Mamãe Coelha aproximou-se, alisou as orelhinhas compridas de Pompom com ternura e explicou: "Meu coelhinho esperto, o sono é o melhor remédio da natureza. Quando você dorme no horário certo, seus ossinhos crescem e o seu cérebro guarda tudo de legal que aprendeu hoje!".',
          'Pompom ouviu a voz carinhosa da mamãe, percebeu que seus olhinhos estavam pesadinhos e concordou em começar o ritual do soninho.'
        ],
        interactivePrompt: 'Dormir cedo antes das 21h ajuda as crianças a crescerem mais fortes e espertas!'
      },
      {
        pageNumber: 2,
        subtitle: 'Página 2: Sonhos Coloridos e Energia Renovada',
        illustrationEmoji: '😴',
        sceneTheme: 'No bercinho macio de algodão e folhas',
        paragraphs: [
          'Pompom tomou um banho morno, vestiu seu pijaminha macio com estampa de cenouras e bebeu um copinho de leite morno. A mamãe contou uma história suave e deu um beijinho de boa noite em sua testa.',
          'Em poucos minutos, Pompom viajou para o mundo dos sonhos mais coloridos, onde voava por arco-íris e brincava com amigos gentis.',
          'Quando o sol nasceu, Pompom pulou da cama com uma energia incrível, dando saltos mais altos do que nunca e enchendo os pais de beijinhos de gratidão por ensinarem o valor do descanso!'
        ],
        happyEndingBadge: 'Final Feliz: Sono reparador, crescimento forte e um despertar cheio de alegria!'
      }
    ]
  },
  {
    id: 'story_verdade_com_carinho',
    title: 'O Vasinho de Flores e a Força da Verdade',
    subtitle: 'A coragem de ser sincero com os pais e o abraço do perdão',
    theme: 'Honestidade e Respeito',
    emoji: '🪴',
    badge: 'Coração Nobre',
    coverGradient: 'from-amber-500 to-orange-400',
    moral: 'Falar a verdade para os pais é um ato de bravura que gera confiança, respeito e perdão sincero!',
    pages: [
      {
        pageNumber: 1,
        subtitle: 'Página 1: O Descuido com a Bola na Sala',
        illustrationEmoji: '⚽',
        sceneTheme: 'Na sala de estar com o tapete macio',
        paragraphs: [
          'Davi estava animado jogando futebol de meia na sala. Em um chute mais forte, a bolinha bateu no vasinho de violetas da mamãe na mesinha de centro, derrubando um pouquinho de terra no chão.',
          'Davi levou as mãozinhas ao peito e seu coraçãozinho bateu rápido de susto. Ele pensou em culpar o cachorrinho Totó, mas na mesma hora lembrou do que o papai sempre lhe ensinou: "Quem tem a coragem de dizer a verdade nunca caminha sozinho!".',
          'Ele respirou fundo, foi até a cozinha onde a mamãe preparava o jantar, segurou sua saia com docilidade e disse: "Mamãe, eu preciso te contar uma coisa importante com todo o meu coração".'
        ],
        interactivePrompt: 'Falar a verdade sempre traz alívio para o coração e aproxima a família!'
      },
      {
        pageNumber: 2,
        subtitle: 'Página 2: O Abraço Acolhedor e a Lição de Vida',
        illustrationEmoji: '🌸',
        sceneTheme: 'Replantando a florzinha com a mamãe',
        paragraphs: [
          'Davi contou exatamente o que aconteceu e pediu desculpas pelo descuido. A mamãe abaixou-se, enxugou uma pequena lagriminha que escorria pelo rostinho dele e deu-lhe um beijo na testa com um sorriso calmo.',
          '"Meu filho, o vasinho a gente conserta, mas a sua honestidade é a coisa mais preciosa do mundo! Muito obrigada por confiar em mim e falar a verdade", disse a mamãe comovida.',
          'Juntos, pegaram a pazinha, recolocaram a terra fofa e regaram a violeta, que dias depois abriu flores roxinhas ainda mais lindas. Davi aprendeu que a verdade e o amor dos pais vencem qualquer medo!'
        ],
        happyEndingBadge: 'Final Feliz: Honestidade recompensada com confiança, união e flores lindas!'
      }
    ]
  },
  {
    id: 'story_jardinzinho_gratidao',
    title: 'O Jardinzinho da Gratidão',
    subtitle: 'Como o amor, a paciência e a honra aos pais fazem tudo florescer',
    theme: 'Gratidão e Família Unida',
    emoji: '🌻',
    badge: 'Gratidão Pura',
    coverGradient: 'from-yellow-400 to-amber-500',
    moral: 'Agradecer aos pais por todo cuidado e carinho diário é a semente mais bonita que podemos plantar no coração!',
    pages: [
      {
        pageNumber: 1,
        subtitle: 'Página 1: Plantando Girassóis no Quintal',
        illustrationEmoji: '🌱',
        sceneTheme: 'No quintal ensolarado da casa',
        paragraphs: [
          'Bia ganhou três sementinhas pretas de girassol do papai. Juntos, cavaram buraquinhos na terra preta e adubada do canteiro dos fundos da casa.',
          'O papai explicou com paciência: "Bia, as plantinhas precisam de rega diária, calorzinho de sol e muita paciência, assim como nós, pais, cuidamos de vocês todos os dias com carinho que nunca acaba!".',
          'Bia achou aquela comparação linda. Ela prometeu regar as sementes todos os dias de manhãzinha, lembrando sempre de como os pais a alimentam e protegem com tanto amor.'
        ],
        interactivePrompt: 'A gratidão transforma o que temos em mais do que suficiente! Diga "obrigado" hoje!'
      },
      {
        pageNumber: 2,
        subtitle: 'Página 2: Girassóis Dourados e uma Festa de Amor',
        illustrationEmoji: '☀️',
        sceneTheme: 'Flores gigantes brilhando sob o sol de ouro',
        paragraphs: [
          'As semanas passaram e os brotinhos verdes cresceram fortes até se tornarem girassóis imensos e dourados, acompanhando o sol o dia todo com suas pétalas brilhantes.',
          'Bia fez um lindo cartão desenhado com giz de cera e escreveu com sua letra redondinha: "Papai e Mamãe, vocês são os girassóis e o sol da minha vida! Obrigado por todo o cuidado!".',
          'Quando os pais leram, abraçaram Bia com lágrimas de alegria nos olhos. A casa se encheu de festa, música e sorrisos, celebrando o maior presente de todos: o amor que une pais e filhos para sempre!'
        ],
        happyEndingBadge: 'Final Feliz: Girassóis gigantes e uma família que brilha unida em amor e gratidão!'
      }
    ]
  }
];

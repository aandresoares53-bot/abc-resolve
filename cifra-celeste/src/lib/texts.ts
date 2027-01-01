export const SIGN_STYLE = [
  'com coragem, iniciativa e vontade de começar', 'com calma, constância e amor pelo que é concreto',
  'com curiosidade, leveza e muita conversa', 'com sensibilidade, memória e instinto de proteção',
  'com brilho, generosidade e coração aberto', 'com atenção aos detalhes, método e desejo de servir',
  'buscando equilíbrio, beleza e parceria', 'com intensidade, profundidade e poder de transformação',
  'com otimismo, fé e sede de horizontes', 'com disciplina, responsabilidade e visão de longo prazo',
  'com originalidade, liberdade e senso coletivo', 'com intuição, compaixão e imaginação',
];

export const SUN = [
  'Sua essência é pioneira. Você se reconhece quando age, abre caminhos e se permite ser o primeiro a tentar. A lição é transformar o impulso em direção.',
  'Sua essência pede segurança e presença. Você constrói devagar e constrói bem, e encontra o sagrado no que pode tocar. A lição é soltar sem medo de perder.',
  'Sua essência é ponte. Aprender, trocar e conectar ideias alimenta sua alma. A lição é aprofundar uma coisa de cada vez.',
  'Sua essência é acolhimento. Você sente antes de entender e cuida de quem ama como quem guarda um templo. A lição é cuidar também de si.',
  'Sua essência é luz criadora. Você floresce quando se expressa e inspira os outros. A lição é brilhar sem depender do aplauso.',
  'Sua essência é aperfeiçoar e servir. Você enxerga o que pode melhorar e age. A lição é acolher a própria imperfeição.',
  'Sua essência busca harmonia. Você se descobre no encontro com o outro e tem o dom de mediar. A lição é escolher, mesmo que desagrade.',
  'Sua essência é transformação. Você não se contenta com a superfície e renasce quantas vezes for preciso. A lição é confiar.',
  'Sua essência é busca de sentido. Estrada, estudo e fé ampliam sua alma. A lição é honrar o agora além do horizonte.',
  'Sua essência é construção. Você amadurece com o tempo e sustenta o que promete. A lição é permitir a leveza.',
  'Sua essência é liberdade e futuro. Você pensa diferente e se importa com o coletivo. A lição é deixar-se tocar de perto.',
  'Sua essência é comunhão com o invisível. Empatia e imaginação são seus dons. A lição é criar limites amorosos.',
];

export const MOON = [
  'Suas emoções são rápidas e sinceras. Você se acalma agindo.', 'Você precisa de estabilidade, conforto e afeto que se demonstra.',
  'Você processa o que sente falando, lendo e escrevendo.', 'Você sente tudo com profundidade; o lar é seu remédio.',
  'Você precisa de reconhecimento e do carinho de quem ama.', 'Você se sente em paz quando há ordem e quando é útil.',
  'Você busca paz nas relações e se fere com a grosseria.', 'Você sente em silêncio e com intensidade; lealdade é essencial.',
  'Você se renova com liberdade, humor e esperança.', 'Você guarda o que sente e demonstra amor com atitudes.',
  'Você precisa de espaço e de amizade dentro do amor.', 'Você absorve o ambiente; recolhimento e oração restauram.',
];

export const ASC = [
  'Você chega com energia e franqueza.', 'Você transmite serenidade e firmeza.', 'Você parece leve, falante e jovial.',
  'Você passa doçura e reserva.', 'Sua presença é calorosa e marcante.', 'Você parece discreto, atento e prestativo.',
  'Você encanta com gentileza e elegância.', 'Seu olhar é intenso e magnético.', 'Você chega com entusiasmo e franqueza alegre.',
  'Você transmite seriedade e confiança.', 'Você parece singular e independente.', 'Você transmite suavidade e mistério.',
];

export const PLANET_THEME: Record<string, string> = {
  'Sol': 'sua identidade se expressa', 'Lua': 'suas emoções se manifestam', 'Mercúrio': 'você pensa e se comunica',
  'Vênus': 'você ama e aprecia a beleza', 'Marte': 'você age e defende o que quer', 'Júpiter': 'você cresce e exercita a fé',
  'Saturno': 'você amadurece e assume responsabilidades', 'Urano': 'você inova e rompe padrões',
  'Netuno': 'você sonha e se conecta ao espiritual', 'Plutão': 'você se transforma',
};

export const HOUSES = [
  'identidade, corpo e modo de se apresentar', 'recursos, valores e autoestima', 'comunicação, irmãos e aprendizado',
  'lar, família e raízes', 'criatividade, prazer, romance e filhos', 'rotina, trabalho diário e saúde',
  'parcerias e casamento', 'transformações, intimidade e recursos compartilhados', 'fé, filosofia, estudos e viagens',
  'carreira, vocação e imagem pública', 'amizades, grupos e projetos de futuro', 'recolhimento, inconsciente e espiritualidade',
];

export const ASPECT_TEXT: Record<string, string> = {
  'conjunção': 'essas forças agem juntas e se intensificam', 'sextil': 'há uma oportunidade que floresce quando você a cultiva',
  'quadratura': 'existe uma tensão que convida ao crescimento', 'trígono': 'há um talento que flui com naturalidade',
  'oposição': 'o convite é equilibrar dois polos',
};

export const NUMBER: Record<number, { title: string; text: string }> = {
  1: { title: 'O Iniciador', text: 'independência, liderança e coragem de criar o próprio caminho. O cuidado é com o orgulho e a pressa.' },
  2: { title: 'O Cooperador', text: 'sensibilidade, diplomacia e força das parcerias. O cuidado é com a dependência e a indecisão.' },
  3: { title: 'O Comunicador', text: 'alegria, expressão e criatividade. O cuidado é com a dispersão.' },
  4: { title: 'O Construtor', text: 'trabalho, ordem e solidez. O cuidado é com a rigidez.' },
  5: { title: 'O Viajante', text: 'liberdade, mudança e experiência. O cuidado é com os excessos e a inconstância.' },
  6: { title: 'O Guardião', text: 'amor, família, harmonia e responsabilidade. O cuidado é querer carregar o mundo.' },
  7: { title: 'O Buscador', text: 'estudo, fé, introspecção e sabedoria. O cuidado é com o isolamento.' },
  8: { title: 'O Realizador', text: 'poder, justiça e prosperidade. O cuidado é medir tudo pelo resultado.' },
  9: { title: 'O Humanitário', text: 'compaixão, conclusão de ciclos e serviço. O cuidado é com o sacrifício e o apego ao passado.' },
  11: { title: 'O Mensageiro', text: 'inspiração e intuição elevada, próprias de um número mestre. O cuidado é com a ansiedade.' },
  22: { title: 'O Arquiteto', text: 'grandes obras que servem a muitos, próprias de um número mestre. O cuidado é com a pressão sobre si.' },
};

export const POSITION = {
  motivacao: ['Motivação', 'O desejo profundo da sua alma, revelado pelas vogais do nome.'],
  impressao: ['Impressão', 'A imagem que você passa à primeira vista, revelada pelas consoantes.'],
  expressao: ['Expressão', 'Seus talentos e o jeito de agir no mundo, revelados pelo nome completo.'],
  destino: ['Destino', 'A estrada que a vida propõe, revelada pela data de nascimento.'],
  nascimento: ['Dia Natalício', 'Um dom que você trouxe ao nascer.'],
  missao: ['Missão', 'O encontro entre quem você é e o caminho que percorre.'],
} as const;

export const LESSON: Record<number, string> = {
  1: 'aprender a tomar iniciativa e confiar em si', 2: 'aprender a cooperar e ter paciência', 3: 'aprender a se expressar com alegria',
  4: 'aprender disciplina e organização', 5: 'aprender a aceitar mudanças', 6: 'aprender a assumir compromissos afetivos',
  7: 'aprender a silenciar, estudar e confiar', 8: 'aprender a lidar com dinheiro e autoridade',
};

export const PERSONAL_YEAR: Record<number, string> = {
  1: 'Ano de plantar: comece o que estava adiando.', 2: 'Ano de paciência e parcerias: regue o que plantou.',
  3: 'Ano de expressão e alegria: mostre o seu trabalho.', 4: 'Ano de esforço e base: organize a casa e as finanças.',
  5: 'Ano de mudanças: esteja aberto ao novo.', 6: 'Ano do lar e do coração: cuide dos vínculos.',
  7: 'Ano de recolhimento: estude, ore e escute-se.', 8: 'Ano de colheita material: posicione-se com justiça.',
  9: 'Ano de encerramentos: agradeça e libere espaço.',
};

export const ELEMENTS = [
  ['Fogo', 'entusiasmo e ação'], ['Terra', 'realização e constância'], ['Ar', 'ideias e relações'], ['Água', 'sentimento e intuição'],
] as const;

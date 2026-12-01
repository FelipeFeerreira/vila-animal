/* data.js — dados da DEMONSTRAÇÃO. Clínica, veterinários, CRMV e agenda são fictícios.
   Nada aqui é clínica real, nome real ou registro real do CRMV. */

var CLINICA = {
  nome: "Clínica Vila Animal",
  ficticia: true,
  cidade: "Campinas / SP (fictícia)",
  plantao: "seg a sáb, 8h às 19h · plantão noturno por telefone (fictício)",
  telefone: "(19) 0000-0000 (fictício)",
};

var ESPECIALIDADES = [
  { id: "geral", nome: "Clínica geral", curta: "geral" },
  { id: "felinos", nome: "Medicina de felinos", curta: "felinos" },
  { id: "dermato", nome: "Dermatologia", curta: "dermato" },
  { id: "orto", nome: "Ortopedia e traumatologia", curta: "ortopedia" },
  { id: "silvestres", nome: "Animais silvestres e exóticos", curta: "silvestres" },
  { id: "cardio", nome: "Cardiologia", curta: "cardio" },
];

var VETS = [
  {
    id: "marina",
    foto: "img/vet-marina",
    fotoAlt: "Pessoa examinando um gato na mesa de atendimento — foto ilustrativa, não é a pessoa citada",
    nome: "Dra. Marina Alves",
    crmv: "CRMV-SP 00.001 (fictício)",
    especialidade: "geral",
    tambem: ["felinos"],
    anos: 9,
    atende: ["cães", "gatos"],
    frase: "Consulta de rotina, vacina e acompanhamento de animal idoso.",
    dias: [1, 2, 3, 4, 5],
    inicio: 9,
    fim: 18,
  },
  {
    id: "rafael",
    foto: "img/vet-rafael",
    fotoAlt: "Mãos examinando a orelha de um cão branco — foto ilustrativa, não é a pessoa citada",
    nome: "Dr. Rafael Nogueira",
    crmv: "CRMV-SP 00.002 (fictício)",
    especialidade: "dermato",
    tambem: [],
    anos: 7,
    atende: ["cães", "gatos"],
    frase: "Coceira, queda de pelo, otite de repetição e alergia de pele.",
    dias: [1, 3, 5],
    inicio: 10,
    fim: 17,
  },
  {
    id: "beatriz",
    foto: "img/vet-beatriz",
    fotoAlt: "Pessoa sentada no chão da clínica com um cão no colo — foto ilustrativa, não é a pessoa citada",
    nome: "Dra. Beatriz Salles",
    crmv: "CRMV-SP 00.003 (fictício)",
    especialidade: "orto",
    tambem: [],
    anos: 11,
    atende: ["cães", "gatos"],
    frase: "Claudicação, fratura, ligamento e reabilitação pós-cirúrgica.",
    dias: [2, 4, 6],
    inicio: 9,
    fim: 16,
  },
  {
    id: "otavio",
    foto: "img/vet-otavio",
    fotoAlt: "Calopsita pousada em um galho — foto ilustrativa da espécie atendida",
    nome: "Dr. Otávio Prado",
    crmv: "CRMV-SP 00.004 (fictício)",
    especialidade: "silvestres",
    tambem: ["geral"],
    anos: 6,
    atende: ["aves", "répteis", "roedores"],
    frase: "Ave que não come, réptil apático, roedor com dente crescido.",
    dias: [1, 2, 4],
    inicio: 13,
    fim: 19,
  },
  {
    id: "clara",
    foto: "img/vet-clara",
    fotoAlt: "Veterinária auscultando um cão branco sobre a mesa — foto ilustrativa, não é a pessoa citada",
    nome: "Dra. Clara Ferreira",
    crmv: "CRMV-SP 00.005 (fictício)",
    especialidade: "cardio",
    tambem: ["geral", "felinos"],
    anos: 8,
    atende: ["cães", "gatos"],
    frase: "Sopro, cansaço, tosse e check-up cardíaco antes de cirurgia.",
    dias: [3, 5, 6],
    inicio: 9,
    fim: 15,
  },
];

/* ------------------------------------------- faixa de confiança (demonstração)
   Estrutura inspirada no que clínica real publica (responsável técnico, números de
   atendimento, convênio, emergência, avaliação). Todo número aqui é EXEMPLO: a
   clínica não existe. A tela mostra o aviso junto — ver pintarConfianca() em app.js. */
var CONFIANCA = [
  {
    rotulo: "responsável técnico",
    numero: "00.001",
    unidade: "CRMV-SP fictício · Dra. Marina Alves",
  },
  {
    rotulo: "em atendimento desde",
    numero: "2017",
    unidade: "9 anos (exemplo)",
  },
  {
    rotulo: "consultas por mês",
    numero: "320",
    unidade: "na clínica fictícia (exemplo)",
    nota: "exemplo",
  },
  {
    rotulo: "especialidades",
    numero: String(ESPECIALIDADES.length),
    unidade: "áreas, de clínica geral a cardiologia",
    conta: ESPECIALIDADES.length,
  },
  {
    rotulo: "avaliação declarada",
    numero: "4,8",
    unidade: "de 5 · 214 avaliações · 96% positivas (exemplo)",
    nota: "exemplo",
  },
  {
    rotulo: "convênio e parcelamento",
    numero: "3x",
    unidade: "cartão (exemplo) · reembolso de convênio (fictício)",
    nota: "exemplo",
  },
  {
    rotulo: "emergência",
    numero: "22h",
    unidade: "plantão por telefone (fictício) · seg a sáb, 8h às 19h",
    nota: "fictício",
  },
];

/* -------------------------------------------------- casos já atendidos (ficha)
   Escritos como ficha de atendimento, não como depoimento: sem fala de tutor,
   sem aspas, sem promessa de cura. Cada linha é de uma clínica fictícia. */
var CASOS = [
  {
    id: "c1",
    foto: "img/caso-bento",
    fotoAlt: "cão poodle branco sentado no chão — foto ilustrativa, não é o animal do caso",
    pet: "Bento",
    especie: "cão",
    raca: "poodle",
    idade: "9 anos",
    motivo: "tosse ao subir escada e cansaço nos passeios",
    feito: "ausculta, ecocardiograma e ajuste de peso com dieta",
    saida: "tosse menos frequente; reavaliação cardíaca a cada 6 meses",
    quando: "10/2026",
    vetId: "clara",
    demonstracao: true,
  },
  {
    id: "c2",
    foto: "img/caso-mel",
    fotoAlt: "cão shih-tzu deitado na grama — foto ilustrativa, não é o animal do caso",
    pet: "Mel",
    especie: "cadela",
    raca: "shih-tzu",
    idade: "6 anos",
    motivo: "coceira nas patas e otite de repetição havia meses",
    feito: "otoscopia, citologia de pele e dieta de eliminação por 8 semanas",
    saida: "coceira controlada com banho semanal e dieta; retorno em 60 dias",
    quando: "09/2026",
    vetId: "rafael",
    demonstracao: true,
  },
  {
    id: "c3",
    foto: "img/caso-nina",
    fotoAlt: "gato tigrado olhando para a câmera — foto ilustrativa, não é o animal do caso",
    pet: "Nina",
    especie: "gata",
    raca: "sem raça definida",
    idade: "12 anos",
    motivo: "urinando fora da caixa e bebendo mais água que o normal",
    feito: "consulta de 40 min, exame de sangue e de urina, ajuste de bebedouro e areia",
    saida: "segue em acompanhamento de função renal a cada 90 dias",
    quando: "08/2026",
    vetId: "marina",
    demonstracao: true,
  },
  {
    id: "c4",
    foto: "img/caso-thor",
    fotoAlt: "cão labrador claro andando em pátio — foto ilustrativa, não é o animal do caso",
    pet: "Thor",
    especie: "cão",
    raca: "labrador",
    idade: "4 anos",
    motivo: "mancando da pata traseira depois de correr no parque",
    feito: "exame ortopédico, radiografia de joelho e bacia, repouso de 15 dias e fisioterapia",
    saida: "voltou a apoiar a pata em 3 semanas; retorno para liberar corrida",
    quando: "07/2026",
    vetId: "beatriz",
    demonstracao: true,
  },
  {
    id: "c5",
    foto: "img/caso-kiko",
    fotoAlt: "calopsitas pousadas em um galho — foto ilustrativa, não são as aves do caso",
    pet: "Kiko",
    especie: "ave",
    raca: "calopsita",
    idade: "3 anos",
    motivo: "parou de comer e ficou com as penas eriçadas",
    feito: "avaliação com balança, aquecimento em caixa climatizada e alimentação assistida",
    saida: "voltou a comer no mesmo dia; alta com retorno marcado em 7 dias",
    quando: "06/2026",
    vetId: "otavio",
    demonstracao: true,
  },
  {
    id: "c6",
    foto: "img/caso-amora",
    fotoAlt: "gato cinza em close — foto ilustrativa, não é o animal do caso",
    pet: "Amora",
    especie: "gata",
    raca: "sem raça definida",
    idade: "2 anos",
    motivo: "castração eletiva, sem queixa de saúde",
    feito: "avaliação pré-operatória, castração e retorno em 10 dias",
    saida: "alta no mesmo dia; retorno sem intercorrência",
    quando: "05/2026",
    vetId: "marina",
    demonstracao: true,
  },
];

/* ------------------------------------------------------------ perguntas frequentes */
var FAQ = [
  {
    p: "Atendem emergência?",
    r: "A clínica desta demonstração declara plantão noturno por telefone, de segunda a sábado, 8h às 19h. Na triagem, sinal de emergência tem prioridade sobre qualquer outro e cai em clínica geral. Aqui não existe atendimento real.",
  },
  {
    p: "Com que idade posso castrar?",
    r: "Idade e peso entram na avaliação pré-operatória, feita na consulta — o site não decide isso. A ficha de castração mostra o caminho: avaliação, cirurgia e retorno em 10 dias.",
  },
  {
    p: "Meu animal está com a vacina atrasada. Começa tudo de novo?",
    r: "Leve a carteira de vacinação. O protocolo depende da vacina e do tempo de atraso, e é definido na consulta; a triagem só encaminha para clínica geral.",
  },
  {
    p: "Quanto custa a consulta?",
    r: "Aqui não há preço real: os valores da faixa de confiança estão marcados como exemplo. Numa clínica de verdade o valor é informado antes da marcação.",
  },
  {
    p: "Aceitam convênio e parcelamento?",
    r: "A demonstração cita reembolso de convênio (fictício) e cartão em até 3x (exemplo). Confirme cobertura direto com a clínica antes de marcar.",
  },
  {
    p: "Atendem gato?",
    r: "Sim. Medicina de felinos é especialidade da casa, com sala separada e manejo de estresse felino. Na triagem, relato de gata urinando fora da caixa cai direto em felinos.",
  },
  {
    p: "Posso levar dois animais na mesma consulta?",
    r: "A grade reserva 40 minutos por animal. Para dois animais, marque dois horários: a agenda recusa dois no mesmo horário com o mesmo veterinário.",
  },
  {
    p: "A triagem substitui a consulta?",
    r: "Não. Ela reconhece os sinais do relato, diz qual especialidade atende e mostra o primeiro horário livre. Não é diagnóstico, não prescreve e não promete cura.",
  },
];

/** 40 minutos por consulta. */
var DURACAO_MIN = 40;

/** Ocupações iniciais: mostram a agenda "viva" sem inventar paciente real. */
var OCUPADOS_FICTICIOS = [
  { vetId: "marina", dia: 0, hora: "09:00", nome: "Paciente de exemplo", ficticio: true },
  { vetId: "marina", dia: 0, hora: "10:20", nome: "Paciente de exemplo", ficticio: true },
  { vetId: "rafael", dia: 0, hora: "11:00", nome: "Paciente de exemplo", ficticio: true },
  { vetId: "beatriz", dia: 1, hora: "14:20", nome: "Paciente de exemplo", ficticio: true },
  { vetId: "clara", dia: 0, hora: "09:40", nome: "Paciente de exemplo", ficticio: true },
];

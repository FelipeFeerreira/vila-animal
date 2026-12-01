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

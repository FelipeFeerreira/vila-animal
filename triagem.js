/* triagem.js — encaminhamento por regras: sintoma digitado → especialidade.
   NÃO é diagnóstico, não prescreve e não promete cura: lê o texto, acha os sinais
   conhecidos e manda para o veterinário da área. Quando não reconhece nada, cai em
   clínica geral — que é quem decide se precisa de especialista.
   Roda 100% no navegador, sem chave de LLM: nenhuma chamada externa. */

var SINAIS = [
  {
    id: "emergencia",
    urgencia: "emergencia",
    especialidade: "geral",
    palavras: [
      "atropel", "sangr", "convuls", "envenen", "veneno", "nao respira", "dificuldade para respirar",
      "engoliu", "afog", "queimad", "desmai", "nao consegue urinar", "barriga inchada", "inchaco na garganta",
      "picada de cobra", "mordida", "queda de altura", "trauma",
    ],
    recado: "Isso pode ser emergência. Ligue para o plantão agora em vez de esperar horário.",
  },
  {
    id: "dermato",
    urgencia: "alta",
    especialidade: "dermato",
    palavras: [
      "coceira", "coçando", "se lambendo", "lambendo muito", "queda de pelo", "pelos caindo",
      "ferida na pele", "otite", "ouvido", "alergia", "caroco", "verruga", "descamando",
      "pele vermelha", "mancha na pele", "pulga", "sarna", "micose",
    ],
    recado: "Sintoma de pele: dermatologia resolve a causa antes de virar crônico.",
  },
  {
    id: "orto",
    urgencia: "alta",
    especialidade: "orto",
    palavras: [
      "mancando", "manca", "claudic", "fratura", "osso quebrado", "quebrou a pata", "perna",
      "pata", "joelho", "ligamento", "quadril", "coluna", "artrose", "pulando estranho",
      "arrastando a pata", "torceu",
    ],
    recado: "Problema de movimento ou osso: ortopedia avalia antes de piorar.",
  },
  {
    id: "cardio",
    urgencia: "alta",
    especialidade: "cardio",
    palavras: [
      "sopro", "tosse", "cansa", "cansaco", "ofegante", "coracao", "cardiaco", "lingua roxa",
      "desmaiou andando", "arritmia",
    ],
    recado: "Sinal de coração ou cansaço: cardiologia faz o exame certo.",
  },
  {
    id: "felinos",
    urgencia: "media",
    especialidade: "felinos",
    palavras: [
      "gato", "gata", "felino", "caixa de areia", "urinando fora", "marcando territorio",
      "arranhando movel", "estresse de gato",
    ],
    recado: "Gato tem particularidade: medicina de felinos evita exame estressante à toa.",
  },
  {
    id: "silvestres",
    urgencia: "media",
    especialidade: "silvestres",
    palavras: [
      "ave", "passaro", "calopsita", "papagaio", "periquito", "canario", "tartaruga", "jabuti",
      "lagarto", "serpente", "cobra de estimacao", "hamster", "porquinho da india", "coelho",
      "roedor", "exotico", "silvestre",
    ],
    recado: "Espécie exótica ou silvestre: precisa de quem atende essa espécie.",
  },
  {
    id: "geral",
    urgencia: "rotina",
    especialidade: "geral",
    palavras: [
      "vacina", "vacinacao", "check-up", "checkup", "castracao", "vermifugo", "filhote",
      "consulta", "nao come", "parou de comer", "vomito", "vomitando", "diarreia", "febre",
      "apatico", "emagrecendo", "beber muita agua", "mudanca de comportamento",
    ],
    recado: "Clínica geral resolve a maioria e encaminha se precisar de especialista.",
  },
];

var AVISO_FIXO =
  "Isto não é diagnóstico nem receita: é só um encaminhamento para o veterinário certo. Quem examina é ele.";

function semAcento(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Trechos reconhecidos no texto, na ordem em que aparecem. */
function acharSinais(texto) {
  const alvo = semAcento(texto);
  const achados = [];
  for (const grupo of SINAIS) {
    for (const palavra of grupo.palavras) {
      if (alvo.includes(palavra)) achados.push({ grupo: grupo.id, palavra });
    }
  }
  return achados;
}

function grupoPorId(id) {
  return SINAIS.find((g) => g.id === id) || SINAIS[SINAIS.length - 1];
}

var ORDEM_URGENCIA = { emergencia: 3, alta: 2, media: 1, rotina: 0 };

/**
 * Encaminha o texto do cliente.
 * Devolve { especialidade, urgencia, sinais, recado, aviso, semSinal }.
 * `semSinal` = true quando nada foi reconhecido e o encaminhamento é o padrão (geral).
 */
function triar(texto, opcoes = {}) {
  const achados = acharSinais(texto);
  if (!achados.length) {
    const geral = grupoPorId("geral");
    return {
      especialidade: "geral",
      urgencia: "rotina",
      sinais: [],
      recado: "Sem sinal específico reconhecido. Clínica geral examina e encaminha se precisar.",
      aviso: AVISO_FIXO,
      semSinal: true,
      vetId: escolherVet("geral", opcoes.vets, opcoes.marcacoes, opcoes.agora),
    };
  }

  // Emergência manda em tudo; depois o grupo com mais sinais; empate pela gravidade.
  const emergencia = achados.find((a) => a.grupo === "emergencia");
  if (emergencia) {
    const g = grupoPorId("emergencia");
    return {
      especialidade: g.especialidade,
      urgencia: g.urgencia,
      sinais: achados.map((a) => a.palavra),
      recado: g.recado,
      aviso: AVISO_FIXO,
      semSinal: false,
      vetId: escolherVet(g.especialidade, opcoes.vets, opcoes.marcacoes, opcoes.agora),
    };
  }

  const contagem = {};
  for (const a of achados) contagem[a.grupo] = (contagem[a.grupo] || 0) + 1;
  // Espécie silvestre/exótica é porta dura: generalista não atende a espécie, então
  // ganha de qualquer contagem de sintoma (emergência já foi tratada acima).
  if (contagem.silvestres) {
    const exotico = grupoPorId("silvestres");
    return {
      especialidade: exotico.especialidade,
      urgencia: exotico.urgencia,
      sinais: achados.map((a) => a.palavra),
      recado: exotico.recado,
      aviso: AVISO_FIXO,
      semSinal: false,
      vetId: escolherVet(exotico.especialidade, opcoes.vets, opcoes.marcacoes, opcoes.agora),
    };
  }

  const ordenado = Object.keys(contagem).sort(
    (a, b) => contagem[b] - contagem[a] || ORDEM_URGENCIA[grupoPorId(b).urgencia] - ORDEM_URGENCIA[grupoPorId(a).urgencia],
  );
  const grupo = grupoPorId(ordenado[0]);
  return {
    especialidade: grupo.especialidade,
    urgencia: grupo.urgencia,
    sinais: achados.map((a) => a.palavra),
    recado: grupo.recado,
    aviso: AVISO_FIXO,
    semSinal: false,
    vetId: escolherVet(grupo.especialidade, opcoes.vets, opcoes.marcacoes, opcoes.agora),
  };
}

/** Veterinário da especialidade com o horário livre mais cedo. */
function escolherVet(especialidade, vets, marcacoes, agora = new Date()) {
  const candidatos = (vets || []).filter(
    (v) => v.especialidade === especialidade || (v.tambem || []).includes(especialidade),
  );
  let melhor = null;
  for (const v of candidatos) {
    const prox = typeof proximoHorarioLivre === "function" ? proximoHorarioLivre(v, marcacoes, agora) : null;
    if (!prox) continue;
    if (!melhor || prox.dia < melhor.dia || (prox.dia === melhor.dia && prox.hora < melhor.hora)) {
      melhor = { vetId: v.id, dia: prox.dia, hora: prox.hora };
    }
  }
  return melhor;
}

/* agenda.js — horários e marcação. Regra dura: dois agendamentos nunca no mesmo
   veterinário + dia + hora. Funções puras: recebem a lista e devolvem resultado,
   sem tocar no DOM nem no localStorage (é o que os testes cobrem). */

var MIN_MS = 60000;
var DIA_MS = 86400000;

/** Hora "HH:MM" a partir de minutos desde 00:00. */
function horaDeMinutos(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Minutos desde 00:00 a partir de "HH:MM" (ou null se não for hora válida). */
function minutosDeHora(hora) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hora || "").trim());
  if (!m) return null;
  const h = Number(m[1]);
  const mi = Number(m[2]);
  if (h > 23 || mi > 59) return null;
  return h * 60 + mi;
}

/** Data ISO local (AAAA-MM-DD) de hoje + n dias. */
function diaISO(diasAFrente = 0, base = new Date()) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + diasAFrente);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function diaDaSemana(diasAFrente = 0, base = new Date()) {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + diasAFrente).getDay();
}

function rotuloDoDia(iso) {
  const [a, m, d] = iso.split("-").map(Number);
  const dt = new Date(a, m - 1, d);
  const semana = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][dt.getDay()];
  return `${semana} ${String(d).padStart(2, "0")}`;
}

/** Todos os horários que o veterinário abre naquele dia, ocupados ou não. */
function horariosDoDia(vet, dia, duracao = DURACAO_MIN) {
  const min = minutosDeHora(`${String(vet.inicio).padStart(2, "0")}:00`);
  const fim = vet.fim * 60;
  const saida = [];
  for (let t = min; t + duracao <= fim; t += duracao) saida.push(horaDeMinutos(t));
  return saida;
}

/** O veterinário atende naquele dia da semana? */
function atendeNoDia(vet, diasAFrente, base = new Date()) {
  return (vet.dias || []).includes(diaDaSemana(diasAFrente, base));
}

function chaveHorario({ vetId, dia, hora }) {
  return `${vetId}|${dia}|${hora}`;
}

/** Marcações de um veterinário num dia. */
function marcacoesDoDia(marcacoes, vetId, dia) {
  return (marcacoes || []).filter((m) => m.vetId === vetId && m.dia === dia);
}

/**
 * Agenda de um veterinário num dia: cada horário com estado.
 * estado: "livre" | "ocupado" | "passado"
 */
function agendaDoDia(vet, marcacoes, dia, agora = new Date()) {
  const ocupados = new Set(marcacoesDoDia(marcacoes, vet.id, dia).map((m) => m.hora));
  const hoje = diaISO(0, agora) === dia;
  const minAgora = agora.getHours() * 60 + agora.getMinutes();
  return horariosDoDia(vet).map((hora) => {
    let estado = "livre";
    if (ocupados.has(hora)) estado = "ocupado";
    else if (hoje && minutosDeHora(hora) <= minAgora) estado = "passado";
    return { hora, estado };
  });
}

/** Primeiro horário livre do veterinário nos próximos `dias` dias. */
function proximoHorarioLivre(vet, marcacoes, agora = new Date(), dias = 7) {
  for (let i = 0; i < dias; i += 1) {
    if (!atendeNoDia(vet, i, agora)) continue;
    const dia = diaISO(i, agora);
    const livre = agendaDoDia(vet, marcacoes, dia, agora).find((h) => h.estado === "livre");
    if (livre) return { dia, hora: livre.hora };
  }
  return null;
}

/**
 * Tentativa de marcação. Devolve { ok, motivo } — nunca lança.
 * Motivos: "sem-vet", "dia-invalido", "hora-fora", "dia-fechado",
 *          "ocupado", "passado", "sem-nome", "sem-contato".
 */
function agendar(marcacoes, pedido, vets, agora = new Date()) {
  const lista = Array.isArray(marcacoes) ? marcacoes : [];
  const vet = (vets || []).find((v) => v.id === pedido.vetId);
  if (!vet) return { ok: false, motivo: "sem-vet" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(pedido.dia || ""))) return { ok: false, motivo: "dia-invalido" };
  const min = minutosDeHora(pedido.hora);
  if (min === null) return { ok: false, motivo: "hora-fora" };
  if (!horariosDoDia(vet).includes(pedido.hora)) return { ok: false, motivo: "hora-fora" };

  const indice = Math.round((Date.parse(`${pedido.dia}T00:00:00`) - Date.parse(`${diaISO(0, agora)}T00:00:00`)) / DIA_MS);
  if (indice < 0) return { ok: false, motivo: "passado" };
  if (!atendeNoDia(vet, indice, agora)) return { ok: false, motivo: "dia-fechado" };
  if (agendaDoDia(vet, lista, pedido.dia, agora).some((h) => h.hora === pedido.hora && h.estado !== "livre")) {
    return { ok: false, motivo: "ocupado" };
  }
  if (!String(pedido.nome || "").trim()) return { ok: false, motivo: "sem-nome" };
  if (!String(pedido.contato || "").trim()) return { ok: false, motivo: "sem-contato" };

  const chave = chaveHorario(pedido);
  if (lista.some((m) => chaveHorario(m) === chave)) return { ok: false, motivo: "ocupado" };

  return {
    ok: true,
    marcacao: {
      id: `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
      vetId: vet.id,
      dia: pedido.dia,
      hora: pedido.hora,
      nome: String(pedido.nome).trim().slice(0, 60),
      contato: String(pedido.contato).trim().slice(0, 60),
      animal: String(pedido.animal || "").trim().slice(0, 40),
      motivo: String(pedido.motivo || "").trim().slice(0, 160),
      criadaEm: agora.getTime(),
    },
  };
}

var MOTIVO_TEXTO = {
  "sem-vet": "Escolha um veterinário.",
  "dia-invalido": "Escolha um dia da agenda.",
  "hora-fora": "Esse horário não existe na agenda dele.",
  "dia-fechado": "Esse veterinário não atende nesse dia.",
  ocupado: "Esse horário acabou de ser ocupado. Escolha outro — a agenda não aceita dois no mesmo horário.",
  passado: "Esse horário já passou.",
  "sem-nome": "Falta o seu nome.",
  "sem-contato": "Falta um telefone ou e-mail para confirmar.",
};

/* Testes da agenda: a regra dura é não existirem dois agendamentos no mesmo
   veterinário + dia + hora. Cobre também horário fora da grade, dia fechado,
   horário passado, nome/contato faltando e o "primeiro horário livre". */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");

function carregar() {
  const ctx = createContext({ console });
  runInContext(readFileSync(join(raiz, "data.js"), "utf8"), ctx);
  runInContext(readFileSync(join(raiz, "agenda.js"), "utf8"), ctx);
  return ctx;
}

// terça-feira 01/12/2026 08:00 (antes de tudo na grade)
const AGORA = new Date(2026, 11, 1, 8, 0, 0);
const DIA = "2026-12-01";
const DIA2 = "2026-12-02";

test("a grade do dia sai de inicio a fim em blocos de 40 minutos", () => {
  const ctx = carregar();
  const vet = ctx.VETS.find((v) => v.id === "marina"); // 9h às 18h
  const horarios = ctx.horariosDoDia(vet);
  assert.equal(horarios[0], "09:00");
  // a grade anda de 40 em 40 a partir das 9h: o último que cabe antes das 18h é 17:00
  assert.equal(horarios[horarios.length - 1], "17:00");
  assert.ok(horarios.includes("10:20"));
  assert.ok(!horarios.includes("17:40"));
});

test("marcar horário livre funciona e guarda o que importa", () => {
  const ctx = carregar();
  const pedido = { vetId: "marina", dia: DIA, hora: "09:00", nome: "Ana", contato: "19 99999-0000", animal: "Thor" };
  const r = ctx.agendar([], pedido, ctx.VETS, AGORA);
  assert.equal(r.ok, true);
  assert.equal(r.marcacao.vetId, "marina");
  assert.equal(r.marcacao.hora, "09:00");
  assert.equal(r.marcacao.nome, "Ana");
});

test("o mesmo horário não pode ser marcado duas vezes", () => {
  const ctx = carregar();
  const pedido = { vetId: "marina", dia: DIA, hora: "09:00", nome: "Ana", contato: "19 99999-0000" };
  const primeira = ctx.agendar([], pedido, ctx.VETS, AGORA);
  const lista = [primeira.marcacao];
  const segunda = ctx.agendar(lista, { ...pedido, nome: "Bruno" }, ctx.VETS, AGORA);
  assert.equal(segunda.ok, false);
  assert.equal(segunda.motivo, "ocupado");
  assert.equal(ctx.agendar(lista, pedido, ctx.VETS, AGORA).motivo, "ocupado");
});

test("depois de ocupar, a agenda mostra o horário como ocupado e o resto livre", () => {
  const ctx = carregar();
  const vet = ctx.VETS.find((v) => v.id === "marina");
  const m = ctx.agendar([], { vetId: "marina", dia: DIA, hora: "10:20", nome: "Ana", contato: "x" }, ctx.VETS, AGORA).marcacao;
  const agenda = ctx.agendaDoDia(vet, [m], DIA, AGORA);
  assert.equal(agenda.find((h) => h.hora === "10:20").estado, "ocupado");
  assert.equal(agenda.find((h) => h.hora === "11:00").estado, "livre");
});

test("horário fora da grade é recusado", () => {
  const ctx = carregar();
  const base = { vetId: "marina", dia: DIA, nome: "Ana", contato: "x" };
  assert.equal(ctx.agendar([], { ...base, hora: "08:00" }, ctx.VETS, AGORA).motivo, "hora-fora");
  assert.equal(ctx.agendar([], { ...base, hora: "22:00" }, ctx.VETS, AGORA).motivo, "hora-fora");
  assert.equal(ctx.agendar([], { ...base, hora: "9:00:00" }, ctx.VETS, AGORA).motivo, "hora-fora");
});

test("dia em que o veterinário não atende é recusado", () => {
  const ctx = carregar();
  // rafael atende seg/qua/sex (1,3,5); 01/12/2026 é terça
  const r = ctx.agendar([], { vetId: "rafael", dia: DIA, hora: "10:00", nome: "Ana", contato: "x" }, ctx.VETS, AGORA);
  assert.equal(r.motivo, "dia-fechado");
});

test("horário que já passou no dia de hoje é recusado", () => {
  const ctx = carregar();
  const meioDia = new Date(2026, 11, 1, 12, 0, 0);
  const r = ctx.agendar([], { vetId: "marina", dia: DIA, hora: "09:00", nome: "Ana", contato: "x" }, ctx.VETS, meioDia);
  assert.equal(r.motivo, "ocupado"); // 09:00 já aparece como "passado" na agenda
  const futura = ctx.agendar([], { vetId: "marina", dia: DIA, hora: "14:20", nome: "Ana", contato: "x" }, ctx.VETS, meioDia);
  assert.equal(futura.ok, true);
});

test("marcação sem nome ou sem contato é recusada", () => {
  const ctx = carregar();
  const base = { vetId: "marina", dia: DIA, hora: "09:00" };
  assert.equal(ctx.agendar([], { ...base, contato: "x" }, ctx.VETS, AGORA).motivo, "sem-nome");
  assert.equal(ctx.agendar([], { ...base, nome: "Ana" }, ctx.VETS, AGORA).motivo, "sem-contato");
});

test("proximoHorarioLivre pula dia em que não atende e horário ocupado", () => {
  const ctx = carregar();
  const vet = ctx.VETS.find((v) => v.id === "rafael"); // seg/qua/sex, começa 10h
  const ocupado = { vetId: "rafael", dia: DIA2, hora: "10:00", nome: "x", contato: "y" };
  // 01/12 é terça (rafael não atende), 02/12 é quarta: 10:00 ocupado, então 10:40
  const prox = ctx.proximoHorarioLivre(vet, [ocupado], AGORA, 7);
  assert.equal(prox.dia, DIA2);
  assert.equal(prox.hora, "10:40");
});

test("vet inexistente e dia malformado são recusados sem quebrar", () => {
  const ctx = carregar();
  assert.equal(ctx.agendar([], { vetId: "ninguem", dia: DIA, hora: "09:00", nome: "a", contato: "b" }, ctx.VETS, AGORA).motivo, "sem-vet");
  assert.equal(ctx.agendar([], { vetId: "marina", dia: "01/12", hora: "09:00", nome: "a", contato: "b" }, ctx.VETS, AGORA).motivo, "dia-invalido");
});

test("toda recusa tem texto para a tela", () => {
  const ctx = carregar();
  const pedido = { vetId: "marina", dia: DIA, hora: "09:00", nome: "Ana", contato: "x" };
  const lista = [ctx.agendar([], pedido, ctx.VETS, AGORA).marcacao];
  for (const motivo of ["sem-vet", "dia-invalido", "hora-fora", "dia-fechado", "ocupado", "passado", "sem-nome", "sem-contato"]) {
    assert.ok(ctx.MOTIVO_TEXTO[motivo] && ctx.MOTIVO_TEXTO[motivo].length > 10, `falta texto para ${motivo}`);
  }
  assert.equal(ctx.agendar(lista, pedido, ctx.VETS, AGORA).motivo, "ocupado");
});

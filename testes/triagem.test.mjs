/* Testes da triagem por regras: sintoma → especialidade.
   Cada caso é uma frase que um cliente escreveria, e o teste cobra o encaminhamento.
   Também cobra o que a triagem NÃO pode fazer: prometer diagnóstico, receita ou cura. */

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
  runInContext(readFileSync(join(raiz, "triagem.js"), "utf8"), ctx);
  return ctx;
}

const AGORA = new Date(2026, 11, 1, 8, 0, 0);

const CASOS = [
  { texto: "meu cachorro está mancando da pata traseira e não apoia a perna", esperado: "orto" },
  { texto: "a cadela se lambe muito e está com queda de pelo na barriga", esperado: "dermato" },
  { texto: "papagaio não come desde ontem e está apático", esperado: "silvestres" },
  { texto: "meu cão tem sopro e cansa muito no passeio", esperado: "cardio" },
  { texto: "quero vacinar meu filhote e fazer check-up", esperado: "geral" },
  { texto: "gata urinando fora da caixa de areia", esperado: "felinos" },
  { texto: "cachorro atropelado e sangrando na rua", esperado: "geral", urgencia: "emergencia" },
];

for (const caso of CASOS) {
  test(`triagem: "${caso.texto.slice(0, 46)}" → ${caso.esperado}`, () => {
    const ctx = carregar();
    const r = ctx.triar(caso.texto, { vets: ctx.VETS, marcacoes: [], agora: AGORA });
    assert.equal(r.especialidade, caso.esperado);
    if (caso.urgencia) assert.equal(r.urgencia, caso.urgencia);
    assert.ok(r.sinais.length > 0, "precisa dizer em que sinal se baseou");
  });
}

test("emergência vence qualquer outro sinal do texto", () => {
  const ctx = carregar();
  const r = ctx.triar("gato com coceira e queda de pelo, mas engoliu um pedaço de plástico", { vets: ctx.VETS, marcacoes: [], agora: AGORA });
  assert.equal(r.urgencia, "emergencia");
});

test("texto sem sinal conhecido cai em clínica geral e diz que não reconheceu", () => {
  const ctx = carregar();
  const r = ctx.triar("boa tarde, tudo bem?", { vets: ctx.VETS, marcacoes: [], agora: AGORA });
  assert.equal(r.especialidade, "geral");
  assert.equal(r.semSinal, true);
  assert.equal(r.urgencia, "rotina");
});

test("texto vazio não quebra e não inventa especialidade", () => {
  const ctx = carregar();
  const r = ctx.triar("", { vets: ctx.VETS, marcacoes: [], agora: AGORA });
  assert.equal(r.especialidade, "geral");
  assert.equal(r.semSinal, true);
});

test("a resposta nunca promete diagnóstico, receita ou cura", () => {
  const ctx = carregar();
  for (const caso of CASOS) {
    const r = ctx.triar(caso.texto, { vets: ctx.VETS, marcacoes: [], agora: AGORA });
    assert.match(r.aviso, /n[ãa]o [ée] diagn[óo]stico/i);
    const tudo = `${r.recado} ${r.aviso}`.toLowerCase();
    for (const proibido of ["cura garantida", "receito", "prescrevo", "você deve dar", "tome"]) {
      assert.ok(!tudo.includes(proibido), `prometeu "${proibido}"`);
    }
  }
});

test("a triagem aponta veterinário da especialidade com horário livre", () => {
  const ctx = carregar();
  const r = ctx.triar("cão mancando da pata", { vets: ctx.VETS, marcacoes: [], agora: AGORA });
  assert.equal(r.especialidade, "orto");
  const vet = ctx.VETS.find((v) => v.id === r.vetId.vetId);
  assert.equal(vet.especialidade, "orto");
  assert.ok(r.vetId.dia && r.vetId.hora, "precisa sugerir dia e hora");
});

test("a especialidade sem veterinário livre não devolve nada inventado", () => {
  const ctx = carregar();
  const r = ctx.triar("cão mancando da pata", { vets: ctx.VETS.filter((v) => v.id !== "beatriz"), marcacoes: [], agora: AGORA });
  assert.equal(r.especialidade, "orto");
  assert.equal(r.vetId, null);
});

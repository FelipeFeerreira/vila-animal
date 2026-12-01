/* Testes do conteúdo novo: fichas de caso atendido, faixa de confiança e FAQ.
   O que se cobra aqui não é texto bonito, é a regra da demonstração: nada de número
   com cara de real, nada de fala inventada de tutor, nada de promessa de cura. */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");

function carregar() {
  const ctx = createContext({ console });
  runInContext(readFileSync(join(raiz, "data.js"), "utf8"), ctx);
  return ctx;
}

/** Carrega a página inteira com um DOM falso, para testar o HTML gerado. */
function carregarPagina() {
  const nos = new Map();
  const no = (id) => {
    if (!nos.has(id)) {
      nos.set(id, {
        id,
        innerHTML: "",
        textContent: "",
        className: "",
        value: "",
        hidden: false,
        options: { length: 0 },
        addEventListener() {},
        querySelectorAll() { return []; },
        scrollIntoView() {},
        setAttribute() {},
        getAttribute() { return null; },
      });
    }
    return nos.get(id);
  };
  const ctx = createContext({
    console,
    document: { getElementById: no, querySelector: () => null, querySelectorAll: () => [] },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    __nos: nos,
  });
  runInContext(readFileSync(join(raiz, "data.js"), "utf8"), ctx);
  runInContext(readFileSync(join(raiz, "agenda.js"), "utf8"), ctx);
  runInContext(readFileSync(join(raiz, "triagem.js"), "utf8"), ctx);
  runInContext(readFileSync(join(raiz, "app.js"), "utf8"), ctx);
  return ctx;
}

const SEM_FALA = /["“”]|disse que|conta que|relata que|nas palavras d/i;
const PROMESSA = /cura garantida|garantimos|garantido|tratamento definitivo|resolve de vez|não precisa vir|é só dar/i;

test("traz seis fichas de caso, todas com os campos da ficha", () => {
  const { CASOS } = carregar();
  assert.equal(CASOS.length, 6);
  const campos = ["pet", "especie", "raca", "idade", "motivo", "feito", "saida", "quando", "vetId"];
  for (const c of CASOS) {
    for (const campo of campos) {
      assert.ok(String(c[campo] || "").trim().length > 1, `${c.id || c.pet}: campo ${campo} vazio`);
    }
  }
});

test("cada caso é atribuído a um veterinário que existe no data.js", () => {
  const { CASOS, VETS } = carregar();
  const ids = new Set(VETS.map((v) => v.id));
  for (const c of CASOS) assert.ok(ids.has(c.vetId), `caso ${c.id}: vetId ${c.vetId} não existe`);
});

test("cada caso se declara ilustrativo e traz mês/ano válido", () => {
  const { CASOS } = carregar();
  for (const c of CASOS) {
    assert.equal(c.demonstracao, true, `caso ${c.id} sem marca de demonstração`);
    assert.match(c.quando, /^(0[1-9]|1[0-2])\/20\d\d$/, `caso ${c.id}: mês fora do formato MM/AAAA`);
  }
});

test("as fichas não têm fala de tutor entre aspas", () => {
  const { CASOS } = carregar();
  for (const c of CASOS) {
    const texto = [c.motivo, c.feito, c.saida].join(" ");
    assert.doesNotMatch(texto, SEM_FALA, `caso ${c.id} tem fala atribuída a tutor`);
  }
});

test("nem ficha nem FAQ prometem cura, garantia ou dispensam consulta", () => {
  const { CASOS, FAQ } = carregar();
  const tudo = [
    ...CASOS.map((c) => [c.motivo, c.feito, c.saida].join(" ")),
    ...FAQ.map((f) => [f.p, f.r].join(" ")),
  ];
  for (const t of tudo) assert.doesNotMatch(t, PROMESSA, `texto com promessa: ${t.slice(0, 60)}`);
});

test("a faixa de confiança cobre os itens de clínica e marca todo número como exemplo", () => {
  const { CONFIANCA, ESPECIALIDADES } = carregar();
  const rotulos = CONFIANCA.map((c) => c.rotulo).join(" | ");
  for (const preciso of ["responsável técnico", "atendimentos|consultas", "especialidades", "convênio", "emergência", "avaliação"]) {
    assert.match(rotulos, new RegExp(preciso, "i"), `falta o item "${preciso}"`);
  }
  const responsavel = CONFIANCA.find((c) => /responsável técnico/i.test(c.rotulo));
  assert.match(responsavel.unidade, /CRMV-SP[^·]*fictício/i, "CRMV do responsável não está marcado como fictício");

  for (const c of CONFIANCA) {
    assert.ok(String(c.numero).trim().length > 0, `número vazio em "${c.rotulo}"`);
    assert.ok(String(c.unidade).trim().length > 0, `unidade vazia em "${c.rotulo}"`);
    if (c.conta !== undefined) {
      // número que sai do próprio dado do site não é exemplo: é contagem conferível
      assert.equal(Number(c.numero), c.conta, `contagem divergente em "${c.rotulo}"`);
      continue;
    }
    if (/\d/.test(c.numero + c.unidade)) {
      assert.match(c.numero + " " + c.unidade, /exemplo|fictício/i,
        `número sem marca de exemplo em "${c.rotulo}": ${c.numero} ${c.unidade}`);
    }
  }
  assert.equal(Number(CONFIANCA.find((c) => c.conta !== undefined).numero), ESPECIALIDADES.length);
});

test("toda foto usada existe nos dois tamanhos, pesa até 150 KB e tem dimensão declarada", () => {
  const { CASOS, VETS } = carregar();
  const bases = [...VETS.map((v) => v.foto), ...CASOS.map((c) => c.foto)];
  assert.equal(bases.length, 11);
  for (const base of bases) {
    for (const largura of [400, 800]) {
      const arq = join(raiz, `${base}-${largura}.jpg`);
      assert.ok(existsSync(arq), `falta a imagem ${base}-${largura}.jpg`);
      const kb = statSync(arq).size / 1024;
      assert.ok(kb <= 150, `${base}-${largura}.jpg tem ${kb.toFixed(0)} KB`);
    }
  }
  // toda foto de card precisa de alt próprio, e nenhum alt pode dizer que a foto é do caso
  for (const c of CASOS) {
    assert.match(c.fotoAlt, /foto ilustrativa/i, `caso ${c.id} sem alt de foto ilustrativa`);
    assert.match(c.fotoAlt, /não é o animal do caso|não são as aves/i, `caso ${c.id}: alt não desmente o vínculo`);
  }
  for (const v of VETS) assert.match(v.fotoAlt, /foto ilustrativa/i, `vet ${v.id} sem alt de foto ilustrativa`);

  const html = readFileSync(join(raiz, "index.html"), "utf8");
  const imgs = html.match(/<img[^>]*>/g) || [];
  assert.ok(imgs.length >= 1, "index.html sem imagem de hero");
  for (const tag of imgs) {
    assert.match(tag, /width="\d+"/, `img sem width declarado: ${tag.slice(0, 60)}`);
    assert.match(tag, /height="\d+"/, `img sem height declarado: ${tag.slice(0, 60)}`);
    assert.match(tag, /alt="/, `img sem alt: ${tag.slice(0, 60)}`);
  }
});

test("o FAQ tem de 6 a 8 perguntas, todas respondidas e sem repetição", () => {
  const { FAQ } = carregar();
  assert.ok(FAQ.length >= 6 && FAQ.length <= 8, `FAQ com ${FAQ.length} perguntas`);
  const vistas = new Set();
  for (const f of FAQ) {
    assert.ok(f.p.trim().length > 3 && f.r.trim().length > 20, `pergunta sem resposta: ${f.p}`);
    assert.ok(!vistas.has(f.p), `pergunta repetida: ${f.p}`);
    vistas.add(f.p);
  }
});

test("a página renderiza as três seções e escapa HTML do dado", () => {
  const ctx = carregarPagina();
  const casos = ctx.__nos.get("casosLista");
  const confianca = ctx.__nos.get("confiancaLista");
  const faq = ctx.__nos.get("faqLista");

  assert.ok(casos.innerHTML.includes("caso ilustrativo de demonstração"), "ficha sem a marca de demonstração na tela");
  assert.ok(confianca.innerHTML.includes("00.001"), "faixa de confiança sem o CRMV fictício");
  assert.equal((faq.innerHTML.match(/<details/g) || []).length, ctx.FAQ.length);

  ctx.CASOS[0].pet = "<b>Bento</b>";
  ctx.pintarCasos();
  assert.ok(casos.innerHTML.includes("&lt;b&gt;Bento&lt;/b&gt;"), "o nome do pet não foi escapado");
  assert.ok(!casos.innerHTML.includes("<b>Bento</b>"), "HTML do dado entrou cru na página");
});

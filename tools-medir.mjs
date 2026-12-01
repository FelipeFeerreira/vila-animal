/* tools-medir.mjs — medição do site em 5 larguras, sem dependência de npm.
   Usa o Chromium local por CDP (WebSocket nativo do Node 22+):
   0 de overflow horizontal e 0 alvo de toque abaixo de 44x44 em cada página.
   Uso: node tools-medir.mjs "file://$PWD/" [outra-pagina.html ...]
   Sai com código 1 quando algo falha. */

import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as dormir } from "node:timers/promises";

const LARGURAS = [320, 390, 768, 1280, 1440];
const PAGINAS = ["index.html", "painel.html"];
const ALVO = 44;

function acharChrome() {
  const candidatos = [
    process.env.CHROME,
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  const cache = join(homedir(), ".cache", "ms-playwright");
  if (existsSync(cache)) {
    for (const dir of readdirSync(cache).filter((d) => d.startsWith("chromium-"))) {
      candidatos.push(join(cache, dir, "chrome-linux", "chrome"));
      candidatos.push(join(cache, dir, "chrome-linux", "headless_shell"));
    }
  }
  const achado = candidatos.find((c) => c && existsSync(c));
  if (!achado) throw new Error("nenhum Chromium encontrado (defina CHROME=/caminho/do/chrome)");
  return achado;
}

async function abrirNavegador() {
  const perfil = mkdtempSync(join(tmpdir(), "medir-"));
  const bin = acharChrome();
  const proc = spawn(bin, [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${perfil}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--no-sandbox",
    "--allow-file-access-from-files",
    "--hide-scrollbars",
    "about:blank",
  ], { stdio: ["ignore", "ignore", "pipe"] });

  const endpoint = await new Promise((ok, falha) => {
    let buf = "";
    const prazo = setTimeout(() => falha(new Error("Chromium não abriu o CDP em 15s")), 15000);
    proc.stderr.on("data", (d) => {
      buf += d.toString();
      const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf);
      if (m) {
        clearTimeout(prazo);
        ok(m[1]);
      }
    });
    proc.on("exit", (c) => falha(new Error(`Chromium saiu com código ${c}`)));
  });

  const ws = new WebSocket(endpoint);
  await new Promise((ok, falha) => {
    ws.addEventListener("open", ok, { once: true });
    ws.addEventListener("error", () => falha(new Error("falha ao conectar no CDP")), { once: true });
  });

  let id = 0;
  const pendentes = new Map();
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pendentes.has(msg.id)) {
      const { ok, falha } = pendentes.get(msg.id);
      pendentes.delete(msg.id);
      if (msg.error) falha(new Error(msg.error.message));
      else ok(msg.result);
    }
  });

  const enviar = (method, params = {}, sessionId) =>
    new Promise((ok, falha) => {
      id += 1;
      pendentes.set(id, { ok, falha });
      ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });

  return { proc, ws, enviar, fechar: () => { try { ws.close(); } catch {} proc.kill("SIGKILL"); } };
}

async function medir(nav, url, largura) {
  const { enviar } = nav;
  const { targetId } = await enviar("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await enviar("Target.attachToTarget", { targetId, flatten: true });
  const cmd = (m, p) => enviar(m, p, sessionId);

  await cmd("Page.enable");
  await cmd("Runtime.enable");
  await cmd("Emulation.setDeviceMetricsOverride", {
    width: largura, height: 900, deviceScaleFactor: 1, mobile: largura < 700,
  });
  await cmd("Page.navigate", { url });

  // espera o load e as fontes: readyState + document.fonts.status
  for (let i = 0; i < 60; i += 1) {
    const r = await cmd("Runtime.evaluate", {
      expression: `(document.readyState === "complete" && document.fonts && document.fonts.status === "loaded") ? 1 : 0`,
      returnByValue: true,
    });
    if (r.result && r.result.value === 1) break;
    await dormir(100);
  }
  await dormir(150);

  const expressao = `(() => {
    const de = document.documentElement;
    const caixa = document.body.querySelectorAll("*");
    const fora = [...caixa].filter((e) => {
      const b = e.getBoundingClientRect();
      return b.width > 0 && b.right > de.clientWidth + 0.5;
    }).map((e) => e.tagName.toLowerCase() + "." + String(e.className || "").slice(0, 24));
    const alvos = [...document.querySelectorAll("a, button, input, select, textarea, label")]
      .filter((e) => {
        const b = e.getBoundingClientRect();
        const estilo = getComputedStyle(e);
        return b.width > 0 && b.height > 0 && estilo.visibility !== "hidden" && estilo.display !== "none";
      });
    const pequenos = alvos.filter((e) => {
      const b = e.getBoundingClientRect();
      return b.width < ${ALVO} || b.height < ${ALVO};
    }).map((e) => {
      const b = e.getBoundingClientRect();
      return (e.id || e.tagName.toLowerCase() + "." + String(e.className || "").slice(0, 18)) + " " + Math.round(b.width) + "x" + Math.round(b.height);
    });
    return JSON.stringify({
      overflow: de.scrollWidth - de.clientWidth,
      alvos: alvos.length,
      pequenos,
      fora: fora.slice(0, 4),
      fonte: getComputedStyle(document.body).fontFamily.split(",")[0],
      titulo: getComputedStyle(document.querySelector("h1, h2")).fontFamily.split(",")[0],
      raio: getComputedStyle(document.querySelector(".btn")).borderTopLeftRadius,
    });
  })()`;

  const r = await cmd("Runtime.evaluate", { expression: expressao, returnByValue: true });
  await cmd("Target.closeTarget", { targetId });
  const dados = JSON.parse(r.result.value);
  return { largura, ...dados };
}

const baseArg = process.argv[2];
if (!baseArg) {
  console.error('uso: node tools-medir.mjs "file:///caminho/do/site/" [paginas...]');
  process.exit(2);
}
const extra = process.argv.slice(3);
const paginas = extra.length ? extra : PAGINAS;
const base = baseArg.endsWith("/") ? baseArg : `${baseArg}/`;

const nav = await abrirNavegador();
let falhas = 0;
try {
  for (const pagina of paginas) {
    for (const largura of LARGURAS) {
      const m = await medir(nav, base + pagina, largura);
      const ok = m.overflow <= 0 && m.pequenos.length === 0;
      if (!ok) falhas += 1;
      const detalhe = [
        m.overflow > 0 ? `overflow ${m.overflow}px (${m.fora.join(", ")})` : "overflow 0",
        `${m.alvos} alvos`,
        m.pequenos.length ? `${m.pequenos.length} <44px: ${m.pequenos.slice(0, 4).join(" ; ")}` : "0 <44px",
      ].join(" | ");
      console.log(`${ok ? "ok  " : "FALHA"} ${pagina} ${largura}px → ${detalhe}`);
      if (largura === 1280) console.log(`       display="${m.titulo}" corpo="${m.fonte}" raio=${m.raio}`);
    }
  }
} finally {
  nav.fechar();
}

console.log(falhas ? `${falhas} medição(ões) falharam` : "todas as medições passaram");
process.exit(falhas ? 1 : 0);

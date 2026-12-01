/* painel.js — leitura simples dos leads e das marcações guardados pela demonstração.
   Sem servidor: o painel mostra o que o próprio navegador registrou. */

var CHAVE = "vilaanimal.demo.v1";

function ler() {
  try {
    var s = JSON.parse(localStorage.getItem(CHAVE) || "null");
    return s || { marcacoes: [], leads: [] };
  } catch (e) {
    return { marcacoes: [], leads: [] };
  }
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function nomeEspecialidade(id) {
  var e = ESPECIALIDADES.filter(function (x) { return x.id === id; })[0];
  return e ? e.nome : id;
}

function nomeVet(id) {
  var v = VETS.filter(function (x) { return x.id === id; })[0];
  return v ? v.nome : "—";
}

function quando(ts) {
  var d = new Date(ts);
  var p = function (n) { return String(n).padStart(2, "0"); };
  return p(d.getDate()) + "/" + p(d.getMonth() + 1) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
}

function pintar() {
  var estado = ler();
  var leads = estado.leads.slice().reverse();
  var lista = document.getElementById("leads");
  var vazio = document.getElementById("vazio");
  var resumo = document.getElementById("resumo");

  var marcados = estado.marcacoes.filter(function (m) { return !m.ficticio; }).length;
  var emergencias = leads.filter(function (l) { return l.urgencia === "emergencia"; }).length;

  resumo.innerHTML =
    "<h3>Resumo</h3>" +
    '<div class="marcacao"><span class="marcacao-quando">' + leads.length + " triagens</span>" +
      "<span>leads registrados</span><span></span></div>" +
    '<div class="marcacao"><span class="marcacao-quando">' + marcados + " marcações</span>" +
      "<span>confirmadas por você nesta demonstração</span><span></span></div>" +
    '<div class="marcacao"><span class="marcacao-quando">' + emergencias + " emergências</span>" +
      "<span>relatos com sinal de emergência</span><span></span></div>";

  if (!leads.length) {
    lista.innerHTML = "";
    vazio.hidden = false;
    return;
  }
  vazio.hidden = true;
  lista.innerHTML = leads.map(function (l) {
    var destino = nomeEspecialidade(l.especialidade);
    var vet = l.vetId ? nomeVet(l.vetId) : "sem especialista";
    var marcou = l.marcou === true ? "marcou" : l.marcou === "talvez" ? "triou" : "não marcou";
    return (
      '<li class="lead">' +
        '<div class="lead-topo">' +
          '<span class="lead-quando">' + esc(quando(l.quando)) + "</span>" +
          '<span class="lead-urg ' + (l.urgencia === "emergencia" ? "urg-emergencia" : "") + '">' + esc(l.urgencia) + "</span>" +
        "</div>" +
        '<p class="lead-texto">' + esc(l.texto) + "</p>" +
        '<p class="lead-destino">→ ' + esc(destino) + " · " + esc(vet) + " · " + esc(marcou) + "</p>" +
      "</li>"
    );
  }).join("");
}

pintar();

/* app.js — liga a página aos dados fictícios: lista de veterinários, triagem por
   regras e marcação de horário. Nada aqui chama serviço externo; tudo fica no
   localStorage desta demonstração. */

var CHAVE = "vilaanimal.demo.v1";

function agora() {
  return new Date();
}

function lerEstado() {
  try {
    var bruto = JSON.parse(localStorage.getItem(CHAVE) || "null");
    if (bruto && Array.isArray(bruto.marcacoes) && Array.isArray(bruto.leads)) return bruto;
  } catch (e) {
    /* storage corrompido: começa limpo */
  }
  var semente = OCUPADOS_FICTICIOS.map(function (o, i) {
    return {
      id: "seed" + i,
      vetId: o.vetId,
      dia: diaISO(o.dia, new Date()),
      hora: o.hora,
      nome: o.nome,
      contato: "—",
      animal: "—",
      motivo: "horário já ocupado na demonstração",
      criadaEm: Date.now(),
      ficticio: true,
    };
  });
  var inicial = { marcacoes: semente, leads: [] };
  gravar(inicial);
  return inicial;
}

function gravar(estado) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
  } catch (e) {
    /* modo privado: a demonstração segue só na memória da aba */
  }
}

var estado = lerEstado();
var selecao = { vetId: VETS[0].id, dia: diaISO(0), hora: null };

function texto(sel) {
  return document.querySelector(sel);
}

function escapar(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function nomeVet(id) {
  var v = VETS.filter(function (x) { return x.id === id; })[0];
  return v ? v.nome : "veterinário";
}

function nomeEspecialidade(id) {
  var e = ESPECIALIDADES.filter(function (x) { return x.id === id; })[0];
  return e ? e.nome : id;
}

/* ------------------------------------------------------------ ficha do dia */
function pintarFicha() {
  var alvo = document.getElementById("fichaProximo");
  if (!alvo) return;
  var melhor = null;
  VETS.forEach(function (v) {
    var p = proximoHorarioLivre(v, estado.marcacoes, agora());
    if (!p) return;
    if (!melhor || p.dia < melhor.dia || (p.dia === melhor.dia && p.hora < melhor.hora)) melhor = p;
  });
  alvo.textContent = melhor ? rotuloDoDia(melhor.dia) + " " + melhor.hora : "sem vaga em 7 dias";
}

/* ------------------------------------------------------ lista de veterinários */
function pintarVets() {
  var lista = document.getElementById("listaVets");
  if (!lista) return;
  lista.innerHTML = VETS.map(function (v) {
    var prox = proximoHorarioLivre(v, estado.marcacoes, agora());
    var tags = (v.tambem || []).map(function (t) {
      return "<li>também " + escapar(nomeEspecialidade(t)) + "</li>";
    }).join("");
    return (
      '<li class="vet">' +
        '<figure class="vet-foto">' +
          '<img src="' + escapar(v.foto) + '-400.jpg" ' +
            'srcset="' + escapar(v.foto) + '-400.jpg 400w, ' + escapar(v.foto) + '-800.jpg 800w" ' +
            'sizes="(max-width: 900px) 92vw, 260px" width="800" height="600" ' +
            'loading="lazy" decoding="async" alt="' + escapar(v.fotoAlt) + '">' +
          '<figcaption class="vet-foto-legenda">registro ilustrativo</figcaption>' +
        "</figure>" +
        '<div class="vet-corpo">' +
          '<h3 class="vet-nome">' + escapar(v.nome) + "</h3>" +
          '<p class="vet-dado">' + escapar(v.crmv) + " · " + v.anos + " anos</p>" +
          '<p class="vet-esp">' + escapar(nomeEspecialidade(v.especialidade)) + "</p>" +
          '<p class="vet-frase">' + escapar(v.frase) + "</p>" +
          '<ul class="vet-tags"><li>atende ' + escapar(v.atende.join(", ")) + "</li>" + tags + "</ul>" +
        "</div>" +
        '<div class="vet-lado">' +
          '<p class="vet-proximo"><span>próximo livre</span>' +
            (prox ? escapar(rotuloDoDia(prox.dia)) + " · " + escapar(prox.hora) : "sem vaga") +
          "</p>" +
          '<button class="btn btn-linha" type="button" data-vet="' + escapar(v.id) + '">Marcar</button>' +
        "</div>" +
      "</li>"
    );
  }).join("");

  lista.querySelectorAll("[data-vet]").forEach(function (b) {
    b.addEventListener("click", function () {
      selecao.vetId = b.getAttribute("data-vet");
      selecao.hora = null;
      pintarAgenda();
      document.getElementById("agenda").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

/* ------------------------------------------------------------------ triagem */
function pintarTriagem() {
  var campo = document.getElementById("triagemTexto");
  var contador = document.getElementById("triagemContador");
  if (!campo || !contador) return;
  var atualizar = function () {
    contador.textContent = campo.value.length + "/400";
  };
  campo.addEventListener("input", atualizar);
  atualizar();

  document.getElementById("formTriagem").addEventListener("submit", function (e) {
    e.preventDefault();
    var frase = campo.value.trim();
    if (!frase) {
      document.getElementById("triagemResultado").innerHTML =
        '<p class="aviso erro">Escreva o que está acontecendo para a triagem poder encaminhar.</p>';
      return;
    }
    var r = triar(frase, { vets: VETS, marcacoes: estado.marcacoes, agora: agora() });
    var vet = r.vetId ? VETS.filter(function (v) { return v.id === r.vetId.vetId; })[0] : null;

    var urgenciaTexto = {
      emergencia: "emergência",
      alta: "atenção alta",
      media: "atenção média",
      rotina: "rotina",
    }[r.urgencia];

    var html =
      '<div class="encaminho">' +
        '<p class="encaminho-topo">Encaminhamento · ' +
          '<span class="' + (r.urgencia === "emergencia" ? "urg-emergencia" : "") + '">' + escapar(urgenciaTexto) + "</span>" +
        "</p>" +
        '<p class="encaminho-esp">' + escapar(nomeEspecialidade(r.especialidade)) + "</p>" +
        '<p class="encaminho-recado">' + escapar(r.recado) + "</p>" +
        '<ul class="encaminho-dados">' +
          "<li>sinais reconhecidos: " + (r.sinais.length ? escapar(r.sinais.slice(0, 5).join(", ")) : "nenhum específico") + "</li>" +
          "<li>profissional: " + (vet ? escapar(vet.nome) : "sem especialista disponível na demonstração") + "</li>" +
          "<li>próximo horário: " + (r.vetId ? escapar(rotuloDoDia(r.vetId.dia)) + " · " + escapar(r.vetId.hora) : "—") + "</li>" +
        "</ul>" +
        (vet
          ? '<button class="btn btn-cheio" type="button" id="triagemMarcar">Ver horários de ' + escapar(vet.nome.split(" ")[1] || vet.nome) + "</button>"
          : "") +
        '<p class="encaminho-aviso">' + escapar(r.aviso) + "</p>" +
      "</div>";

    document.getElementById("triagemResultado").innerHTML = html;

    // lead registrado no painel (dado fictício de demonstração)
    estado.leads.push({
      id: "l" + Date.now().toString(36),
      quando: Date.now(),
      texto: frase.slice(0, 200),
      especialidade: r.especialidade,
      urgencia: r.urgencia,
      vetId: r.vetId ? r.vetId.vetId : null,
      marcou: false,
    });
    gravar(estado);

    var botao = document.getElementById("triagemMarcar");
    if (botao) {
      botao.addEventListener("click", function () {
        selecao.vetId = vet.id;
        selecao.dia = r.vetId.dia;
        selecao.hora = r.vetId.hora;
        pintarAgenda();
        document.getElementById("agenda").scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  });
}

/* ------------------------------------------------------------------- agenda */
function diasDaAgenda() {
  var saida = [];
  for (var i = 0; i < 7; i += 1) saida.push({ iso: diaISO(i), indice: i });
  return saida;
}

function pintarAgenda() {
  var sel = document.getElementById("selVet");
  var dias = document.getElementById("dias");
  var horas = document.getElementById("horarios");
  if (!sel || !dias || !horas) return;

  if (!sel.options.length) {
    sel.innerHTML = VETS.map(function (v) {
      return '<option value="' + escapar(v.id) + '">' + escapar(v.nome) + " — " + escapar(nomeEspecialidade(v.especialidade)) + "</option>";
    }).join("");
  }
  sel.value = selecao.vetId;

  var vet = VETS.filter(function (v) { return v.id === selecao.vetId; })[0];

  dias.innerHTML = diasDaAgenda().map(function (d) {
    var aberto = atendeNoDia(vet, d.indice, agora());
    var marcado = d.iso === selecao.dia;
    return '<button class="dia' + (aberto ? "" : " fechado") + '" type="button" role="tab" ' +
      'aria-selected="' + (marcado ? "true" : "false") + '" ' +
      'data-dia="' + d.iso + '" ' + (aberto ? "" : "disabled") + ">" +
      rotuloDoDia(d.iso) + "</button>";
  }).join("");

  var grade = agendaDoDia(vet, estado.marcacoes, selecao.dia, agora());
  horas.innerHTML = grade.map(function (h) {
    var travado = h.estado !== "livre";
    var rotulo = h.estado === "ocupado" ? "ocupado" : h.estado === "passado" ? "passou" : h.hora;
    return '<li><button class="hora" type="button" data-hora="' + h.hora + '" ' +
      'aria-pressed="' + (selecao.hora === h.hora ? "true" : "false") + '" ' +
      (travado ? "disabled" : "") + ">" + rotulo + "</button></li>";
  }).join("");

  var escolha = document.getElementById("marcarEscolha");
  if (escolha) {
    escolha.textContent = selecao.hora
      ? vet.nome + " · " + rotuloDoDia(selecao.dia) + " · " + selecao.hora
      : "Escolha um horário livre ao lado — " + vet.nome + ".";
  }

  sel.onchange = function () {
    selecao.vetId = sel.value;
    selecao.hora = null;
    var novo = VETS.filter(function (v) { return v.id === selecao.vetId; })[0];
    var indice = diasDaAgenda().filter(function (d) { return d.iso === selecao.dia; })[0];
    if (!indice || !atendeNoDia(novo, indice.indice, agora())) {
      var livre = diasDaAgenda().filter(function (d) { return atendeNoDia(novo, d.indice, agora()); })[0];
      if (livre) selecao.dia = livre.iso;
    }
    pintarAgenda();
    limparAviso();
  };

  dias.querySelectorAll("[data-dia]").forEach(function (b) {
    b.addEventListener("click", function () {
      selecao.dia = b.getAttribute("data-dia");
      selecao.hora = null;
      pintarAgenda();
      limparAviso();
    });
  });

  horas.querySelectorAll("[data-hora]").forEach(function (b) {
    b.addEventListener("click", function () {
      selecao.hora = b.getAttribute("data-hora");
      pintarAgenda();
      limparAviso();
    });
  });
}

function limparAviso() {
  var alvo = document.getElementById("marcarAviso");
  if (alvo) {
    alvo.textContent = "";
    alvo.className = "aviso";
  }
}

function pintarMarcacoes() {
  var alvo = document.getElementById("marcacoes");
  if (!alvo) return;
  var minhas = estado.marcacoes.slice().sort(function (a, b) {
    return (a.dia + a.hora).localeCompare(b.dia + b.hora);
  });
  if (!minhas.length) {
    alvo.innerHTML = "";
    return;
  }
  alvo.innerHTML =
    "<h3>Horários nesta demonstração (" + minhas.length + ")</h3>" +
    minhas.map(function (m) {
      return (
        '<div class="marcacao">' +
          '<span class="marcacao-quando">' + escapar(rotuloDoDia(m.dia)) + " · " + escapar(m.hora) + "</span>" +
          "<span>" + escapar(nomeVet(m.vetId)) + " — " + escapar(m.nome) +
            (m.animal && m.animal !== "—" ? " · " + escapar(m.animal) : "") +
            '<span class="marcacao-quem">' + (m.ficticio ? "reservado na demonstração" : "marcado por você") + "</span>" +
          "</span>" +
          "<span>" + (m.ficticio ? "" : '<button class="btn btn-linha" type="button" data-cancelar="' + escapar(m.id) + '">Cancelar</button>') + "</span>" +
        "</div>"
      );
    }).join("");

  alvo.querySelectorAll("[data-cancelar]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-cancelar");
      estado.marcacoes = estado.marcacoes.filter(function (m) { return m.id !== id; });
      gravar(estado);
      pintarTudo();
      var alvo2 = document.getElementById("marcarAviso");
      if (alvo2) {
        alvo2.textContent = "Reserva cancelada. O horário voltou a ficar livre.";
        alvo2.className = "aviso ok";
      }
    });
  });
}

function pintarFormularioMarcar() {
  var form = document.getElementById("formMarcar");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var aviso = document.getElementById("marcarAviso");
    var pedido = {
      vetId: selecao.vetId,
      dia: selecao.dia,
      hora: selecao.hora,
      nome: document.getElementById("mNome").value,
      contato: document.getElementById("mContato").value,
      animal: document.getElementById("mAnimal").value,
      motivo: document.getElementById("mMotivo").value,
    };
    if (!selecao.hora) {
      aviso.textContent = "Escolha um horário livre antes de confirmar.";
      aviso.className = "aviso erro";
      return;
    }
    var r = agendar(estado.marcacoes, pedido, VETS, agora());
    if (!r.ok) {
      aviso.textContent = MOTIVO_TEXTO[r.motivo] || "Não foi possível marcar.";
      aviso.className = "aviso erro";
      pintarAgenda();
      return;
    }
    estado.marcacoes.push(r.marcacao);
    estado.leads.forEach(function (l) {
      if (!l.marcou && l.especialidade) l.marcou = "talvez";
    });
    var lead = estado.leads.filter(function (l) { return l.vetId === r.marcacao.vetId; }).slice(-1)[0];
    if (lead) lead.marcou = true;
    gravar(estado);
    aviso.textContent = "Confirmado: " + nomeVet(r.marcacao.vetId) + ", " + rotuloDoDia(r.marcacao.dia) + " às " + r.marcacao.hora + ".";
    aviso.className = "aviso ok";
    document.getElementById("mNome").value = "";
    document.getElementById("mContato").value = "";
    document.getElementById("mAnimal").value = "";
    document.getElementById("mMotivo").value = "";
    selecao.hora = null;
    pintarTudo();
  });
}

/* --------------------------------------------------- faixa de confiança */
function pintarConfianca() {
  var lista = document.getElementById("confiancaLista");
  if (!lista || typeof CONFIANCA === "undefined") return;
  lista.innerHTML = CONFIANCA.map(function (c) {
    return (
      '<div class="confianca-item">' +
        "<dt>" + escapar(c.rotulo) + "</dt>" +
        "<dd>" +
          '<span class="confianca-numero">' + escapar(c.numero) + "</span>" +
          '<span class="confianca-unidade">' + escapar(c.unidade) + "</span>" +
        "</dd>" +
      "</div>"
    );
  }).join("");
}

/* ------------------------------------------------------- casos atendidos */
function pintarCasos() {
  var lista = document.getElementById("casosLista");
  if (!lista || typeof CASOS === "undefined") return;
  lista.innerHTML = CASOS.map(function (c) {
    var vet = VETS.filter(function (v) { return v.id === c.vetId; })[0];
    var quem = vet ? vet.nome : "sem responsável";
    var area = vet ? nomeEspecialidade(vet.especialidade) : "—";
    return (
      '<li class="caso">' +
        '<figure class="caso-foto">' +
          '<img src="' + escapar(c.foto) + '-400.jpg" ' +
            'srcset="' + escapar(c.foto) + '-400.jpg 400w, ' + escapar(c.foto) + '-800.jpg 800w" ' +
            'sizes="(max-width: 700px) 92vw, 380px" width="800" height="500" ' +
            'loading="lazy" decoding="async" alt="' + escapar(c.fotoAlt) + '">' +
          '<figcaption class="foto-legenda">foto ilustrativa</figcaption>' +
        "</figure>" +
        '<div class="caso-in">' +
        '<p class="caso-topo">FICHA · ' + escapar(c.quando) + "</p>" +
        '<h3 class="caso-pet">' + escapar(c.pet) + "</h3>" +
        '<p class="caso-dado">' + escapar(c.especie) + " · " + escapar(c.raca) + " · " + escapar(c.idade) + "</p>" +
        '<dl class="caso-corpo">' +
          "<div><dt>motivo da vinda</dt><dd>" + escapar(c.motivo) + "</dd></div>" +
          "<div><dt>o que foi feito</dt><dd>" + escapar(c.feito) + "</dd></div>" +
          "<div><dt>como saiu</dt><dd>" + escapar(c.saida) + "</dd></div>" +
        "</dl>" +
        '<p class="caso-quem">' + escapar(quem) + " · " + escapar(area) + "</p>" +
        '<p class="caso-selo">caso ilustrativo de demonstração</p>' +
        "</div>" +
      "</li>"
    );
  }).join("");
}

/* ---------------------------------------------------- perguntas frequentes */
function pintarFaq() {
  var alvo = document.getElementById("faqLista");
  if (!alvo || typeof FAQ === "undefined") return;
  alvo.innerHTML = FAQ.map(function (f, i) {
    return (
      "<details class=\"faq-item\"" + (i === 0 ? " open" : "") + ">" +
        "<summary class=\"faq-p\">" + escapar(f.p) + "</summary>" +
        '<p class="faq-r">' + escapar(f.r) + "</p>" +
      "</details>"
    );
  }).join("");
}

function pintarTudo() {
  pintarFicha();
  pintarVets();
  pintarAgenda();
  pintarMarcacoes();
}

pintarTriagem();
pintarFormularioMarcar();
pintarConfianca();
pintarCasos();
pintarFaq();
pintarTudo();

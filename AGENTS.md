# AGENTS.md — Clínica Vila Animal (demonstração)

Contrato deste projeto. Ler antes de mexer.

## 1. Padrão visual: temperatura do ramo

Fonte: `/home/emporio-ferreira/OpenBot/Shared/design/AGENTS.md`, seção
**"Temperatura por ramo"** (reescrita em 01/12/2026 depois da correção do Felipe:
*"um site de veterinário não pode ter a mesma estética de um site de peças, nem do
portfólio"*).

| Item | Valor neste site |
|---|---|
| Temperatura | clínica acolhedora |
| Base | `#fbf7f0` creme |
| Acento único | `#2f6b52` verde-sálvia |
| Display | Fraunces (serifada, calorosa), variável, self-hosted em `fonts/` |
| Dado | IBM Plex Mono em número, rótulo, data, tag e rodapé |
| Raio | 12px — único site do conjunto autorizado a canto suave |
| Motivo | ficha de atendimento com cantos suaves |
| Espaçamento | respiro generoso (`--section` maior que no portfólio) |

**Por quê:** quem chega está com um bicho doente e com medo. Frieza de cupom fiscal
(raio 0, numeral gigante, carimbo vermelho) é a linguagem do portfólio, não de clínica.

### O que não muda (vale para todos os sites)

- Um acento só por site; sem segundo acento decorativo.
- Mono em **todo** dado; Fraunces no texto e no título.
- Fio (1px) em vez de sombra. Sem gradiente. Sem vidro fosco. Sem emoji de ícone.
- Alvo de toque ≥ 44×44.
- Contraste ≥ 4,5:1 no corpo (medido, não estimado).
- Número só entra com medição registrada.
- Fontes self-hosted; **nunca** CDN de fonte.
- Se dois sites do conjunto ficarem parecidos de longe, um dos dois está errado.

## 2. Conteúdo é fictício, e isso aparece na tela

- Clínica, endereço, telefone, veterinários, CRMV e agenda são fictícios.
- Faixa fixa sob a barra em **toda** página: "Clínica, veterinários, CRMV e agenda são
  fictícios".
- CRMV sempre com "(fictício)" e número `00.00x`.
- Nunca usar nome, CRMV ou endereço de clínica real.

## 3. Casos atendidos e confiança: prova de fluxo, nunca prova de resultado

- Cada caso (`CASOS` em `data.js`) é uma **ficha de atendimento**: pet, espécie/raça,
  idade, motivo da vinda, o que foi feito, como saiu, mês/ano (`MM/AAAA`) e o
  veterinário responsável, que precisa existir em `VETERINARIOS`.
- Cada card leva o selo **"caso ilustrativo de demonstração"**, visível, não em tooltip.
- Proibido: fala entre aspas atribuída a tutor, antes/depois com foto de animal real,
  "cura garantida", percentual de sucesso clínico e qualquer número sem a marca de
  exemplo na tela.
- A faixa de confiança usa número redondo e declarado como exemplo; área é contada do
  próprio `data.js`, não digitada à mão.
- FAQ responde dúvida de chegada (emergência, castigo, vacina atrasada, preço,
  convênio, gato, dois animais) e repete que a triagem não substitui consulta.
- Testes em `testes/conteudo.test.mjs` guardam isso: marca de demonstração, `vetId`
  válido, data no formato, ausência de aspas de tutor e de promessa de cura.

## 4. Triagem: encaminha, não trata

- Proibido: diagnóstico, prescrição, dose, promessa de cura, "é só", "não precisa ir".
- Obrigatório: dizer em que sinais se baseou, dizer que não é diagnóstico e oferecer o
  horário do especialista.
- Emergência tem prioridade sobre qualquer contagem de sintoma.
- Espécie silvestre/exótica é porta dura (generalista não atende a espécie).
- Texto sem sinal reconhecido cai em clínica geral **dizendo** que não reconheceu.
- Sem chave de LLM: a triagem é por regras. Não inventar integração, não simular
  resposta de modelo.

## 5. Estrutura e imagem: referência real, foto sempre ilustrativa

Estrutura copiada de site de clínica real (medido em 01/12/2026), nunca texto, cor ou logo:

| Referência | O que foi aproveitado | O que não foi |
|---|---|---|
| Bond Vet | hero com foto na primeira tela, faixa de utilidade em 3 cartões, CTA de marcar no topo fixo | texto, marca, paleta, foto da clínica |
| Petlove | avaliação declarada, CRMV do responsável, especialista por área, FAQ | linguagem publicitária, nome, preço real |

- A marca é a foto: hero com imagem e foto em cada card de veterinário e de caso.
- **Toda foto é ilustrativa.** Nenhuma imagem é da clínica, do animal ou do profissional
  citado; o `alt` e a legenda dizem isso. Foto de animal real nunca é apresentada como
  prova de um caso clínico.
- Fonte só com licença verificável (Wikimedia Commons nesta versão), com autor, licença e
  link em `CREDITS.md`, e crédito discreto no rodapé. Nada de CDN de imagem.
- Arquivo hospedado no repo, com 2 larguras, `width`/`height` declarados, `loading="lazy"`
  nos cards e `preload` só no hero. Limite: 150 KB por arquivo.
- Peso de CSS/JS da home: no máximo +30 KB em relação à versão anterior por rodada.
- Um acento por seção; número grande só na faixa de confiança e sempre com a marca de
  exemplo ao lado.

## 6. Agenda

- Grade de 40 minutos; um veterinário, um dia, um horário: **um** agendamento.
- Recusa tem motivo com texto para a tela (`MOTIVO_TEXTO`).
- Horário ocupado aparece travado no botão, não só no aviso.
- Nunca apagar histórico de marcação para "liberar" horário: cancelar devolve o horário
  e a linha sai da lista só a pedido de quem marcou.

## 7. Medir antes de dizer pronto

```bash
npm test                              # 33 casos: agenda (11) + triagem (13) + conteúdo (9)
node tools-medir.mjs "file://$PWD/"   # 0 overflow e 0 alvo <44 em 5 larguras × 2 páginas
```

Os números do README só mudam com medição nova; data junto.

## 8. Limites

- Não publicar, não fazer deploy, não gastar chave de serviço pago sem o Felipe aprovar.
- Não mexer no Bloom original, no portfólio, no PDV, no Polymathes nem no site de peças.
- Dados ficam no `localStorage` da demonstração; nada de banco de produção.

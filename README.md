# Clínica Vila Animal — demonstração

Site de clínica veterinária com **especialidade por profissional**, agenda própria e
**triagem que encaminha** o cliente ao veterinário certo. Todo o conteúdo é
**fictício**: clínica, veterinários, CRMV, endereço e agenda existem só para demonstrar
o fluxo. Não é atendimento veterinário e não substitui consulta.

## Como rodar

```bash
npm run dev          # python3 -m http.server 8110
npm test             # 32 testes (agenda + triagem + conteúdo)
node tools-medir.mjs "file://$PWD/"   # mede 320/390/768/1280/1440 nas duas páginas
```

Sem build, sem dependência de npm, sem serviço externo. Tudo fica no `localStorage`
deste navegador.

## O que existe

| Peça | Arquivo | O que faz |
|---|---|---|
| Dados fictícios | `data.js` | 5 veterinários com especialidade, espécies atendidas e grade própria |
| Agenda | `agenda.js` | grade de 40 min, **nunca dois horários iguais** no mesmo veterinário/dia/hora |
| Triagem | `triagem.js` | regras sintoma → especialidade, emergência primeiro, sem diagnóstico |
| Casos atendidos | `data.js` (`CASOS`) | 6 fichas de atendimento fictícias, marcadas "caso ilustrativo de demonstração" |
| Faixa de confiança | `data.js` (`CONFIANCA`) | responsável técnico (CRMV fictício), anos, volume/mês, áreas, convênio, emergência, avaliação de exemplo |
| Dúvidas | `index.html` | 8 perguntas frequentes em `details/summary` |
| Página | `index.html` + `app.js` | triagem, agenda, marcação e confirmação |
| Painel | `painel.html` + `painel.js` | leads (texto relatado, destino, urgência, se marcou) |
| Medição | `tools-medir.mjs` | overflow e alvo de 44×44 por largura, via Chromium local |
| Imagens | `img/` + `CREDITS.md` | 12 fotos do Wikimedia Commons em 2 larguras, com autor e licença |

## Imagens e créditos

A estrutura veio de referência real (Bond Vet: hero com foto na primeira tela, faixa de
utilidade em três cartões, CTA de marcar; Petlove: avaliação, CRMV do responsável, FAQ) —
estrutura, nunca texto, cor ou logo. Figma não foi usado.

| Peça | Como está |
|---|---|
| Fonte | Wikimedia Commons, licença livre verificável; cada arquivo com autor e licença em [`CREDITS.md`](CREDITS.md) |
| Hero | `img/hero-800.jpg` / `hero-1600.jpg`, com `preload`, `srcset` e `fetchpriority="high"` |
| Cards | 5 retratos de veterinário (400/800) e 6 fotos de caso (400/250 e 800/500), `loading="lazy"` |
| Dimensão | todo `<img>` declara `width`/`height` (sem salto de layout) |
| Peso | nenhum arquivo passa de 137 KB; 1,2 MB somando as 24 variantes |
| Honestidade | toda foto é ilustrativa: pessoas e animais não são os citados, e a tela diz isso no `alt` e na legenda |

## Regras da triagem

- Não dá diagnóstico, não prescreve, não promete cura: **encaminha**. O aviso aparece
  em toda resposta.
- Emergência (atropelamento, sangramento, convulsão, não respira, não urina) vence
  qualquer outro sinal do texto.
- Espécie silvestre/exótica é porta dura: generalista não atende a espécie.
- Sem sinal reconhecido → clínica geral, dizendo que não reconheceu.
- 100% por regras, no navegador. Sem chave de LLM e sem chamada externa: linguagem
  natural de verdade **não** está implementada (não há integração fingida).

## Medido (01/12/2026)

| Métrica | Resultado |
|---|---|
| Overflow horizontal | 0 px em 320/390/768/1280/1440, nas duas páginas |
| Alvos de toque < 44×44 | 0 |
| Contraste corpo sobre creme | 15,29:1 (acento 5,88:1; secundário 5,43:1; rótulo mono 4,96:1) |
| Testes | 32/32 |
| Duplicata de horário | recusada (`ocupado`) e o botão fica travado com o rótulo "ocupado" |
| Contraste (novos textos) | sálvia sobre creme-2 5,36:1 · tinta 72% sobre cartão 6,43:1 · sobre creme-2 5,99:1 |
| Peso de CSS/JS | home sem contar imagem: +4,2 KB sobre a versão anterior (CSS +3,0 · JS +1,1) |

## O que é fictício

Clínica, nome, cidade, telefone, os 5 veterinários, os CRMV (numerados `00.001` a
`00.005` e marcados "(fictício)"), a agenda semeada, os "pacientes de exemplo", os
**6 casos atendidos**, os números da faixa de confiança (desde 2017, 320 consultas/mês,
4,8/5 · 214 avaliações · 96%) e os horários de emergência. Nenhum nome de clínica real
foi usado.

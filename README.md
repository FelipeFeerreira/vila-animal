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

## O que é fictício

Clínica, nome, cidade, telefone, os 5 veterinários, os CRMV (numerados `00.001` a
`00.005` e marcados "(fictício)"), a agenda semeada, os "pacientes de exemplo", os
**6 casos atendidos**, os números da faixa de confiança (desde 2017, 320 consultas/mês,
4,8/5 · 214 avaliações · 96%) e os horários de emergência. Nenhum nome de clínica real
foi usado.

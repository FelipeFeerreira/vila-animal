# Vila Animal — demonstração de site para clínica veterinária

Protótipo de site para clínicas veterinárias no Brasil: cada profissional tem especialidade declarada e agenda própria, o cliente marca horário sem duplicar vaga, e uma triagem automática lê o sintoma e encaminha para o veterinário certo.

**Tudo aqui é fictício.** Clínica, veterinários, CRMV, preços e leads são dados de demonstração; nenhum nome real de clínica ou profissional. A triagem **não dá diagnóstico, não prescreve e não promete cura** — ela encaminha.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | site: apresentação, veterinários com especialidade, marcação e triagem |
| `painel.html` | painel de resumo e leads da demonstração |
| `style.css` | todo o estilo, no sistema de `OpenBot/Shared/design` |
| `data.js` | 5 veterinários fictícios, especialidades, agenda e regras de triagem |
| `agenda.js` | grade de 40 min por profissional e dia; recusa horário ocupado |
| `triagem.js` | sintoma → especialidade; emergência vence; espécie exótica é porta dura |
| `app.js` | liga tela, marcação e triagem |
| `painel.js` | resumo e leads |
| `testes/` | `agenda.test.mjs` e `triagem.test.mjs` (`node --test testes/`) |
| `tools-medir.mjs` | mede overflow, alvo menor que 44×44 e imagem quebrada |

Sem build, sem framework, sem dependência: abrir `index.html` basta.

## Medido em 01/12/2026

| Largura | overflow | alvos < 44×44 | imagem quebrada |
|---|---|---|---|
| 320 · 390 · 768 · 1280 · 1440 | 0 | 0 | 0 |

Nas duas páginas. Testes: **24/24** (11 de agenda, 13 de triagem).

## O que não existe ainda

- Triagem por modelo de linguagem: hoje é por regras (sintoma → especialidade). Ligar um LLM exige chave e custo — ninguém gastou chave.
- Persistência: os leads vivem na memória da página; recarregar zera.
- Publicação: nada publicado, o projeto roda local.

# vet-vila-animal — instruções para quem mexer aqui

Demonstração de site para clínica veterinária, pedida pelo Felipe em 01/12/2026:
*"no site do bloomwellness vc utilize ele de inspiração mas faça um site para veterinários aqui no brasil onde cada um vai ter a sua especialidade e vai ser possível marcar horário com eles, com uma característica única e atrativa para clientes, e também ter uma ia no site de respostas automáticas para quando o usuário estiver precisando de tais cuidados ser enviados para profissionais específicos"*.

## Sistema visual

Vem de `/home/emporio-ferreira/OpenBot/Shared/design/AGENTS.md`: papel quente `#f3efe6`, tinta `#14120f`, acento único carimbo `#cf3f2a`, Space Grotesk + IBM Plex Mono servidas de `fonts/` no próprio projeto (sem CDN), raio 0, fio de 1–2 px, mono em todo dado. O motivo próprio desta página é **ficha de atendimento**.

Inspiração estrutural: `FelipeFeerreira/bloom-wellness` (marcação, painel de leads, horários ao vivo). Nada de texto, marca, imagem ou cor dele.

## Regras duras

- **Dado fictício declarado**: clínica, veterinários, CRMV, preço e lead são demonstração; dizer isso em toda tela que mostrar nome. Nunca usar nome de clínica real nem CRMV real.
- **Triagem não é diagnóstico**: não prescreve, não promete cura, não pede exame. Emergência sempre encaminha para clínica geral e orienta atendimento imediato.
- Nenhum serviço pago sem o Felipe autorizar: sem chave de LLM, sem API, sem cobrança.
- Número sem medição não entra na página.
- Alvo clicável com no mínimo 44×44; o link "pular para o conteúdo" é off-screen de propósito e não conta como overflow.

## Conferir antes de publicar

```bash
npm test                     # 24/24 (24 testes: 11 de agenda, 13 de triagem)
node tools-medir.mjs "file://$PWD/"   # overflow 0 e below44 [] em 320/390/768/1280/1440
```

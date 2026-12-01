# Créditos das imagens

Todas as fotos deste site vêm do Wikimedia Commons, com licença livre verificável.
Cada arquivo em `img/` foi **recortado e redimensionado** (400 e 800 px de largura, mais
1600 px no hero) a partir do original indicado; essa adaptação é a única alteração feita.
Nenhuma foto é de clínica, animal ou profissional desta demonstração: são ilustrativas e
estão marcadas assim na tela.

| Arquivo | Imagem original | Autor | Licença | Origem |
|---|---|---|---|---|
| `img/caso-amora-*.jpg` | Muso di gatto europeo.JPG | Dario Crespi | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Commons](https://commons.wikimedia.org/wiki/File:Muso_di_gatto_europeo.JPG) |
| `img/caso-bento-*.jpg` | Bento, o poodle toy.png | CancerousNicolau | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | [Commons](https://commons.wikimedia.org/wiki/File:Bento,_o_poodle_toy.png) |
| `img/caso-kiko-*.jpg` | Cockatiels (photographed by Caroline Jones in 2016).jpg | Caroline Jones | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | [Commons](https://commons.wikimedia.org/wiki/File:Cockatiels_(photographed_by_Caroline_Jones_in_2016).jpg) |
| `img/caso-mel-*.jpg` | Shih Tzu at Easton Lodge Gardens open day, Little Easton, Essex, England 01.jpg | Acabashi | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Commons](https://commons.wikimedia.org/wiki/File:Shih_Tzu_at_Easton_Lodge_Gardens_open_day,_Little_Easton,_Essex,_England_01.jpg) |
| `img/caso-nina-*.jpg` | Colossus the Cat 2.JPG | Collard | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | [Commons](https://commons.wikimedia.org/wiki/File:Colossus_the_Cat_2.JPG) |
| `img/caso-thor-*.jpg` | Benasque - Anciles - Labrador Retriever.jpg | Basotxerri | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Commons](https://commons.wikimedia.org/wiki/File:Benasque_-_Anciles_-_Labrador_Retriever.jpg) |
| `img/hero-*.jpg` | 1Veterinary.jpg | Army Medicine | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | [Commons](https://commons.wikimedia.org/wiki/File:1Veterinary.jpg) |
| `img/vet-beatriz-*.jpg` | Amor incondicional.jpg | Imagenario | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Commons](https://commons.wikimedia.org/wiki/File:Amor_incondicional.jpg) |
| `img/vet-clara-*.jpg` | Stethoscope examination of a white dog in Newark, New Jersey.jpg | Veterinarian Pet Alliance | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | [Commons](https://commons.wikimedia.org/wiki/File:Stethoscope_examination_of_a_white_dog_in_Newark,_New_Jersey.jpg) |
| `img/vet-marina-*.jpg` | 23fev16 cotidiano hospital veterinário (24943914830).jpg | Universidade de Brasília (Universidade de Brasília, via Wikimedia Commons) Brasil | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | [Commons](https://commons.wikimedia.org/wiki/File:23fev16_cotidiano_hospital_veterin%C3%A1rio_(24943914830).jpg) |
| `img/vet-otavio-*.jpg` | Cockatiel 6781.jpg | JJ Harrison | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Commons](https://commons.wikimedia.org/wiki/File:Cockatiel_6781.jpg) |
| `img/vet-rafael-*.jpg` | Ear examination of a white dog in Newark, New Jersey.jpg | Veterinarian Pet Alliance | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | [Commons](https://commons.wikimedia.org/wiki/File:Ear_examination_of_a_white_dog_in_Newark,_New_Jersey.jpg) |

## Como as licenças foram conferidas

- Metadados lidos pela API do Commons (`prop=imageinfo&iiprop=extmetadata`): campo
  `LicenseShortName` e `Artist` de cada arquivo.
- CC0 e domínio público não exigem crédito; CC BY e CC BY-SA exigem — por isso o crédito
  aparece no rodapé do site, com link para este arquivo, e nomeia cada autor aqui.
- Se uma foto for trocada, este arquivo muda junto: o teste `testes/conteudo.test.mjs`
  cobra que toda foto referenciada em `data.js` exista em disco nos dois tamanhos e pese
  até 150 KB.

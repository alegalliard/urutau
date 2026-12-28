# Site — Ürütaü

Site estático, sem banco de dados. Só HTML, CSS e JavaScript puro.

## Estrutura

```
index.html          -> a página inteira (todas as seções)
css/style.css        -> todo o visual do site
js/main.js            -> menu mobile, animações de scroll e a lógica da agenda
js/apoio.js            -> seção "Apoie": código Pix, QR Code e botões de copiar
js/vendor/             -> qrcode-generator (MIT), usada só para desenhar o QR Code
data/shows.js          -> ONDE VOCÊ MEXE PRA ATUALIZAR A AGENDA DE SHOWS
assets/                -> logo, foto da banda e ilustração do EP
```

## Como atualizar a agenda de shows

Abra `data/shows.js` em qualquer editor de texto (Bloco de Notas, VS Code,
etc). É uma lista de shows, cada um com data, cidade e local. Pra
adicionar um show novo, copie um bloco inteiro `{ ... }`, cole em
qualquer lugar da lista e preencha os campos. O código decide sozinho
quem é "próximo show" (data futura, mostrado em destaque) e quem vira
"show anterior" (data passada), comparando com a data de hoje.

**Atenção:** os 4 shows passados que já estão na lista têm datas
aproximadas (só sabíamos os locais, não os dias exatos) — tem um
comentário marcando isso no arquivo. Vale corrigir pras datas reais
quando puder.

## SEO

O site já sai com o básico bem-feito:
- `<title>` e meta description escritos pra busca (não genéricos)
- Open Graph e Twitter Card (pra quando o link for compartilhado no
  WhatsApp/Instagram/X mostrar imagem e texto bonitos)
- Dados estruturados (JSON-LD, tipo `MusicGroup`) no `<head>` do
  `index.html`, que ajudam o Google a entender que o site é de uma
  banda, quem são os integrantes e quais são as redes oficiais
- `robots.txt` e `sitemap.xml` na raiz
- imagens com `width`/`height` definidos (evita "pulos" de layout,
  o Google penaliza isso) e `loading="lazy"` nas que não aparecem
  na primeira tela

**Sobre o domínio:** o site já está configurado com `urutaudoom.com`
como endereço oficial (CNAME, canonical, og:url, JSON-LD, sitemap etc).
Como vocês registraram os dois — `.com` e `.com.br` — configure o `.com.br`
pra redirecionar (301) pro `.com` no painel do registrador/hospedagem.
Isso evita que o Google trate os dois como sites duplicados e mantém
toda a força de SEO concentrada num endereço só.

Fora isso, SEO de banda depende muito de fatores fora do site em si:
ter o perfil no Google (Google Business/Google Artist), backlinks de
sites de música e do próprio selo, e as plataformas de streaming
linkando de volta pro site.

## Como atualizar a discografia

O tracklist do EP e os links de streaming ficam direto no `index.html`,
dentro da seção `<section id="discografia">`. Quando o EP sair
inteiro nas plataformas, é só:
1. Trocar o texto "Em produção" (`disco__status`) por algo como "Disponível"
2. Adicionar os links de Bandcamp/plataformas nos botões (`btn-row`)
3. Tirar a nota sobre "Canto da Morte" já disponível, se quiser

## Página de letras do EP

Fica em `ep-transmutacao/index.html` (`urutaudoom.com/ep-transmutacao/`).
Cada faixa é uma `<section class="letra">` com âncora própria, por exemplo
`#canto-da-morte`. A letra vai dentro de `<div class="letra__texto">`:
cada estrofe é um `<p>` e cada quebra de verso é um `<br>`. Marcações
como "Refrão" usam `<p class="letra__marca">`. O botão
flutuante de voltar ao início é controlado por `js/letras.js`.

As versões `en/ep-transmutacao/` e `es/ep-transmutacao/` mostram a letra
original e a tradução. Ao mudar uma letra, atualize as três páginas.
O menu ("Letras") e a seção Discografia da página inicial levam até elas.

## Onde comprar o CD e o álbum digital

Em português, a seção de discografia tem o bloco `<div class="vendas">`
com as lojas que vendem o CD (só no Brasil). Pra incluir uma loja, copie
um `<li>` da lista e troque nome e link.

Em inglês e espanhol, o bloco `vendas vendas--bandcamp` coloca a compra
digital no Bandcamp em primeiro lugar e deixa as lojas do CD dentro de
um `<details>` ("CD: available in Brazil only"). Lembre de replicar
mudanças de lojas nas três versões.

## Botões de ação (Spotify, YouTube, Bandcamp)

- **Menu:** botão fixo `nav__cta` ("Ouvir" → Spotify em PT; "Buy" /
  "Comprar" → Bandcamp em EN/ES).
- **Topo:** `hero__ctas`. PT: Spotify + clipe no YouTube. EN/ES:
  Bandcamp + Spotify.
- **Fim da prévia:** quando uma prévia de 40 s termina, aparece o botão
  `#previewCta` (Spotify em PT, Bandcamp em EN/ES). O texto vem do
  `js/player.js`.
- **Analytics:** todo link com `data-cta="destino"` e
  `data-cta-local="lugar"` envia o evento `cta_click` ao Google
  Analytics (código em `js/main.js`). Pra ver `cta_destino`, `cta_local`
  e `idioma` nos relatórios, cadastre-os como dimensões personalizadas
  no GA4 (Administrador → Definições personalizadas).

Links usados: Spotify da artista, `https://urutaudoom.bandcamp.com/album/transmuta-o`
e YouTube `https://www.youtube.com/@Urutau-doom?sub_confirmation=1`
(abre direto a confirmação de inscrição).

## Seção "Ouça e assista"

Fica logo depois do topo. Tem o videoclipe (YouTube) e, ao lado, o
player do Spotify (PT) ou o player do Bandcamp com botão de compra
(EN/ES). Pra trocar o player do Spotify de "artista" pra um álbum, troque
a URL do iframe de `embed/artist/ID` pra `embed/album/ID`.

## Seção "Apoie" (Pix)

Fica no fim da página (`#apoie`, `en/#support`, `es/#apoya`). O QR Code e
o código Pix Copia e Cola são gerados no navegador, sem servidor, no
padrão BR Code do Banco Central. Os valores rápidos são Livre, R$ 5, 10
e 25, e a pessoa pode digitar outro valor.

Pra trocar a chave, o nome ou a cidade do recebedor, edite os atributos
`data-pix-chave`, `data-pix-nome` e `data-pix-cidade` do elemento
`#apoioPix` nos três HTML (`index.html`, `en/index.html` e
`es/index.html`). Nome e cidade vão sem acento (o script remove) e são
cortados em 25 e 15 letras, como pede o padrão. A chave também aparece
escrita no texto da seção: troque lá também.

Depois de qualquer troca, teste pagando R$ 1 pelo QR Code e pelo Copia e
Cola em pelo menos um app de banco.

Para quem está fora do Brasil há dois botões: "Doar pelo PayPal" (link
de doação com o ID de comerciante `5MJ3335VFDUYQ`, em reais) e o
Bandcamp. Nunca coloque um e-mail pessoal no site: o link do PayPal usa
só o ID de comerciante.

## Como ver o site no seu computador

Dê duplo clique no `index.html` — ele abre em qualquer navegador e
funciona offline, sem precisar de servidor (por isso a agenda usa um
arquivo `.js` em vez de um `.json` puro).

## Como publicar o site (hospedagem gratuita)

A forma mais simples, sem precisar saber programação:

**Netlify Drop** — acesse https://app.netlify.com/drop e arraste a pasta
inteira do site pra lá. Em segundos você recebe um link público. Depois,
em "Domain settings" do próprio Netlify, dá pra conectar o
`urutaudoom.com` que vocês já registraram (o Netlify mostra os
registros DNS que você precisa apontar no painel do registrador do
domínio).

**GitHub Pages** — se preferir algo versionado, suba a pasta pra um
repositório no GitHub, ative o GitHub Pages nas configurações do
repositório e depois configure o domínio customizado do mesmo jeito
(GitHub Pages também aceita domínio próprio).

Qualquer uma dessas opções é gratuita e não exige banco de dados nem
backend — é exatamente o que esse site precisa. Lembre de configurar o
`urutaudoom.com.br` pra redirecionar pro `.com` (mencionado na seção de
SEO acima), senão os dois domínios vão abrir o mesmo site sem redirecionar
um pro outro.

## Imagens otimizadas

A foto da banda, o fundo do hero e o logo são servidos em WebP, em
vários tamanhos (`srcset`), com JPEG/PNG como fallback pra navegadores
antigos. Os arquivos originais (`banda.jpg`, `ilustracao-hero.jpg`,
`logo.png`) ficam em `assets/` como matriz; o `logo.png` ainda é usado
no favicon e nos dados estruturados.

Se trocar alguma dessas imagens, gere de novo as versões
`-480`, `-800`, `-1200` (banda), `-1200`, `-1600`, `-2400` (hero) e
`-160`, `-320`, `-640`, `-1120` (logo), em `.webp` e no formato
original, mantendo os mesmos nomes.

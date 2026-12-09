/*
  AGENDA DE SHOWS — ÜRÜTAÜ
  =========================
  Edite esta lista pra manter a agenda atualizada. Não precisa mexer em
  mais nenhum arquivo do site.

  Campos de cada show:
    data       -> formato "AAAA-MM-DD" (usado pra ordenar e decidir se é
                  "próximo" ou "passado" automaticamente)
    evento     -> opcional, nome do evento
    cidade     -> ex: "São Paulo - SP"
    local      -> nome da casa de show
    bairro     -> opcional, deixe "" se não quiser mostrar
    ingresso   -> opcional, link de venda de ingresso. Deixe "" se não tiver
    video      -> opcional, link de um vídeo do show (aparece como "assistir")
    flyer      -> opcional, link do flyer do evento
    observacao -> opcional, qualquer nota extra (ex: "com Mávra e Kvlto")

  Pra adicionar um show novo, copie um bloco { ... } inteiro, cole antes
  ou depois de outro (a ordem no arquivo não importa, o site ordena
  sozinho) e preencha os campos.
*/

const SHOWS = [
  {
    data: "2026-12-20",
    evento: "Festival de Bandas Autorais",
    cidade: "São Paulo - SP",
    local: "Rua Coronel Joviniano Brandão, 558",
    bairro: "Mooca",
    ingresso: "",
    video: "",
    flyer: "/assets/flyers/2026-12-20-festival-bandas-autorais.jpg",
    observacao: "Entrada free · das 11h às 21h · com Le Passagem, Mestruction e Ancestor",
    maps: "https://www.google.com/maps/search/?api=1&query=Rua+Coronel+Joviniano+Brand%C3%A3o%2C+558+-+Mooca%2C+S%C3%A3o+Paulo+-+SP"
  },
  {
    data: "2026-11-01",
    evento: "Selene Sabbath II",
    cidade: "São Paulo - SP",
    local: "Sodom Bar",
    bairro: "Centro histórico",
    ingresso: "",
    video: "",
    flyer: "https://shows.undershows.com.br/artist/urutau/",
    observacao: "Selene Sabbath II · Rua Dr. Falcão Filho, 87 · a partir das 16h · com Prophetic Age, Evil Sense e Língua Sacra",
    maps: "https://maps.app.goo.gl/Jp5ogxLZzvSQtnhK9"
  },

  {
    data: "2026-04-18",
    cidade: "Santo André - SP",
    local: "Black Bird Rock & Beer",
    bairro: "",
    ingresso: "",
    video: "",
    observacao: "",
    maps: ""
  },
  {
    data: "2025-04-29",
    cidade: "Várzea Paulista - SP",
    local: "Bar'phomet",
    bairro: "",
    ingresso: "",
    video: "",
    observacao: "",
    maps: ""
  },
  {
    data: "2025-05-24",
    cidade: "São Caetano do Sul - SP",
    local: "Necrópole Hall",
    bairro: "",
    ingresso: "",
    video: "",
    observacao: "",
    maps: ""
  },
  {
    data: "2025-01-19",
    cidade: "São Paulo - SP",
    local: "La Iglesia",
    bairro: "Pinheiros",
    ingresso: "",
    video: "https://youtu.be/9fpSO8ucZFU",
    observacao: "Show de estreia da banda",
    maps: ""
  }
];

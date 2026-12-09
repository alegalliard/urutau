(function () {
  "use strict";

  var requested = new URLSearchParams(window.location.search).get("lang");
  var language = requested === "en" || requested === "es" ? requested : "pt-BR";

  var translations = {
    "pt-BR": {
      newTab: "(abre em nova aba)"
    },
    en: {
      title: "Ürütaü — Links",
      description: "All official Ürütaü links: where to buy the Transmutação CD, listen to the band and follow its social media.",
      ogDescription: "All official band links: labels, stores, partners and social media.",
      skip: "Skip to content", heading: "Ürütaü — Official links",
      homeLabel: "Back to the Ürütaü website",
      logoAlt: "Logo of Urutau, a Brazilian horror doom metal band from São Paulo, featuring the band’s name in stylized lettering.",
      langsLabel: "Page language",
      nextShow: "Next show", nextShowMore: "See details in the schedule",
      listen: "Listen", spotifyFeatured: "Listen to Transmutação on Spotify",
      stores: "Buy the EP", storesDescription: "Buy the Transmutação EP digitally on Bandcamp. The CD is sold in Brazil only.",
      bandcampStore: "Bandcamp: Transmutação (digital album)",
      social: "Follow the band", socialDescription: "Follow the band's social media to keep up with the latest news",
      contact: "Contact", contactDescription: "For shows, interviews or partnerships:",
      press: "In the press", review: "Whiplash review (Portuguese) - by Marcelo Rissi",
      interviewPaim: "Interview on Alessandra Paim's blog (Portuguese)",
      reviewColeciona: "Coleciona Rock review (Portuguese) - by Reinaldo Hilário",
      reviewLuciferRex: "Lucifer Rex review (Portuguese) - by Alan Luvarth",
      partners: "Partners", partnersDescription: "Labels, stores and channels supporting the Brazilian underground",
      back: "← Back to the website", credit: "Website by Ale Souza -",
      newTab: "(opens in a new tab)"
    },
    es: {
      title: "Ürütaü — Enlaces",
      description: "Todos los enlaces oficiales de Ürütaü: dónde comprar el CD Transmutação, escuchar a la banda y seguir sus redes sociales.",
      ogDescription: "Todos los enlaces oficiales de la banda: sellos, tiendas, socios y redes sociales.",
      skip: "Saltar al contenido", heading: "Ürütaü — Enlaces oficiales",
      homeLabel: "Volver al sitio web de Ürütaü",
      logoAlt: "Logotipo de Urutau, banda brasileña de horror doom metal de São Paulo, con el nombre de la banda en letras estilizadas.",
      langsLabel: "Idioma de la página",
      nextShow: "Próximo show", nextShowMore: "Ver detalles en la agenda",
      listen: "Escucha", spotifyFeatured: "Escucha Transmutação en Spotify",
      stores: "Compra el EP", storesDescription: "Compra el EP Transmutação en digital en Bandcamp. El CD se vende solo en Brasil.",
      bandcampStore: "Bandcamp: Transmutação (álbum digital)",
      social: "Sigue a la banda", socialDescription: "Sigue las redes sociales de la banda para estar al tanto de las novedades",
      contact: "Contacto", contactDescription: "Para shows, entrevistas o colaboraciones:",
      press: "En la prensa", review: "Reseña en Whiplash (en portugués) - por Marcelo Rissi",
      interviewPaim: "Entrevista en el blog de Alessandra Paim (en portugués)",
      reviewColeciona: "Reseña en Coleciona Rock (en portugués) - por Reinaldo Hilário",
      reviewLuciferRex: "Reseña en Lucifer Rex (en portugués) - por Alan Luvarth",
      partners: "Socios", partnersDescription: "Sellos, tiendas y canales que apoyan el underground brasileño",
      back: "← Volver al sitio", credit: "Sitio web creado por Ale Souza -",
      newTab: "(se abre en una pestaña nueva)"
    }
  };
  var text = translations[language];
  var homePath = language === "pt-BR" ? "/" : "/" + language + "/";

  function applyLanguage() {
    document.documentElement.lang = language;
    var year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();

    // Idioma atual no seletor.
    document.querySelectorAll("[data-lang-link]").forEach(function (link) {
      if (link.dataset.langLink === language) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });

    // O HTML em português é também a alternativa quando JavaScript está desativado.
    if (language === "pt-BR") return;
    [
      ["data-i18n", null],
      ["data-i18n-content", "content"],
      ["data-i18n-aria-label", "aria-label"],
      ["data-i18n-alt", "alt"]
    ].forEach(function (binding) {
      document.querySelectorAll("[" + binding[0] + "]").forEach(function (element) {
        var value = text[element.getAttribute(binding[0])];
        if (typeof value !== "string") return;
        if (binding[1]) element.setAttribute(binding[1], value);
        else element.textContent = value;
      });
    });
    document.querySelectorAll("[data-home-link]").forEach(function (link) {
      link.setAttribute("href", homePath);
    });
    // Itens só pra inglês/espanhol (ex.: compra digital no Bandcamp).
    document.querySelectorAll("[data-only-lang]").forEach(function (item) {
      item.hidden = item.dataset.onlyLang.split(" ").indexOf(language) === -1;
    });
    var pageUrl = "https://urutaudoom.com/links/?lang=" + language;
    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = pageUrl;
    var ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.content = pageUrl;
    var locale = document.querySelector('meta[property="og:locale"]');
    if (locale) locale.content = language === "en" ? "en_US" : "es_ES";
  }

  /* Aviso para leitor de tela em todo link que abre em nova aba (WCAG 3.2.5).
     Assim, ao adicionar um link novo no HTML, não é preciso escrever o aviso. */
  function announceNewTabs() {
    document.querySelectorAll('a[target="_blank"]').forEach(function (link) {
      if (link.querySelector(".sr-only[data-new-tab]")) return;
      var note = document.createElement("span");
      note.className = "sr-only";
      note.setAttribute("data-new-tab", "");
      note.textContent = text.newTab;
      var arrow = link.querySelector(".arrow");
      link.insertBefore(note, arrow);
    });
  }

  /* Próximo show, a partir de data/shows.js. */
  function renderNextShow() {
    var section = document.getElementById("next-show");
    if (!section || typeof SHOWS === "undefined") return;
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var next = SHOWS.map(function (show) {
      var parts = show.data.split("-").map(Number);
      return { show: show, date: new Date(parts[0], parts[1] - 1, parts[2]) };
    }).filter(function (item) { return item.date >= today; })
      .sort(function (a, b) { return a.date - b.date; })[0];
    if (!next) return;

    var show = next.show;
    var dateText = new Intl.DateTimeFormat(language, { day: "numeric", month: "long", year: "numeric" }).format(next.date);
    var name = show.evento || show.local;
    var place = [show.evento ? show.local : "", show.bairro, show.cidade].filter(Boolean).join(" · ");

    document.getElementById("next-show-date").textContent = dateText;
    document.getElementById("next-show-name").textContent = name;
    document.getElementById("next-show-place").textContent = place;
    var link = document.getElementById("next-show-link");
    link.href = homePath + (language === "pt-BR" ? "#agenda" : "#shows");
    section.hidden = false;
  }

  applyLanguage();
  announceNewTabs();
  renderNextShow();

  /* Analytics: cliques nos links da página (evento "cta_click"). */
  document.addEventListener("click", function (event) {
    var link = event.target.closest && event.target.closest("a[data-cta], a[href^='http']");
    if (!link || typeof window.gtag !== "function") return;
    window.gtag("event", "cta_click", {
      cta_destino: link.dataset.cta || link.hostname,
      cta_local: "links",
      idioma: document.documentElement.lang,
      link_url: link.href
    });
  });
})();

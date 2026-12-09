(function () {
  "use strict";

  /* ---------- nav: fundo sólido ao rolar + menu mobile ---------- */
  var nav = document.getElementById("nav");
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");

  window.addEventListener("scroll", function () {
    nav.classList.toggle("scrolled", window.scrollY > 40);
  }, { passive: true });

  // Mantém o foco visível quando a navegação fixa cobre o elemento.
  // Só age na navegação por teclado (:focus-visible) e ignora o <main>:
  // como ele tem tabindex="-1", um clique em qualquer texto o focava e a
  // página rolava de volta para o topo.
  function isKeyboardFocus(el) {
    try { return el.matches(":focus-visible"); } catch (e) { return true; }
  }

  document.addEventListener("focusin", function (event) {
    var target = event.target;
    if (!nav || nav.contains(target) || target.closest(".skip-link")) return;
    if (target.id === "main-content" || !isKeyboardFocus(target)) return;
    var bounds = target.getBoundingClientRect();
    var safeTop = nav.getBoundingClientRect().bottom + 12;
    if (bounds.top < safeTop) {
      window.scrollBy({ top: bounds.top - safeTop, behavior: "instant" });
    }
  });

  if (toggle && links) {
    var mobileMenu = window.matchMedia("(max-width: 720px)");

    function setMenuOpen(open, returnFocus) {
      if (returnFocus) toggle.focus();
      links.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      links.inert = mobileMenu.matches && !open;
    }

    function syncMenuViewport() {
      var focusInLinks = links.contains(document.activeElement);
      var focusOnToggle = document.activeElement === toggle;
      setMenuOpen(false, mobileMenu.matches && focusInLinks);
      if (!mobileMenu.matches && focusOnToggle) {
        var firstLink = links.querySelector("a");
        if (firstLink) firstLink.focus();
      }
    }

    toggle.addEventListener("click", function () {
      setMenuOpen(!links.classList.contains("open"), false);
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        if (mobileMenu.matches) {
          setMenuOpen(false, links.contains(document.activeElement));
        }
      });
    });

    document.addEventListener("click", function (event) {
      if (mobileMenu.matches && links.classList.contains("open") &&
          !links.contains(event.target) && !toggle.contains(event.target)) {
        setMenuOpen(false, links.contains(document.activeElement));
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && mobileMenu.matches &&
          links.classList.contains("open")) {
        event.preventDefault();
        setMenuOpen(false, true);
      }
    });

    mobileMenu.addEventListener("change", syncMenuViewport);
    syncMenuViewport();
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Analytics: cliques nos botões de ação ----------
     Todo link com data-cta envia o evento "cta_click" ao Google Analytics,
     com o destino (spotify, youtube, bandcamp, loja-cd...), o lugar da
     página (topo, menu, discografia...) e o idioma. */
  document.addEventListener("click", function (event) {
    var link = event.target.closest && event.target.closest("a[data-cta]");
    if (!link || typeof window.gtag !== "function") return;
    window.gtag("event", "cta_click", {
      cta_destino: link.dataset.cta,
      cta_local: link.dataset.ctaLocal || "",
      idioma: document.documentElement.lang,
      link_url: link.href
    });
  });

  /* ---------- avisos com prazo (ex.: lançamento no Spotify) ----------
     Elementos com data-ate="AAAA-MM-DD" somem a partir dessa data. */
  (function () {
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    document.querySelectorAll("[data-ate]").forEach(function (el) {
      var p = el.dataset.ate.split("-").map(Number);
      if (today >= new Date(p[0], p[1] - 1, p[2])) el.hidden = true;
    });
  })();

  /* ---------- rodapé: ano automático ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- agenda: monta a partir de SHOWS (data/shows.js) ---------- */
  var language = document.documentElement.lang.split("-")[0];
  var es = language === "es";
  var en = language === "en";
  var MESES = es
    ? ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"]
    : en ? ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"]
    : ["JAN","FEV","MAR","ABR","MAI","JUN","JUL","AGO","SET","OUT","NOV","DEZ"];
  var agendaText = es ? {
    empty: "No hay conciertos confirmados por el momento. Sigue las redes sociales de la banda.",
    pastEmpty: "Aún no hay conciertos anteriores registrados.",
    tickets: "Entradas", watch: "Ver", next: "Próximo concierto", map: "Abrir mapa"
  } : en ? {
    empty: "No shows confirmed at the moment. Keep an eye on the band's social media.",
    pastEmpty: "No past shows recorded yet.",
    tickets: "Tickets", watch: "Watch", next: "Next show", map: "Open map"
  } : {
    empty: "Nenhum show confirmado no momento. Fique de olho nas redes sociais da banda.",
    pastEmpty: "Nenhum show anterior registrado ainda.",
    tickets: "Ingressos", watch: "Assistir", next: "Próximo show", map: "Abrir mapa"
  };

  var agendaLabels = es ? {
    tickets: "Entradas para {event} — {date}", watch: "Ver el concierto en {event} — {date}",
    map: "Abrir mapa de {venue}", flyer: "Flyer de {event} — {date}"
  } : en ? {
    tickets: "Tickets for {event} — {date}", watch: "Watch the show at {event} — {date}",
    map: "Open map for {venue}", flyer: "Flyer for {event} — {date}"
  } : {
    tickets: "Ingressos para {event} — {date}", watch: "Assistir ao show em {event} — {date}",
    map: "Abrir mapa de {venue}", flyer: "Flyer de {event} — {date}"
  };

  function agendaLinkLabel(action, show) {
    var date = parseData(show.data).toLocaleDateString(es ? "es" : en ? "en-US" : "pt-BR", {
      day: "numeric", month: "long", year: "numeric"
    });
    var values = { event: show.evento || show.local, venue: show.local, date: date };
    var label = agendaLabels[action].replace(/\{(event|venue|date)\}/g, function (_, key) {
      return values[key];
    });
    // Os nomes dos locais podem conter aspas e outros caracteres de HTML.
    return label.replace(/&/g, "&amp;").replace(/"/g, "&quot;")
      .replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function parseData(str) {
    // "AAAA-MM-DD" -> Date local (evita bug de fuso do new Date("AAAA-MM-DD"))
    var partes = str.split("-").map(Number);
    return new Date(partes[0], partes[1] - 1, partes[2]);
  }

  function formatarDataLonga(d) {
    return d.getDate() + " de " + [
      "janeiro","fevereiro","março","abril","maio","junho",
      "julho","agosto","setembro","outubro","novembro","dezembro"
    ][d.getMonth()] + " de " + d.getFullYear();
  }

  function renderAgenda() {
    var proximoEl = document.getElementById("agendaProximo");
    var passadosEl = document.getElementById("agendaPassados");
    if (!proximoEl || !passadosEl || typeof SHOWS === "undefined") return;

    var hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    var comData = SHOWS.map(function (s) {
      return Object.assign({}, s, { _data: parseData(s.data) });
    });

    var futuros = comData.filter(function (s) { return s._data >= hoje; })
      .sort(function (a, b) { return a._data - b._data; });
    var passados = comData.filter(function (s) { return s._data < hoje; })
      .sort(function (a, b) { return b._data - a._data; });

    // ---- próximo show em destaque ----
    if (futuros.length === 0) {
      proximoEl.innerHTML = '<p class="agenda__empty">' + agendaText.empty + '</p>';
    } else {
      var next = futuros[0];
      var d = next._data;
      var local = next.bairro ? (next.local + " — " + next.bairro) : next.local;

      var linksHtml = "";
      if (next.ingresso) {
        linksHtml += '<a class="btn" href="' + next.ingresso + '" aria-label="' + agendaLinkLabel("tickets", next) + '" target="_blank" rel="noopener">' + agendaText.tickets + '</a>';
      }
      if (next.video) {
        linksHtml += '<a class="btn btn--ghost" href="' + next.video + '" aria-label="' + agendaLinkLabel("watch", next) + '" target="_blank" rel="noopener">' + agendaText.watch + '</a>';
      }

      proximoEl.innerHTML =
        '<div class="agenda__next">' +
          '<div class="agenda__date">' +
            '<span class="day">' + String(d.getDate()).padStart(2, "0") + '</span>' +
            '<span class="mon">' + MESES[d.getMonth()] + '</span>' +
            '<span class="yr">' + d.getFullYear() + '</span>' +
          '</div>' +
          '<div class="agenda__info">' +
            '<span class="eyebrow">' + agendaText.next + '</span>' +
            '<h3 class="agenda__local">' + local + '</h3>' +
            '<p class="agenda__cidade">' + next.cidade + (next.observacao ? " · " + next.observacao : "") + '</p>' +
            ((next.maps || next.flyer) ? '<div class="btn-row">' +
              (next.maps ? '<a href="' + next.maps + '" aria-label="' + agendaLinkLabel("map", next) + '">' + agendaText.map + '</a>' : '') +
              (next.flyer ? '<a href="' + next.flyer + '" aria-label="' + agendaLinkLabel("flyer", next) + '" target="_blank" rel="noopener">Flyer</a>' : '') +
            '</div>' : '') +
          '</div>' +
          (linksHtml ? '<div class="btn-row">' + linksHtml + '</div>' : '') +
          
        '</div>';

      // se houver mais de um show futuro, lista os demais logo abaixo
      if (futuros.length > 1) {
        var extras = futuros.slice(1).map(rowHTML).join("");
        proximoEl.innerHTML += '<ul class="agenda__list" style="margin-top:1.5rem;">' + extras + '</ul>';
      }
    }

    // ---- shows anteriores ----
    if (passados.length === 0) {
      passadosEl.innerHTML = '<li class="agenda__empty">' + agendaText.pastEmpty + '</li>';
    } else {
      passadosEl.innerHTML = passados.map(rowHTML).join("");
    }

    function rowHTML(s) {
      var d = s._data;
      var local = s.bairro ? (s.local + " — " + s.bairro) : s.local;
      var extra = s.video
        ? '<a href="' + s.video + '" aria-label="' + agendaLinkLabel("watch", s) + '" target="_blank" rel="noopener">' + agendaText.watch + '</a>'
        : (s.ingresso ? '<a href="' + s.ingresso + '" aria-label="' + agendaLinkLabel("tickets", s) + '" target="_blank" rel="noopener">' + agendaText.tickets + '</a>' : "");
      return (
        '<li class="agenda__row">' +
          '<time datetime="' + s.data + '">' + String(d.getDate()).padStart(2, "0") + " " + MESES[d.getMonth()] + " " + d.getFullYear() + '</time>' +
          '<div><span class="row-local">' + local + '</span><span class="row-cidade">' + s.cidade + (s.observacao ? " · " + s.observacao : "") + '</span></div>' +
          extra +
        '</li>'
      );
    }
  }

  renderAgenda();
})();

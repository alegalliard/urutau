/* =========================================================
   Apoie: Pix com QR Code e "Copia e Cola", gerados no navegador
   ---------------------------------------------------------
   Monta o código Pix estático (padrão BR Code do Banco Central,
   formato EMV com CRC16) a partir dos dados do elemento #apoioPix:
     data-pix-chave   chave Pix
     data-pix-nome    nome do recebedor (como aparece no banco)
     data-pix-cidade  cidade do recebedor
   Para trocar a chave, o nome ou a cidade, edite só esses atributos
   no HTML das três línguas (index.html, en/ e es/).
   O desenho do QR Code usa a biblioteca qrcode-generator (MIT),
   salva em js/vendor/qrcode-generator.js.
   ========================================================= */
(function () {
  "use strict";

  var card = document.getElementById("apoioPix");
  if (!card) return;

  var lang = (document.documentElement.lang || "pt").split("-")[0];
  var TEXTOS = {
    pt: {
      livre: "Valor livre: você digita o valor no app do banco.",
      valor: "Valor: R$ {v}.",
      qrLivre: "QR Code Pix para apoiar a Ürütaü, com valor livre",
      qrValor: "QR Code Pix para apoiar a Ürütaü, no valor de R$ {v}",
      erro: "Digite um valor válido, por exemplo 15,00. Enquanto isso, o QR Code fica com valor livre.",
      codigoCopiado: "Código Pix copiado. Cole na opção Pix Copia e Cola do app do seu banco.",
      chaveCopiada: "Chave Pix copiada.",
      falhou: "Não foi possível copiar. Abra “Ver o código Pix Copia e Cola” e copie o texto.",
      semQr: "Não foi possível desenhar o QR Code. Use o código Copia e Cola ou a chave Pix."
    },
    en: {
      livre: "Open amount: you type the amount in your bank app.",
      valor: "Amount: R$ {v}.",
      qrLivre: "Pix QR code to support Ürütaü, open amount",
      qrValor: "Pix QR code to support Ürütaü, amount R$ {v}",
      erro: "Type a valid amount, for example 15.00. Until then, the QR code uses an open amount.",
      codigoCopiado: "Pix code copied. Paste it into the Pix Copia e Cola option of your bank app.",
      chaveCopiada: "Pix key copied.",
      falhou: "Could not copy. Open “Show the Pix Copia e Cola code” and copy the text.",
      semQr: "Could not draw the QR code. Use the Copia e Cola code or the Pix key."
    },
    es: {
      livre: "Monto libre: escribes el monto en la app del banco.",
      valor: "Monto: R$ {v}.",
      qrLivre: "Código QR Pix para apoyar a Ürütaü, con monto libre",
      qrValor: "Código QR Pix para apoyar a Ürütaü, por R$ {v}",
      erro: "Escribe un monto válido, por ejemplo 15,00. Mientras tanto, el código QR queda con monto libre.",
      codigoCopiado: "Código Pix copiado. Pégalo en la opción Pix Copia e Cola de la app de tu banco.",
      chaveCopiada: "Clave Pix copiada.",
      falhou: "No se pudo copiar. Abre “Ver el código Pix Copia e Cola” y copia el texto.",
      semQr: "No se pudo dibujar el código QR. Usa el código Copia e Cola o la clave Pix."
    }
  };
  var t = TEXTOS[lang] || TEXTOS.pt;

  var chave = card.dataset.pixChave;
  var nome = card.dataset.pixNome;
  var cidade = card.dataset.pixCidade;

  var radios = card.querySelectorAll("input[name='apoioValor']");
  var outro = document.getElementById("apoioOutroValor");
  var erro = document.getElementById("apoioOutroErro");
  var qrBox = document.getElementById("apoioQr");
  var legenda = document.getElementById("apoioQrLegenda");
  var aviso = document.getElementById("apoioAviso");
  var btnCodigo = document.getElementById("apoioCopiarCodigo");
  var btnChave = document.getElementById("apoioCopiarChave");
  var codigoTexto = document.getElementById("apoioCodigoTexto");

  /* ---------- BR Code (Pix estático) ---------- */

  // Remove acentos e caracteres fora do padrão, e corta no tamanho máximo.
  function limpar(texto, max) {
    return String(texto || "")
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Za-z0-9 .\-]/g, "")
      .trim()
      .slice(0, max);
  }

  function campo(id, valor) {
    var tamanho = String(valor.length);
    return id + (tamanho.length < 2 ? "0" + tamanho : tamanho) + valor;
  }

  // CRC16-CCITT (polinômio 0x1021, início 0xFFFF), exigido pelo Pix.
  function crc16(texto) {
    var crc = 0xffff;
    for (var i = 0; i < texto.length; i++) {
      crc ^= texto.charCodeAt(i) << 8;
      for (var b = 0; b < 8; b++) {
        crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
        crc &= 0xffff;
      }
    }
    return ("0000" + crc.toString(16).toUpperCase()).slice(-4);
  }

  function montarPix(valor) {
    var conta = campo("00", "br.gov.bcb.pix") + campo("01", chave);
    var payload =
      campo("00", "01") +
      campo("26", conta) +
      campo("52", "0000") +
      campo("53", "986") +
      (valor ? campo("54", valor) : "") +
      campo("58", "BR") +
      campo("59", limpar(nome, 25)) +
      campo("60", limpar(cidade, 15)) +
      campo("62", campo("05", "***")) +
      "6304";
    return payload + crc16(payload);
  }

  /* ---------- valor escolhido ---------- */

  // Aceita "15", "15,5", "15,50", "15.50", "1.234,56" e "1,234.56".
  function lerValor(texto) {
    var limpo = texto.replace(/\s|R\$/gi, "");
    if (!limpo) return "";
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(limpo)) limpo = limpo.replace(/\./g, "");
    else if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(limpo)) limpo = limpo.replace(/,/g, "");
    limpo = limpo.replace(",", ".");
    if (!/^\d+(\.\d{1,2})?$/.test(limpo)) return null;
    var numero = parseFloat(limpo);
    if (!(numero >= 0.01) || numero > 99999) return null;
    return numero.toFixed(2);
  }

  function formatarReal(valor) {
    var partes = valor.split(".");
    return lang === "en" ? valor : partes[0] + "," + partes[1];
  }

  function valorAtual() {
    if (outro.value.trim()) {
      var lido = lerValor(outro.value);
      return lido === null ? { invalido: true, valor: "" } : { valor: lido };
    }
    var marcado = card.querySelector("input[name='apoioValor']:checked");
    return { valor: marcado ? marcado.value : "" };
  }

  /* ---------- QR Code ---------- */

  var svgNS = "http://www.w3.org/2000/svg";

  function desenharQr(texto, rotulo) {
    qrBox.textContent = "";
    if (typeof window.qrcode !== "function") {
      qrBox.textContent = t.semQr;
      return;
    }
    var qr = window.qrcode(0, "M");
    qr.addData(texto);
    qr.make();
    var n = qr.getModuleCount();
    var margem = 4;
    var total = n + margem * 2;
    var d = "";
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (qr.isDark(r, c)) d += "M" + (c + margem) + " " + (r + margem) + "h1v1h-1z";
      }
    }
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 " + total + " " + total);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", rotulo);
    svg.setAttribute("shape-rendering", "crispEdges");
    var fundo = document.createElementNS(svgNS, "rect");
    fundo.setAttribute("width", total);
    fundo.setAttribute("height", total);
    fundo.setAttribute("class", "apoio__qr-fundo");
    var modulos = document.createElementNS(svgNS, "path");
    modulos.setAttribute("d", d);
    modulos.setAttribute("class", "apoio__qr-modulos");
    svg.appendChild(fundo);
    svg.appendChild(modulos);
    qrBox.appendChild(svg);
  }

  var codigoAtual = "";

  function atualizar() {
    var escolha = valorAtual();
    var invalido = !!escolha.invalido;
    outro.setAttribute("aria-invalid", invalido ? "true" : "false");
    erro.textContent = invalido ? t.erro : "";

    var valor = escolha.valor;
    codigoAtual = montarPix(valor);
    codigoTexto.value = codigoAtual;
    btnCodigo.disabled = false;

    var real = valor ? formatarReal(valor) : "";
    legenda.textContent = valor ? t.valor.replace("{v}", real) : t.livre;
    desenharQr(codigoAtual, valor ? t.qrValor.replace("{v}", real) : t.qrLivre);
  }

  radios.forEach(function (radio) {
    radio.addEventListener("change", function () {
      outro.value = "";
      atualizar();
    });
  });

  outro.addEventListener("input", function () {
    // Ao digitar outro valor, nenhum botão de valor fica marcado;
    // se o campo for apagado, volta para "Livre".
    var temTexto = !!outro.value.trim();
    radios.forEach(function (radio) {
      radio.checked = !temTexto && radio.value === "";
    });
    atualizar();
  });

  /* ---------- copiar ---------- */

  function avisar(texto) {
    // limpa antes para o leitor de tela repetir o aviso a cada cópia
    aviso.textContent = "";
    window.setTimeout(function () { aviso.textContent = texto; }, 60);
  }

  function copiarAntigo(texto) {
    var area = document.createElement("textarea");
    area.value = texto;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  function copiar(texto, mensagem, tipo, botao) {
    function deuCerto() {
      avisar(mensagem);
      if (typeof window.gtag === "function") {
        window.gtag("event", "pix_copiado", { tipo: tipo, idioma: document.documentElement.lang });
      }
    }
    function falhou() {
      if (copiarAntigo(texto)) { deuCerto(); return; }
      avisar(t.falhou);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(texto).then(deuCerto, falhou);
    } else {
      falhou();
    }
    if (botao) botao.focus();
  }

  btnCodigo.addEventListener("click", function () {
    copiar(codigoAtual, t.codigoCopiado, "codigo", btnCodigo);
  });
  btnChave.addEventListener("click", function () {
    copiar(chave, t.chaveCopiada, "chave", btnChave);
  });

  atualizar();
})();

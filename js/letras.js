/* Página de letras: o botão "Voltar para o início" só aparece depois que
   a pessoa rola a página. Sem JavaScript, ele fica sempre visível. */
(function () {
  "use strict";

  var botao = document.getElementById("voltarTopo");
  if (!botao) return;

  function atualizar() {
    botao.classList.toggle("is-hidden", window.scrollY < 300);
  }

  window.addEventListener("scroll", atualizar, { passive: true });
  atualizar();
})();

(function () {
  "use strict";
  var S = window.SITE || {};
  var E = S.empresa || {};

  function pegar(obj, caminho) {
    return caminho.split(".").reduce(function (o, k) { return o && o[k] !== undefined ? o[k] : ""; }, obj);
  }

  document.querySelectorAll("[data-site]").forEach(function (node) {
    var v = pegar(S, node.getAttribute("data-site"));
    if (v) node.textContent = v;
    else if (node.hasAttribute("data-fallback")) node.textContent = node.getAttribute("data-fallback");
    else node.hidden = true;
  });

  if (S.nome) {
    var inicial = document.querySelector("[data-marca-inicial]");
    if (inicial) inicial.textContent = S.nome.trim().charAt(0).toUpperCase();
    var titulo = document.querySelector("[data-titulo]");
    if (titulo) document.title = titulo.getAttribute("data-titulo") + " – " + S.nome;
  }

  // Identificação do fornecedor (Decreto 7.962/2013)
  var nome = E.razaoSocial || E.nomeFantasia || S.nome || "A loja";
  var partes = [nome];
  if (E.cnpj) partes.push("inscrita no CNPJ sob o nº " + E.cnpj);
  else if (E.cpf) partes.push("inscrito(a) no CPF sob o nº " + E.cpf);
  if (S.endereco) partes.push("com endereço em " + S.endereco);
  document.querySelectorAll("[data-identificacao]").forEach(function (n) { n.textContent = partes.join(", "); });

  // Canais de atendimento
  var canais = [];
  if (S.whatsapp) canais.push("WhatsApp");
  if (S.email) canais.push("e-mail " + S.email);
  document.querySelectorAll("[data-canais]").forEach(function (n) {
    n.textContent = canais.length ? canais.join(" ou ") : "os canais de atendimento informados nesta loja";
  });
  document.querySelectorAll("[data-contato-dados]").forEach(function (n) {
    n.textContent = E.encarregadoDados || (S.email ? S.email : (S.whatsapp ? "pelo WhatsApp da loja" : "pelos canais de atendimento da loja"));
  });

  var ano = document.getElementById("ano");
  if (ano) ano.textContent = new Date().getFullYear();
})();

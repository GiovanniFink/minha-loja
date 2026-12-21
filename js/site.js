(function () {
  "use strict";

  var S = window.SITE || {};
  var CHAVE = "loja-carrinho-v1";
  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Utilidades ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined && texto !== null) e.textContent = texto;
    return e;
  }
  function pegar(obj, caminho) {
    return caminho.split(".").reduce(function (o, k) { return o && o[k] !== undefined ? o[k] : ""; }, obj);
  }
  var moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  function reais(n) { return moeda.format(n); }
  function soDigitos(s) { return String(s || "").replace(/\D/g, ""); }
  function linkWhats(texto) {
    var n = soDigitos(S.whatsapp);
    if (!n) return "";
    return "https://wa.me/" + n + "?text=" + encodeURIComponent(texto);
  }
  function esconderSeVazio(node, valor) {
    if (!valor) node.hidden = true;
  }

  /* ---------- Textos vindos do config.js ---------- */
  document.querySelectorAll("[data-site]").forEach(function (node) {
    var v = pegar(S, node.getAttribute("data-site"));
    if (v) node.textContent = v; else node.hidden = true;
  });
  if (S.nome) {
    document.title = S.nome + (S.slogan ? " – " + S.slogan : "");
    var inicial = document.querySelector("[data-marca-inicial]");
    if (inicial) inicial.textContent = S.nome.trim().charAt(0).toUpperCase();
  }
  if (S.descricao) {
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", S.descricao);
  }
  $("ano").textContent = new Date().getFullYear();

  // Botões que abrem o WhatsApp com a mensagem de contato
  var linkContato = linkWhats(S.mensagemContato || "Olá!");
  document.querySelectorAll('[data-whats="contato"]').forEach(function (a) {
    if (linkContato) a.setAttribute("href", linkContato);
    else if (a.id !== "" || a.classList.contains("btn--contorno") || a.classList.contains("btn--claro")) {
      // sem WhatsApp configurado: tenta e-mail; senão esconde
      if (S.email) { a.setAttribute("href", "mailto:" + S.email); a.removeAttribute("target"); }
      else a.hidden = true;
    }
  });
  if (!linkContato && !S.email) {
    var caixa = $("contato");
    if (caixa) caixa.hidden = true;
  }

  /* ---------- Selos do hero ---------- */
  var selos = $("selos");
  (S.beneficios || []).slice(0, 3).forEach(function (b) {
    selos.appendChild(el("li", "", b.titulo));
  });
  esconderSeVazio(selos, selos.children.length);

  /* ---------- Menu mobile ---------- */
  var menu = $("menu");
  var btnMenu = $("abrirMenu");
  function fecharMenu() {
    menu.classList.remove("aberto");
    btnMenu.setAttribute("aria-expanded", "false");
  }
  btnMenu.addEventListener("click", function () {
    var aberto = menu.classList.toggle("aberto");
    btnMenu.setAttribute("aria-expanded", aberto ? "true" : "false");
  });
  menu.addEventListener("click", function (e) { if (e.target.tagName === "A") fecharMenu(); });

  var topo = $("topo");
  function aoRolar() { topo.classList.toggle("rolou", window.scrollY > 8); }
  window.addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  /* ---------- Produtos ---------- */
  var produtos = (S.produtos || []).filter(function (p) { return p && p.id && p.nome; });
  var porId = {};
  produtos.forEach(function (p) { porId[p.id] = p; });

  var categoriaAtiva = "Todos";
  var termo = "";

  function semAcento(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }

  function fotoProduto(p, classeInicial) {
    if (p.imagem) {
      var img = document.createElement("img");
      img.src = p.imagem;
      img.alt = p.nome;
      img.loading = "lazy";
      img.width = 400; img.height = 400;
      return img;
    }
    return el("span", classeInicial, p.nome.trim().charAt(0).toUpperCase());
  }

  function cartaoProduto(p) {
    var art = el("article", "produto reveal");
    var foto = el("div", "produto__foto");
    foto.appendChild(fotoProduto(p, "produto__inicial"));
    if (p.esgotado) foto.appendChild(el("span", "selo selo--cinza", "Esgotado"));
    else if (p.destaque) foto.appendChild(el("span", "selo", "Destaque"));
    art.appendChild(foto);

    var corpo = el("div", "produto__corpo");
    if (p.categoria) corpo.appendChild(el("span", "produto__cat", p.categoria));
    corpo.appendChild(el("h3", "", p.nome));
    if (p.descricao) corpo.appendChild(el("p", "produto__desc", p.descricao));

    var rod = el("div", "produto__rodape");
    var preco = el("div", "preco", reais(p.preco || 0));
    if (p.precoAntigo) preco.insertBefore(el("small", "", reais(p.precoAntigo)), preco.firstChild);
    rod.appendChild(preco);

    var btn = el("button", "btn-add", p.esgotado ? "Indisponível" : "Adicionar");
    btn.type = "button";
    if (p.esgotado) btn.disabled = true;
    else {
      btn.setAttribute("aria-label", "Adicionar " + p.nome + " ao carrinho");
      btn.addEventListener("click", function () { adicionar(p.id); });
    }
    rod.appendChild(btn);
    corpo.appendChild(rod);
    art.appendChild(corpo);
    return art;
  }

  var observador = null;
  if ("IntersectionObserver" in window && !reduzMovimento) {
    observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("visivel"); observador.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
  }
  function observar(raiz) {
    raiz.querySelectorAll(".reveal").forEach(function (n) {
      if (observador) observador.observe(n); else n.classList.add("visivel");
    });
  }

  function desenharProdutos() {
    var grade = $("grade");
    grade.textContent = "";
    var t = semAcento(termo);
    var lista = produtos.filter(function (p) {
      var okCat = categoriaAtiva === "Todos" || p.categoria === categoriaAtiva;
      var okBusca = !t || semAcento(p.nome + " " + (p.descricao || "") + " " + (p.categoria || "")).indexOf(t) !== -1;
      return okCat && okBusca;
    });
    lista.forEach(function (p) { grade.appendChild(cartaoProduto(p)); });
    $("vazio").hidden = lista.length > 0;
    observar(grade);
  }

  function desenharChips() {
    var chips = $("chips");
    var cats = ["Todos"];
    produtos.forEach(function (p) { if (p.categoria && cats.indexOf(p.categoria) === -1) cats.push(p.categoria); });
    if (cats.length <= 2) { chips.hidden = true; return; }
    cats.forEach(function (c) {
      var b = el("button", "chip", c);
      b.type = "button";
      b.setAttribute("aria-pressed", c === categoriaAtiva ? "true" : "false");
      b.addEventListener("click", function () {
        categoriaAtiva = c;
        chips.querySelectorAll(".chip").forEach(function (x) {
          x.setAttribute("aria-pressed", x === b ? "true" : "false");
        });
        desenharProdutos();
      });
      chips.appendChild(b);
    });
  }

  if (!produtos.length) $("produtos").hidden = true;
  desenharChips();
  desenharProdutos();
  $("busca").addEventListener("input", function (e) { termo = e.target.value; desenharProdutos(); });

  /* ---------- Cartões do hero (usam os destaques) ---------- */
  var destaques = produtos.filter(function (p) { return p.destaque; });
  if (destaques.length < 2) destaques = produtos.slice(0, 2);
  [["heroA", destaques[0]], ["heroB", destaques[1]]].forEach(function (par) {
    var alvo = $(par[0]);
    var p = par[1];
    if (!p) { alvo.hidden = true; return; }
    var img = el("div", "mini__img");
    img.appendChild(fotoProduto(p, ""));
    alvo.appendChild(img);
    alvo.appendChild(el("div", "mini__nome", p.nome));
    alvo.appendChild(el("div", "mini__preco", reais(p.preco || 0)));
  });

  /* ---------- Carrinho ---------- */
  var carrinho = {}; // id -> quantidade

  function carregar() {
    try {
      var bruto = window.localStorage.getItem(CHAVE);
      if (!bruto) return;
      var obj = JSON.parse(bruto);
      Object.keys(obj).forEach(function (id) {
        var q = parseInt(obj[id], 10);
        if (porId[id] && !porId[id].esgotado && q > 0) carrinho[id] = Math.min(q, 99);
      });
    } catch (e) { /* sem armazenamento: segue só em memória */ }
  }
  function salvar() {
    try { window.localStorage.setItem(CHAVE, JSON.stringify(carrinho)); } catch (e) { /* ignora */ }
  }

  var toastTimer = null;
  function aviso(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.classList.add("visivel");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("visivel"); }, 1800);
  }

  function totalItens() {
    return Object.keys(carrinho).reduce(function (s, id) { return s + carrinho[id]; }, 0);
  }
  function totalValor() {
    return Object.keys(carrinho).reduce(function (s, id) { return s + carrinho[id] * (porId[id].preco || 0); }, 0);
  }

  function adicionar(id) {
    carrinho[id] = Math.min((carrinho[id] || 0) + 1, 99);
    salvar();
    desenharCarrinho();
    aviso(porId[id].nome + " adicionado");
    var b = $("abrirCarrinho");
    b.classList.remove("pulou");
    void b.offsetWidth;
    b.classList.add("pulou");
  }
  function alterar(id, delta) {
    var nova = (carrinho[id] || 0) + delta;
    if (nova <= 0) delete carrinho[id]; else carrinho[id] = Math.min(nova, 99);
    salvar();
    desenharCarrinho();
  }
  function remover(id) { delete carrinho[id]; salvar(); desenharCarrinho(); }

  function textoPedido() {
    var linhas = [S.mensagemPedido || "Olá! Gostaria de fazer este pedido:", ""];
    Object.keys(carrinho).forEach(function (id) {
      var p = porId[id];
      linhas.push(carrinho[id] + "x " + p.nome + " – " + reais(carrinho[id] * (p.preco || 0)));
    });
    linhas.push("", "Total: " + reais(totalValor()));
    var nome = $("nomeCliente").value.trim();
    var obs = $("obsCliente").value.trim();
    if (nome) linhas.push("Nome: " + nome);
    if (obs) linhas.push("Obs.: " + obs);
    return linhas.join("\n");
  }

  function atualizarLinkFinalizar() {
    var a = $("finalizar");
    var url = linkWhats(textoPedido());
    if (url) { a.href = url; a.hidden = false; $("avisoSemWhats").hidden = true; }
    else { a.hidden = true; $("avisoSemWhats").hidden = false; }
  }

  function desenharCarrinho() {
    var ids = Object.keys(carrinho);
    var lista = $("itens");
    lista.textContent = "";

    var n = totalItens();
    var contador = $("contadorCarrinho");
    contador.textContent = n;
    contador.hidden = n === 0;
    $("abrirCarrinho").setAttribute("aria-label", n ? "Abrir carrinho, " + n + (n === 1 ? " item" : " itens") : "Abrir carrinho");

    $("carrinhoVazio").hidden = ids.length > 0;
    $("carrinhoPe").hidden = ids.length === 0;

    ids.forEach(function (id) {
      var p = porId[id];
      var li = el("li", "item");
      var foto = el("div", "item__foto");
      foto.appendChild(fotoProduto(p, ""));
      li.appendChild(foto);

      var meio = el("div");
      meio.appendChild(el("div", "item__nome", p.nome));
      meio.appendChild(el("div", "item__preco", reais(p.preco || 0)));
      var qtd = el("div", "qtd");
      var menos = el("button", "", "−"); menos.type = "button"; menos.setAttribute("aria-label", "Diminuir quantidade de " + p.nome);
      var mais = el("button", "", "+"); mais.type = "button"; mais.setAttribute("aria-label", "Aumentar quantidade de " + p.nome);
      menos.addEventListener("click", function () { alterar(id, -1); });
      mais.addEventListener("click", function () { alterar(id, 1); });
      qtd.appendChild(menos); qtd.appendChild(el("span", "", String(carrinho[id]))); qtd.appendChild(mais);
      meio.appendChild(qtd);
      li.appendChild(meio);

      var dir = el("div");
      dir.appendChild(el("div", "item__sub", reais(carrinho[id] * (p.preco || 0))));
      var rem = el("button", "item__rem", "Remover"); rem.type = "button";
      rem.setAttribute("aria-label", "Remover " + p.nome);
      rem.addEventListener("click", function () { remover(id); });
      dir.appendChild(rem);
      li.appendChild(dir);

      lista.appendChild(li);
    });

    $("total").textContent = reais(totalValor());
    atualizarLinkFinalizar();
  }

  /* ---------- Abrir e fechar o carrinho ---------- */
  var painel = $("carrinho");
  var fundo = $("fundo");
  var ultimoFoco = null;

  function abrirCarrinho() {
    ultimoFoco = document.activeElement;
    fundo.hidden = false;
    void fundo.offsetWidth;
    fundo.classList.add("aberto");
    painel.classList.add("aberto");
    painel.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $("fecharCarrinho").focus();
  }
  function fecharCarrinho() {
    fundo.classList.remove("aberto");
    painel.classList.remove("aberto");
    painel.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    setTimeout(function () { if (!painel.classList.contains("aberto")) fundo.hidden = true; }, reduzMovimento ? 0 : 260);
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  }
  $("abrirCarrinho").addEventListener("click", abrirCarrinho);
  $("fecharCarrinho").addEventListener("click", fecharCarrinho);
  fundo.addEventListener("click", fecharCarrinho);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (painel.classList.contains("aberto")) fecharCarrinho();
      else fecharMenu();
    }
    // mantém o foco dentro do carrinho enquanto ele está aberto
    if (e.key === "Tab" && painel.classList.contains("aberto")) {
      var foc = painel.querySelectorAll("button:not([disabled]), a[href], input, textarea");
      var visiveis = Array.prototype.filter.call(foc, function (n) { return n.offsetParent !== null; });
      if (!visiveis.length) return;
      var primeiro = visiveis[0], ultimo = visiveis[visiveis.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
    }
  });
  $("limpar").addEventListener("click", function () { carrinho = {}; salvar(); desenharCarrinho(); });
  $("nomeCliente").addEventListener("input", atualizarLinkFinalizar);
  $("obsCliente").addEventListener("input", atualizarLinkFinalizar);

  carregar();
  desenharCarrinho();

  /* ---------- FAQ ---------- */
  var faq = $("faq");
  (S.faq || []).forEach(function (f) {
    if (!f.pergunta || !f.resposta) return;
    var d = el("details", "reveal");
    d.appendChild(el("summary", "", f.pergunta));
    d.appendChild(el("p", "", f.resposta));
    faq.appendChild(d);
  });
  if (!faq.children.length) $("duvidas").hidden = true;

  /* ---------- Depoimentos ---------- */
  var depos = (S.depoimentos || []).filter(function (d) { return d && d.texto; });
  if (depos.length) {
    $("depoimentos").hidden = false;
    depos.forEach(function (d) {
      var c = el("figure", "depo reveal");
      c.style.margin = "0";
      c.appendChild(el("p", "", "“" + d.texto + "”"));
      if (d.nome) c.appendChild(el("strong", "", d.nome));
      $("listaDepoimentos").appendChild(c);
    });
  }

  /* ---------- Rodapé ---------- */
  var lista = $("rodapeLista");
  function itemRodape(texto, href) {
    var li = el("li");
    if (href) {
      var a = el("a", "", texto); a.href = href;
      if (/^https?:/.test(href)) { a.target = "_blank"; a.rel = "noopener"; }
      li.appendChild(a);
    } else li.textContent = texto;
    lista.appendChild(li);
  }
  if (S.whatsapp) itemRodape("WhatsApp", linkContato);
  if (S.instagram) itemRodape("Instagram", S.instagram);
  if (S.facebook) itemRodape("Facebook", S.facebook);
  if (S.email) itemRodape(S.email, "mailto:" + S.email);
  if (S.endereco) itemRodape(S.endereco);
  if (S.horario) itemRodape(S.horario);
  esconderSeVazio(lista, lista.children.length);

  /* ---------- Entrada das demais seções ---------- */
  observar(document);
})();

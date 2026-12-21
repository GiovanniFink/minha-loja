(function () {
  "use strict";

  var S = window.SITE || {};
  var E = S.empresa || {};
  var PG = S.pagamento || {};
  var FR = S.frete || {};
  var TR = S.trocas || {};
  var CHAVE = "loja-carrinho-v2";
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
  function num(n) { return typeof n === "number" && isFinite(n) ? n : 0; }
  function arred(n) { return Math.round(n * 100) / 100; }
  var moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  function reais(n) { return moeda.format(n); }
  function soDigitos(s) { return String(s || "").replace(/\D/g, ""); }
  function semAcento(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function linkWhats(texto) {
    var n = soDigitos(S.whatsapp);
    if (!n) return "";
    return "https://wa.me/" + n + "?text=" + encodeURIComponent(texto);
  }
  function mascaraCep(v) {
    var d = soDigitos(v).slice(0, 8);
    return d.length > 5 ? d.slice(0, 5) + "-" + d.slice(5) : d;
  }

  /* ---------- Regras de preço, parcelas e avaliações ---------- */
  function precoPix(v) {
    var d = num(PG.pixDesconto);
    return d > 0 ? arred(v * (1 - d / 100)) : null;
  }
  function parcelamento(v) {
    var cfg = PG.parcelas || {};
    var max = Math.floor(num(cfg.max));
    if (max < 2) return null;
    var min = num(cfg.parcelaMinima);
    var n = max;
    while (n > 1 && min > 0 && v / n < min) n--;
    if (n < 2) return null;
    return { n: n, valor: arred(v / n), semJuros: cfg.semJuros === true };
  }
  function textoParcelas(v) {
    var p = parcelamento(v);
    if (!p) return "";
    return p.semJuros ? "ou até " + p.n + "x de " + reais(p.valor) + " sem juros" : "ou em até " + p.n + "x no cartão";
  }
  function resumoAval(p) {
    var lista = (p.avaliacoes || []).filter(function (a) { return a && a.nota >= 1 && a.nota <= 5; });
    if (!lista.length) return null;
    var dist = [0, 0, 0, 0, 0];
    var soma = 0;
    lista.forEach(function (a) { var n = Math.round(a.nota); dist[n - 1]++; soma += a.nota; });
    return { media: soma / lista.length, total: lista.length, dist: dist, lista: lista };
  }
  function estrelas(media) {
    var n = Math.max(0, Math.min(5, Math.round(media)));
    return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);
  }
  function esgotado(p) { return p.esgotado === true || p.estoque === 0; }
  function limiteEstoque(p) { return typeof p.estoque === "number" ? p.estoque : 99; }
  function temVariacoes(p) { return Array.isArray(p.variacoes) && p.variacoes.length > 0; }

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

  // Botões que abrem o WhatsApp (ou e-mail, se não houver WhatsApp)
  var linkContato = linkWhats(S.mensagemContato || "Olá!");
  document.querySelectorAll('[data-whats="contato"]').forEach(function (a) {
    if (linkContato) a.setAttribute("href", linkContato);
    else if (S.email) { a.setAttribute("href", "mailto:" + S.email); a.removeAttribute("target"); }
    else a.hidden = true;
  });
  if (!linkContato && !S.email) $("contato").hidden = true;

  // Aviso para quem edita o site (aparece só no console)
  if (window.console && console.warn && (!(E.cnpj || E.cpf) || !S.endereco)) {
    console.warn("[Loja] Preencha empresa.cnpj (ou cpf), empresa.razaoSocial e endereco em js/config.js: a lei exige esses dados no site.");
  }

  /* ---------- Selos do hero ---------- */
  var selos = $("selos");
  (S.beneficios || []).slice(0, 3).forEach(function (b) { selos.appendChild(el("li", "", b.titulo)); });
  if (!selos.children.length) selos.hidden = true;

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

  /* ---------- Entrada ao rolar ---------- */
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

  /* ---------- Produtos ---------- */
  var produtos = (S.produtos || []).filter(function (p) { return p && p.id && p.nome; });
  var porId = {};
  produtos.forEach(function (p) { porId[p.id] = p; });

  var categoriaAtiva = "Todos";
  var termo = "";
  var ordem = "padrao";
  var soPromocao = false;

  function imagensDe(p) {
    var lista = Array.isArray(p.imagens) ? p.imagens.slice() : [];
    if (p.imagem && lista.indexOf(p.imagem) === -1) lista.unshift(p.imagem);
    return lista.filter(Boolean);
  }
  function fotoProduto(p, classeInicial) {
    var imgs = imagensDe(p);
    if (imgs.length) {
      var img = document.createElement("img");
      img.src = imgs[0];
      img.alt = p.nome;
      img.loading = "lazy";
      img.width = 400; img.height = 400;
      return img;
    }
    return el("span", classeInicial, p.nome.trim().charAt(0).toUpperCase());
  }

  function blocoPreco(p, grande) {
    var box = el("div", "precos" + (grande ? " precos--grande" : ""));
    if (p.precoAntigo && p.precoAntigo > p.preco) {
      box.appendChild(el("span", "preco-antigo", reais(p.precoAntigo)));
    }
    box.appendChild(el("span", "preco", reais(num(p.preco))));
    var pix = precoPix(num(p.preco));
    if (pix !== null) {
      var l = el("span", "preco-pix");
      l.appendChild(document.createTextNode("ou "));
      l.appendChild(el("strong", "", reais(pix)));
      l.appendChild(document.createTextNode(" no Pix (" + num(PG.pixDesconto) + "% off)"));
      box.appendChild(l);
    }
    var tp = textoParcelas(num(p.preco));
    if (tp) box.appendChild(el("span", "preco-parcela", tp));
    return box;
  }

  function linhaNota(p, comLink) {
    var r = resumoAval(p);
    if (!r) return null;
    var s = el("span", "nota-mini");
    s.appendChild(el("span", "estrelas", estrelas(r.media)));
    s.lastChild.setAttribute("aria-hidden", "true");
    s.appendChild(el("span", "sr-only", "Nota " + r.media.toFixed(1).replace(".", ",") + " de 5"));
    s.appendChild(el("span", "nota-mini__n", r.media.toFixed(1).replace(".", ",") + " (" + r.total + ")"));
    return s;
  }

  function cartaoProduto(p) {
    var art = el("article", "produto reveal");
    var esg = esgotado(p);

    var foto = el("button", "produto__foto");
    foto.type = "button";
    foto.setAttribute("aria-label", "Ver detalhes de " + p.nome);
    foto.appendChild(fotoProduto(p, "produto__inicial"));
    if (esg) foto.appendChild(el("span", "selo selo--cinza", "Esgotado"));
    else if (p.precoAntigo && p.precoAntigo > p.preco) {
      var off = Math.round((1 - p.preco / p.precoAntigo) * 100);
      foto.appendChild(el("span", "selo", "-" + off + "%"));
    } else if (p.destaque) foto.appendChild(el("span", "selo", "Destaque"));
    foto.addEventListener("click", function () { abrirProduto(p.id); });
    art.appendChild(foto);

    var corpo = el("div", "produto__corpo");
    if (p.categoria) corpo.appendChild(el("span", "produto__cat", p.categoria));
    var h = el("h3");
    var link = el("button", "produto__nome", p.nome);
    link.type = "button";
    link.addEventListener("click", function () { abrirProduto(p.id); });
    h.appendChild(link);
    corpo.appendChild(h);
    var nota = linhaNota(p);
    if (nota) corpo.appendChild(nota);
    if (p.descricao) corpo.appendChild(el("p", "produto__desc", p.descricao));
    corpo.appendChild(blocoPreco(p, false));

    var rod = el("div", "produto__rodape");
    if (esg) {
      var b0 = el("button", "btn-add", "Indisponível");
      b0.type = "button"; b0.disabled = true;
      rod.appendChild(b0);
    } else if (temVariacoes(p)) {
      var b1 = el("button", "btn-add", "Escolher opções");
      b1.type = "button";
      b1.addEventListener("click", function () { abrirProduto(p.id); });
      rod.appendChild(b1);
    } else {
      var b2 = el("button", "btn-add", "Adicionar");
      b2.type = "button";
      b2.setAttribute("aria-label", "Adicionar " + p.nome + " ao carrinho");
      b2.addEventListener("click", function () { adicionar(p.id, "", 1); });
      rod.appendChild(b2);
    }
    corpo.appendChild(rod);
    art.appendChild(corpo);
    return art;
  }

  function listaFiltrada() {
    var t = semAcento(termo);
    var lista = produtos.filter(function (p) {
      var okCat = categoriaAtiva === "Todos" || p.categoria === categoriaAtiva;
      var okBusca = !t || semAcento(p.nome + " " + (p.descricao || "") + " " + (p.categoria || "")).indexOf(t) !== -1;
      var okPromo = !soPromocao || (p.precoAntigo && p.precoAntigo > p.preco);
      return okCat && okBusca && okPromo;
    });
    if (ordem === "menor") lista.sort(function (a, b) { return num(a.preco) - num(b.preco); });
    else if (ordem === "maior") lista.sort(function (a, b) { return num(b.preco) - num(a.preco); });
    else if (ordem === "nota") {
      lista.sort(function (a, b) {
        var ra = resumoAval(a), rb = resumoAval(b);
        return (rb ? rb.media : 0) - (ra ? ra.media : 0);
      });
    }
    return lista;
  }

  function desenharProdutos() {
    var grade = $("grade");
    grade.textContent = "";
    var lista = listaFiltrada();
    lista.forEach(function (p) { grade.appendChild(cartaoProduto(p)); });
    $("vazio").hidden = lista.length > 0;
    observar(grade);
  }

  function desenharChips() {
    var chips = $("chips");
    var cats = ["Todos"];
    produtos.forEach(function (p) { if (p.categoria && cats.indexOf(p.categoria) === -1) cats.push(p.categoria); });
    var temPromo = produtos.some(function (p) { return p.precoAntigo && p.precoAntigo > p.preco; });
    if (cats.length > 2) {
      cats.forEach(function (c) {
        var b = el("button", "chip", c);
        b.type = "button";
        b.setAttribute("aria-pressed", c === categoriaAtiva ? "true" : "false");
        b.addEventListener("click", function () {
          categoriaAtiva = c;
          chips.querySelectorAll(".chip[data-cat]").forEach(function (x) {
            x.setAttribute("aria-pressed", x === b ? "true" : "false");
          });
          desenharProdutos();
        });
        b.setAttribute("data-cat", c);
        chips.appendChild(b);
      });
    }
    if (temPromo) {
      var p = el("button", "chip chip--promo", "Em promoção");
      p.type = "button";
      p.setAttribute("aria-pressed", "false");
      p.addEventListener("click", function () {
        soPromocao = !soPromocao;
        p.setAttribute("aria-pressed", soPromocao ? "true" : "false");
        desenharProdutos();
      });
      chips.appendChild(p);
    }
    if (!chips.children.length) chips.hidden = true;
  }

  if (!produtos.length) $("produtos").hidden = true;
  desenharChips();
  desenharProdutos();
  $("busca").addEventListener("input", function (e) { termo = e.target.value; desenharProdutos(); });
  $("ordem").addEventListener("change", function (e) { ordem = e.target.value; desenharProdutos(); });

  /* ---------- Cartões do hero ---------- */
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
    alvo.appendChild(el("div", "mini__preco", reais(num(p.preco))));
  });

  /* ---------- Página do produto (janela) ---------- */
  var modal = $("produtoModal");
  var pmCorpo = $("pmCorpo");

  function avisoBarras(r) {
    var box = el("div", "dist");
    for (var n = 5; n >= 1; n--) {
      var linha = el("div", "dist__linha");
      linha.appendChild(el("span", "dist__rot", n + " ★"));
      var barra = el("span", "dist__barra");
      var fill = el("span", "dist__fill");
      fill.style.width = Math.round((r.dist[n - 1] / r.total) * 100) + "%";
      barra.appendChild(fill);
      linha.appendChild(barra);
      linha.appendChild(el("span", "dist__n", String(r.dist[n - 1])));
      box.appendChild(linha);
    }
    return box;
  }

  function abrirProduto(id) {
    var p = porId[id];
    if (!p) return;
    var esg = esgotado(p);
    var escolha = {};
    pmCorpo.textContent = "";

    var grade = el("div", "pm");

    /* galeria */
    var gal = el("div", "pm__galeria");
    var principal = el("div", "pm__principal");
    var imgs = imagensDe(p);
    function mostrar(i) {
      principal.textContent = "";
      if (imgs.length) {
        var im = document.createElement("img");
        im.src = imgs[i]; im.alt = p.nome + " – foto " + (i + 1);
        principal.appendChild(im);
      } else principal.appendChild(el("span", "produto__inicial", p.nome.trim().charAt(0).toUpperCase()));
    }
    mostrar(0);
    gal.appendChild(principal);
    if (imgs.length > 1) {
      var thumbs = el("div", "pm__thumbs");
      imgs.forEach(function (src, i) {
        var t = el("button", "pm__thumb");
        t.type = "button";
        t.setAttribute("aria-label", "Ver foto " + (i + 1));
        t.setAttribute("aria-pressed", i === 0 ? "true" : "false");
        var ti = document.createElement("img");
        ti.src = src; ti.alt = "";
        t.appendChild(ti);
        t.addEventListener("click", function () {
          mostrar(i);
          thumbs.querySelectorAll(".pm__thumb").forEach(function (x) { x.setAttribute("aria-pressed", x === t ? "true" : "false"); });
        });
        thumbs.appendChild(t);
      });
      gal.appendChild(thumbs);
    }
    grade.appendChild(gal);

    /* informações */
    var info = el("div", "pm__info");
    if (p.categoria) info.appendChild(el("span", "produto__cat", p.categoria));
    var titulo = el("h2", "", p.nome);
    titulo.id = "pmTitulo";
    info.appendChild(titulo);
    var r = resumoAval(p);
    if (r) {
      var nm = linhaNota(p);
      info.appendChild(nm);
    }
    info.appendChild(blocoPreco(p, true));
    if (p.descricao) info.appendChild(el("p", "pm__desc", p.descricao));

    var aviso = el("p", "pm__aviso");
    aviso.setAttribute("role", "alert");

    if (temVariacoes(p) && !esg) {
      p.variacoes.forEach(function (v) {
        var grupo = el("div", "opcoes");
        grupo.appendChild(el("span", "opcoes__nome", v.nome));
        var botoes = el("div", "opcoes__lista");
        (v.opcoes || []).forEach(function (op) {
          var b = el("button", "opcao", op);
          b.type = "button";
          b.setAttribute("aria-pressed", "false");
          b.addEventListener("click", function () {
            escolha[v.nome] = op;
            botoes.querySelectorAll(".opcao").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
            aviso.textContent = "";
          });
          botoes.appendChild(b);
        });
        grupo.appendChild(botoes);
        info.appendChild(grupo);
      });
    }

    /* estoque e prazo */
    var pontos = el("ul", "pm__pontos");
    if (esg) pontos.appendChild(el("li", "pm__esgotado", "Produto esgotado no momento"));
    else if (typeof p.estoque === "number" && p.estoque <= 5) pontos.appendChild(el("li", "pm__poucos", "Restam apenas " + p.estoque + (p.estoque === 1 ? " unidade" : " unidades")));
    var prazo = p.prazo || S.prazoEntrega;
    if (prazo) pontos.appendChild(el("li", "", "Entrega: " + prazo));
    if (num(FR.gratisAcima) > 0) pontos.appendChild(el("li", "", "Frete grátis em compras a partir de " + reais(FR.gratisAcima) + " (nas regiões atendidas)"));
    if (FR.retirada && FR.retirada.ativa) pontos.appendChild(el("li", "", "Retirada na loja disponível"));
    pontos.appendChild(el("li", "", "Desistência em até 7 dias após o recebimento (veja Trocas e devoluções)"));
    if (pontos.children.length) info.appendChild(pontos);

    info.appendChild(aviso);

    /* botões */
    var acoes = el("div", "pm__acoes");
    var add = el("button", "btn btn--primario", esg ? "Indisponível" : "Adicionar ao carrinho");
    add.type = "button";
    if (esg) add.disabled = true;
    add.addEventListener("click", function () {
      var faltam = (p.variacoes || []).filter(function (v) { return !escolha[v.nome]; }).map(function (v) { return v.nome; });
      if (faltam.length) { aviso.textContent = "Escolha: " + faltam.join(" e ") + "."; return; }
      var rotulo = (p.variacoes || []).map(function (v) { return v.nome + ": " + escolha[v.nome]; }).join("; ");
      if (adicionar(p.id, rotulo, 1)) modal.close();
    });
    acoes.appendChild(add);
    if (p.linkPagamento && !esg) {
      var comprar = el("a", "btn btn--contorno", "Comprar agora");
      comprar.href = p.linkPagamento; comprar.target = "_blank"; comprar.rel = "noopener noreferrer";
      acoes.appendChild(comprar);
    }
    var compart = el("button", "btn btn--fantasma", "Compartilhar");
    compart.type = "button";
    compart.addEventListener("click", function () {
      var link = location.origin + location.pathname + "#produto-" + encodeURIComponent(p.id);
      if (navigator.share) {
        navigator.share({ title: p.nome, text: p.nome + " – " + reais(p.preco), url: link }).catch(function () { /* cancelado */ });
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link).then(function () { aviso.textContent = "Link copiado!"; }, function () { aviso.textContent = link; });
      } else aviso.textContent = link;
    });
    acoes.appendChild(compart);
    info.appendChild(acoes);
    grade.appendChild(info);
    pmCorpo.appendChild(grade);

    /* detalhes */
    var detalhes = Array.isArray(p.detalhes) ? p.detalhes : (p.detalhes ? [p.detalhes] : []);
    var ficha = p.ficha && typeof p.ficha === "object" ? Object.keys(p.ficha) : [];
    if (detalhes.length || ficha.length) {
      var sec = el("section", "pm__sec");
      sec.appendChild(el("h3", "", "Sobre o produto"));
      detalhes.forEach(function (t) { sec.appendChild(el("p", "", t)); });
      if (ficha.length) {
        var tab = el("table", "ficha");
        ficha.forEach(function (k) {
          var tr = el("tr");
          tr.appendChild(el("th", "", k));
          tr.appendChild(el("td", "", String(p.ficha[k])));
          tab.appendChild(tr);
        });
        sec.appendChild(tab);
      }
      pmCorpo.appendChild(sec);
    }

    /* avaliações */
    if (r) {
      var sa = el("section", "pm__sec");
      sa.appendChild(el("h3", "", "Avaliações de clientes"));
      var topoA = el("div", "aval__topo");
      var media = el("div", "aval__media");
      media.appendChild(el("strong", "", r.media.toFixed(1).replace(".", ",")));
      media.appendChild(el("span", "estrelas", estrelas(r.media)));
      media.appendChild(el("span", "", r.total + (r.total === 1 ? " avaliação" : " avaliações")));
      topoA.appendChild(media);
      topoA.appendChild(avisoBarras(r));
      sa.appendChild(topoA);
      r.lista.forEach(function (a) {
        var c = el("div", "aval");
        var cab = el("div", "aval__cab");
        cab.appendChild(el("span", "estrelas", estrelas(a.nota)));
        if (a.nome) cab.appendChild(el("strong", "", a.nome));
        if (a.data) cab.appendChild(el("span", "aval__data", a.data));
        c.appendChild(cab);
        if (a.texto) c.appendChild(el("p", "", a.texto));
        sa.appendChild(c);
      });
      pmCorpo.appendChild(sa);
    }

    pmCorpo.scrollTop = 0;
    if (typeof modal.showModal === "function") modal.showModal();
    else modal.setAttribute("open", "");
    document.body.style.overflow = "hidden";
    try { history.replaceState(null, "", "#produto-" + encodeURIComponent(p.id)); } catch (e) { /* ignora */ }
  }

  function aoFecharModal() {
    document.body.style.overflow = "";
    if (location.hash.indexOf("#produto-") === 0) {
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* ignora */ }
    }
  }
  modal.addEventListener("close", aoFecharModal);
  $("pmFechar").addEventListener("click", function () { modal.close(); });
  modal.addEventListener("click", function (e) { if (e.target === modal) modal.close(); });

  /* ---------- Carrinho ---------- */
  var carrinho = {}; // chave -> { id, v, q }
  var cepAtual = "";
  var retirar = false;

  function chaveItem(id, v) { return id + "|" + (v || ""); }

  function carregar() {
    try {
      var bruto = window.localStorage.getItem(CHAVE);
      if (!bruto) return;
      var obj = JSON.parse(bruto);
      Object.keys(obj).forEach(function (k) {
        var it = obj[k];
        var q = parseInt(it && it.q, 10);
        var p = it && porId[it.id];
        if (p && !esgotado(p) && q > 0) carrinho[k] = { id: it.id, v: String(it.v || ""), q: Math.min(q, limiteEstoque(p)) };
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
    toastTimer = setTimeout(function () { t.classList.remove("visivel"); }, 2000);
  }

  function chaves() { return Object.keys(carrinho); }
  function totalItens() { return chaves().reduce(function (s, k) { return s + carrinho[k].q; }, 0); }
  function subtotalValor() { return chaves().reduce(function (s, k) { return s + carrinho[k].q * num(porId[carrinho[k].id].preco); }, 0); }
  function qtdDoProduto(id) { return chaves().reduce(function (s, k) { return s + (carrinho[k].id === id ? carrinho[k].q : 0); }, 0); }

  function adicionar(id, variacao, qtd) {
    var p = porId[id];
    if (!p || esgotado(p)) return false;
    if (qtdDoProduto(id) + qtd > limiteEstoque(p)) {
      aviso("Só temos " + limiteEstoque(p) + " em estoque.");
      return false;
    }
    var k = chaveItem(id, variacao);
    if (carrinho[k]) carrinho[k].q = Math.min(carrinho[k].q + qtd, 99);
    else carrinho[k] = { id: id, v: variacao || "", q: qtd };
    salvar();
    desenharCarrinho();
    aviso(p.nome + " adicionado ao carrinho");
    var b = $("abrirCarrinho");
    b.classList.remove("pulou");
    void b.offsetWidth;
    b.classList.add("pulou");
    return true;
  }
  function alterar(k, delta) {
    var it = carrinho[k];
    if (!it) return;
    var nova = it.q + delta;
    if (nova <= 0) delete carrinho[k];
    else if (delta > 0 && qtdDoProduto(it.id) + delta > limiteEstoque(porId[it.id])) { aviso("Só temos " + limiteEstoque(porId[it.id]) + " em estoque."); return; }
    else it.q = Math.min(nova, 99);
    salvar();
    desenharCarrinho();
  }

  /* frete */
  function calcularFrete(subtotal) {
    if (retirar && FR.retirada && FR.retirada.ativa) return { tipo: "retirada", valor: 0, texto: "Retirada na loja" };
    var cep = soDigitos(cepAtual);
    if (cep.length === 8) {
      var c = parseInt(cep, 10);
      var regra = null;
      (FR.regras || []).forEach(function (r) {
        if (!regra && c >= parseInt(soDigitos(r.cepDe), 10) && c <= parseInt(soDigitos(r.cepAte), 10)) regra = r;
      });
      if (regra) {
        var gratis = num(FR.gratisAcima) > 0 && subtotal >= num(FR.gratisAcima);
        return { tipo: "calculado", valor: gratis ? 0 : num(regra.valor), prazo: regra.prazo || "", nome: regra.nome || "", gratis: gratis };
      }
      return { tipo: "combinar", valor: null };
    }
    return { tipo: "sem-cep", valor: null };
  }

  function pagamentoEscolhido() {
    if (!$("pagarBloco") || $("pagarBloco").hidden) return "";
    var r = document.querySelector('input[name="pagar"]:checked');
    return r ? r.value : "";
  }

  function totais() {
    var sub = subtotalValor();
    var fr = calcularFrete(sub);
    var pag = pagamentoEscolhido();
    var d = num(PG.pixDesconto);
    var descPix = pag === "pix" && d > 0 ? arred(sub * d / 100) : 0;
    var total = arred(sub - descPix + (fr.valor || 0));
    return { sub: sub, fr: fr, pag: pag, descPix: descPix, total: total, parcial: fr.valor === null };
  }

  function textoPedido() {
    var t = totais();
    var linhas = [S.mensagemPedido || "Olá! Gostaria de fazer este pedido:", ""];
    chaves().forEach(function (k) {
      var it = carrinho[k], p = porId[it.id];
      linhas.push(it.q + "x " + p.nome + (it.v ? " (" + it.v + ")" : "") + " – " + reais(it.q * num(p.preco)));
    });
    linhas.push("", "Subtotal: " + reais(t.sub));
    var cep = mascaraCep(cepAtual);
    if (t.fr.tipo === "retirada") linhas.push("Entrega: retirada na loja");
    else if (t.fr.tipo === "calculado") linhas.push("Frete" + (cep ? " (CEP " + cep + ")" : "") + ": " + (t.fr.valor === 0 ? "grátis" : reais(t.fr.valor)) + (t.fr.prazo ? " – " + t.fr.prazo : ""));
    else linhas.push("Frete" + (cep ? " (CEP " + cep + ")" : "") + ": a combinar");
    if (t.pag === "pix") linhas.push("Pagamento: Pix" + (t.descPix ? " (desconto de " + reais(t.descPix) + ")" : ""));
    else if (t.pag === "cartao") linhas.push("Pagamento: cartão");
    linhas.push("Total: " + reais(t.total) + (t.parcial ? " + frete" : ""));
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

  function desenharResumo() {
    var t = totais();
    $("subtotal").textContent = reais(t.sub);
    var fv = $("freteValor");
    var info = $("freteInfo");
    if (t.fr.tipo === "retirada") { fv.textContent = "grátis (retirada)"; info.textContent = ""; }
    else if (t.fr.tipo === "calculado") {
      fv.textContent = t.fr.valor === 0 ? "grátis" : reais(t.fr.valor);
      info.textContent = (t.fr.nome ? t.fr.nome + ". " : "") + (t.fr.prazo ? "Prazo: " + t.fr.prazo + "." : "");
    } else if (t.fr.tipo === "combinar") { fv.textContent = "a combinar"; info.textContent = S.frete && FR.padrao ? FR.padrao : "Informaremos o frete pelo WhatsApp."; }
    else { fv.textContent = "informe o CEP"; info.textContent = ""; }
    $("total").textContent = reais(t.total) + (t.parcial ? " + frete" : "");
    var obs = $("totalObs");
    if (t.descPix > 0) { obs.hidden = false; obs.textContent = "Desconto do Pix aplicado: -" + reais(t.descPix); }
    else if (t.pag === "cartao" && parcelamento(t.sub)) {
      var pc = parcelamento(t.sub);
      obs.hidden = false;
      obs.textContent = pc.semJuros ? "Cartão: até " + pc.n + "x de " + reais(arred(t.total / pc.n)) + " sem juros." : "Cartão: em até " + pc.n + "x (condições confirmadas no atendimento).";
    }
    else obs.hidden = true;
    atualizarLinkFinalizar();
  }

  function desenharCarrinho() {
    var ks = chaves();
    var lista = $("itens");
    lista.textContent = "";

    var n = totalItens();
    var contador = $("contadorCarrinho");
    contador.textContent = n;
    contador.hidden = n === 0;
    $("abrirCarrinho").setAttribute("aria-label", n ? "Abrir carrinho, " + n + (n === 1 ? " item" : " itens") : "Abrir carrinho");

    $("carrinhoVazio").hidden = ks.length > 0;
    $("carrinhoPe").hidden = ks.length === 0;

    ks.forEach(function (k) {
      var it = carrinho[k], p = porId[it.id];
      var li = el("li", "item");
      var foto = el("div", "item__foto");
      foto.appendChild(fotoProduto(p, ""));
      li.appendChild(foto);

      var meio = el("div");
      meio.appendChild(el("div", "item__nome", p.nome));
      if (it.v) meio.appendChild(el("div", "item__var", it.v));
      meio.appendChild(el("div", "item__preco", reais(num(p.preco))));
      var qtd = el("div", "qtd");
      var menos = el("button", "", "−"); menos.type = "button"; menos.setAttribute("aria-label", "Diminuir quantidade de " + p.nome);
      var mais = el("button", "", "+"); mais.type = "button"; mais.setAttribute("aria-label", "Aumentar quantidade de " + p.nome);
      menos.addEventListener("click", function () { alterar(k, -1); });
      mais.addEventListener("click", function () { alterar(k, 1); });
      qtd.appendChild(menos); qtd.appendChild(el("span", "", String(it.q))); qtd.appendChild(mais);
      meio.appendChild(qtd);
      li.appendChild(meio);

      var dir = el("div");
      dir.appendChild(el("div", "item__sub", reais(it.q * num(p.preco))));
      var rem = el("button", "item__rem", "Remover"); rem.type = "button";
      rem.setAttribute("aria-label", "Remover " + p.nome);
      rem.addEventListener("click", function () { delete carrinho[k]; salvar(); desenharCarrinho(); });
      dir.appendChild(rem);
      li.appendChild(dir);

      lista.appendChild(li);
    });
    desenharResumo();
  }

  /* configuração dos blocos do carrinho */
  (function prepararCarrinho() {
    var pixOn = num(PG.pixDesconto) > 0;
    var parcOn = !!parcelamento(1e6);
    if (pixOn || parcOn) {
      $("pagarBloco").hidden = false;
      $("pagarPixTxt").textContent = "Pix" + (pixOn ? " – " + num(PG.pixDesconto) + "% de desconto" : "");
      $("pagarCartaoTxt").textContent = "Cartão" + (parcOn ? " – parcelado" : "");
    }
    if (FR.retirada && FR.retirada.ativa) {
      $("retiradaLinha").hidden = false;
      $("retiradaTexto").textContent = FR.retirada.texto || "Retirar na loja";
    }
    $("cepCliente").addEventListener("input", function (e) {
      e.target.value = mascaraCep(e.target.value);
      cepAtual = e.target.value;
      if (soDigitos(cepAtual).length === 8 || soDigitos(cepAtual).length === 0) desenharResumo();
    });
    $("calcularFrete").addEventListener("click", function () {
      cepAtual = $("cepCliente").value;
      if (soDigitos(cepAtual).length !== 8) { $("freteInfo").textContent = "Digite um CEP com 8 números."; return; }
      desenharResumo();
    });
    $("retirada").addEventListener("change", function (e) { retirar = e.target.checked; desenharResumo(); });
    document.querySelectorAll('input[name="pagar"]').forEach(function (r) { r.addEventListener("change", desenharResumo); });
  })();

  /* abrir e fechar o carrinho */
  var painel = $("carrinho");
  var fundo = $("fundo");
  var ultimoFoco = null;

  function abrirCarrinho() {
    if (modal.open) modal.close();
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

  /* dados estruturados para o Google (produtos com preço e disponibilidade) */
  (function dadosEstruturados() {
    try {
      var base = location.href.split("#")[0];
      var abs = function (u) { return new URL(u, base).href; };
      var grafo = [{ "@type": "Store", name: S.nome, url: base }];
      if (S.descricao) grafo[0].description = S.descricao;
      if (S.endereco) grafo[0].address = S.endereco;
      produtos.forEach(function (p) {
        var item = { "@type": "Product", name: p.nome, offers: {
          "@type": "Offer", priceCurrency: "BRL", price: num(p.preco).toFixed(2), url: base + "#produto-" + encodeURIComponent(p.id),
          availability: "https://schema.org/" + (p.esgotado || (p.estoque != null && p.estoque !== "" && num(p.estoque) <= 0) ? "OutOfStock" : "InStock")
        } };
        if (p.descricao) item.description = p.descricao;
        if (p.categoria) item.category = p.categoria;
        var imgs = imagensDe(p).map(abs);
        if (imgs.length) item.image = imgs;
        var av = (p.avaliacoes || []).filter(function (a) { return num(a.nota) > 0; });
        if (av.length) {
          var soma = av.reduce(function (t, a) { return t + num(a.nota); }, 0);
          item.aggregateRating = { "@type": "AggregateRating", ratingValue: (soma / av.length).toFixed(1), reviewCount: av.length };
        }
        grafo.push(item);
      });
      var tag = document.createElement("script");
      tag.type = "application/ld+json";
      tag.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": grafo });
      document.head.appendChild(tag);
    } catch (e) { /* não impede o site de funcionar */ }
  })();

  /* abrir produto pelo link (#produto-ID) */
  function abrirPeloLink() {
    var h = location.hash;
    if (h.indexOf("#produto-") !== 0) return;
    var id = "";
    try { id = decodeURIComponent(h.slice(9)); } catch (e) { return; }
    if (porId[id]) abrirProduto(id);
  }
  abrirPeloLink();
  window.addEventListener("hashchange", function () { if (!modal.open) abrirPeloLink(); });

  /* ---------- Entrega, rastreio, FAQ, depoimentos ---------- */
  var entregaTxt = [];
  if (FR.padrao) entregaTxt.push(FR.padrao);
  if (num(FR.gratisAcima) > 0) entregaTxt.push("Frete grátis a partir de " + reais(FR.gratisAcima) + " nas regiões atendidas.");
  if (FR.retirada && FR.retirada.ativa) entregaTxt.push("Também é possível retirar na loja.");
  if (entregaTxt.length) $("notaEntrega").textContent = entregaTxt.join(" "); else $("notaEntrega").hidden = true;

  var RA = S.rastreio || {};
  if (RA.texto || RA.url) {
    $("acompanhar").hidden = false;
    $("acompanharTexto").textContent = RA.texto || "Acompanhe a entrega do seu pedido.";
    if (RA.url) {
      var rb = $("acompanharBtn");
      rb.href = RA.url; rb.textContent = RA.botao || "Rastrear meu pedido"; rb.hidden = false;
    }
    var rw = linkWhats("Olá! Gostaria de saber sobre o meu pedido.");
    if (rw) { var rww = $("acompanharWhats"); rww.href = rw; rww.hidden = false; }
  }

  var faq = $("faq");
  (S.faq || []).forEach(function (f) {
    if (!f.pergunta || !f.resposta) return;
    var d = el("details", "reveal");
    d.appendChild(el("summary", "", f.pergunta));
    d.appendChild(el("p", "", f.resposta));
    faq.appendChild(d);
  });
  if (!faq.children.length) $("duvidas").hidden = true;

  var depos = (S.depoimentos || []).filter(function (d) { return d && d.texto; });
  if (depos.length) {
    $("depoimentos").hidden = false;
    depos.forEach(function (d) {
      var c = el("figure", "depo reveal");
      c.appendChild(el("p", "", "“" + d.texto + "”"));
      if (d.nome) c.appendChild(el("strong", "", d.nome));
      $("listaDepoimentos").appendChild(c);
    });
  }

  /* ---------- Rodapé legal ---------- */
  function li(lista, texto, href) {
    var item = el("li");
    if (href) {
      var a = el("a", "", texto); a.href = href;
      if (/^https?:/.test(href)) { a.target = "_blank"; a.rel = "noopener"; }
      item.appendChild(a);
    } else item.textContent = texto;
    lista.appendChild(item);
  }
  var le = $("rodapeEmpresa");
  var nomeLegal = E.razaoSocial || "";
  if (nomeLegal) li(le, nomeLegal);
  if (E.cnpj) li(le, "CNPJ: " + E.cnpj);
  else if (E.cpf) li(le, "CPF: " + E.cpf);
  if (S.endereco) li(le, S.endereco);
  if (S.horario) li(le, "Horário: " + S.horario);
  if (!le.children.length) le.hidden = true;

  var lc = $("rodapeContato");
  if (S.whatsapp) li(lc, "WhatsApp", linkContato);
  if (S.email) li(lc, S.email, "mailto:" + S.email);
  if (S.instagram) li(lc, "Instagram", S.instagram);
  if (S.facebook) li(lc, "Facebook", S.facebook);
  if (!lc.children.length) lc.hidden = true;
  if (lc.children.length) $("rodapeSac").textContent = "Respondemos reclamações e dúvidas em até 5 dias.";
  else $("rodapeSac").hidden = true;

  observar(document);
})();

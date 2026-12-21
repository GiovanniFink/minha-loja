/* Painel da loja: edita js/config.js por formulários e salva direto na pasta (Chrome/Edge). */
(function () {
  "use strict";

  var cfg = null;          // configuração em edição
  var raiz = null;         // pasta da loja (File System Access API)
  var novas = {};          // caminho -> Blob de fotos novas, ainda não salvas
  var urls = {};           // caminho -> URL de miniatura
  var abertos = {};        // produtos abertos na lista
  var aba = "checklist";
  var sujo = false;

  var CABECALHO =
    "/*\n  AJUSTES DO SITE (gerado pelo Painel da loja – admin.html).\n" +
    "  Você pode editar pelo painel ou direto aqui. Campo vazio (\"\") faz a parte correspondente sumir do site.\n" +
    "  Preço: número com ponto (49.9). Fotos: caminho relativo, ex.: \"img/camiseta.webp\".\n" +
    "  Avaliações e depoimentos: SOMENTE reais.\n*/\n";

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function botao(txt, cls, fn) {
    var b = el("button", cls, txt); b.type = "button";
    b.addEventListener("click", fn); return b;
  }
  function soDigitos(s) { return String(s == null ? "" : s).replace(/\D/g, ""); }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function slug(s) {
    return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "produto";
  }

  /* ---------- Status e alterações ---------- */
  var tStatus;
  function aviso(msg, tipo) {
    var s = $("status");
    s.textContent = msg; s.className = "adm-status" + (tipo ? " " + tipo : "");
    clearTimeout(tStatus);
    if (tipo === "ok") tStatus = setTimeout(function () { if (!sujo) s.textContent = ""; }, 5000);
  }
  function alterado() {
    sujo = true;
    $("salvar").disabled = false;
    aviso("Alterações não salvas", "alerta");
  }
  window.addEventListener("beforeunload", function (e) { if (sujo) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- Formatadores ---------- */
  function fmtWhats(s) {
    var d = soDigitos(s);
    if (d.length === 10 || d.length === 11) d = "55" + d;
    return d;
  }
  function fmtDoc(s) {
    var d = soDigitos(s);
    if (d.length === 14) return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
    if (d.length === 11) return d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
    return s.trim();
  }
  function fmtRede(base) {
    return function (s) {
      s = s.trim();
      if (!s) return "";
      if (s.charAt(0) === "@") return base + s.slice(1);
      if (/^https?:\/\//i.test(s)) return s;
      if (/^[\w.]+$/.test(s)) return base + s;
      return "https://" + s;
    };
  }
  function fmtUrlSite(s) {
    s = s.trim();
    if (!s) return "";
    if (!/^https?:\/\//i.test(s)) s = "https://" + s;
    return s.replace(/\/*$/, "/");
  }
  function fmtCep(s) { return soDigitos(s).slice(0, 8); }

  /* ---------- Campo genérico ligado a obj[chave] ---------- */
  function campo(rotulo, obj, chave, op) {
    op = op || {};
    var wrap = el("label", "campo" + (op.largo ? " campo--largo" : ""));

    if (op.tipo === "checkbox") {
      wrap.className = "campo campo--check" + (op.largo ? " campo--largo" : "");
      var cb = el("input"); cb.type = "checkbox"; cb.checked = !!obj[chave];
      cb.addEventListener("change", function () {
        if (cb.checked || !op.opcional) obj[chave] = cb.checked; else delete obj[chave];
        alterado(); if (op.aoMudar) op.aoMudar();
      });
      wrap.appendChild(cb); wrap.appendChild(el("span", "", rotulo));
      return wrap;
    }

    wrap.appendChild(el("span", "campo__rotulo", rotulo));
    var area = op.tipo === "textarea" || op.tipo === "linhas" || op.tipo === "ficha";
    var inp = el(area ? "textarea" : "input");
    if (!area) inp.type = "text";
    if (area) inp.rows = op.linhas || 3;
    if (op.tipo === "numero" || op.tipo === "preco") inp.inputMode = "decimal";
    if (op.placeholder) inp.placeholder = op.placeholder;

    var v = obj[chave];
    if (op.tipo === "preco") inp.value = (typeof v === "number") ? v.toFixed(2).replace(".", ",") : (v == null ? "" : String(v));
    else if (op.tipo === "numero") inp.value = (v == null || v === "") ? "" : String(v).replace(".", ",");
    else if (op.tipo === "csv") inp.value = (v || []).join(", ");
    else if (op.tipo === "linhas") inp.value = (v || []).join("\n");
    else if (op.tipo === "ficha") inp.value = Object.keys(v || {}).map(function (k) { return k + ": " + v[k]; }).join("\n");
    else inp.value = v == null ? "" : v;

    inp.addEventListener("input", function () {
      var t = inp.value;
      if (op.tipo === "numero" || op.tipo === "preco") {
        var s = t.trim();
        if (s.indexOf(",") > -1) s = s.replace(/\./g, "").replace(",", ".");
        if (s === "") { if (op.opcional) delete obj[chave]; else obj[chave] = 0; }
        else { var n = parseFloat(s); if (!isNaN(n)) obj[chave] = n; }
      } else if (op.tipo === "csv") {
        obj[chave] = t.split(",").map(function (x) { return x.trim(); }).filter(Boolean);
      } else if (op.tipo === "linhas") {
        obj[chave] = t.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
      } else if (op.tipo === "ficha") {
        var f = {};
        t.split("\n").forEach(function (l) {
          var i = l.indexOf(":");
          if (i > 0 && l.slice(i + 1).trim()) f[l.slice(0, i).trim()] = l.slice(i + 1).trim();
        });
        obj[chave] = f;
      } else obj[chave] = t;
      alterado();
      if (op.aoMudar) op.aoMudar();
    });
    if (op.formatar) {
      inp.addEventListener("change", function () {
        var r = op.formatar(inp.value);
        inp.value = r; obj[chave] = r; alterado();
        if (op.aoMudar) op.aoMudar();
      });
    }
    if (op.tipo === "preco") {
      inp.addEventListener("change", function () {
        if (typeof obj[chave] === "number") inp.value = obj[chave].toFixed(2).replace(".", ",");
      });
    }
    wrap.appendChild(inp);
    if (op.ajuda) wrap.appendChild(el("small", "ajuda", op.ajuda));
    return wrap;
  }

  function grade(filhos) {
    var g = el("div", "grade2");
    filhos.forEach(function (f) { g.appendChild(f); });
    return g;
  }

  function editorLista(arr, campos, novoItem, rotuloBotao) {
    var box = el("div", "lista");
    function desenhar() {
      box.textContent = "";
      arr.forEach(function (item, i) {
        var linha = el("div", "lista__linha");
        campos.forEach(function (c) {
          var op = Object.assign({}, c.op || {});
          linha.appendChild(campo(c.rotulo, item, c.chave, op));
        });
        linha.appendChild(botao("Remover", "btn btn--peq btn--perigo", function () {
          arr.splice(i, 1); alterado(); desenhar();
        }));
        box.appendChild(linha);
      });
      box.appendChild(botao("+ " + rotuloBotao, "btn btn--peq btn--contorno", function () {
        arr.push(novoItem()); alterado(); desenhar();
      }));
    }
    desenhar();
    return box;
  }

  function cartao(titulo, ajuda) {
    var c = el("section", "cartao");
    c.appendChild(el("h2", "", titulo));
    if (ajuda) c.appendChild(el("p", "", ajuda));
    return c;
  }

  /* ---------- Fotos ---------- */
  function fotosDe(p) {
    var lista = Array.isArray(p.imagens) ? p.imagens.slice() : [];
    if (p.imagem && lista.indexOf(p.imagem) === -1) lista.unshift(p.imagem);
    return lista.filter(Boolean);
  }
  function definirFotos(p, lista) {
    if (!lista.length) { delete p.imagem; delete p.imagens; return; }
    p.imagem = lista[0];
    if (lista.length > 1) p.imagens = lista.slice(); else delete p.imagens;
  }
  function caminhoEmUso(caminho) {
    return cfg.produtos.some(function (p) { return fotosDe(p).indexOf(caminho) > -1; });
  }
  function miniatura(caminho) {
    var i = el("img"); i.alt = ""; i.loading = "lazy";
    if (urls[caminho]) i.src = urls[caminho];
    else if (raiz) {
      lerArquivo(raiz, caminho).then(function (f) {
        urls[caminho] = URL.createObjectURL(f); i.src = urls[caminho];
      }).catch(function () { i.src = caminho; });
    } else i.src = caminho;
    return i;
  }

  function processarFoto(file) {
    if (file.type === "image/svg+xml") return Promise.resolve({ blob: file, ext: "svg" });
    return createImageBitmap(file).then(function (bmp) {
      var max = 1000, esc2 = Math.min(1, max / Math.max(bmp.width, bmp.height));
      var c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(bmp.width * esc2)); c.height = Math.max(1, Math.round(bmp.height * esc2));
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      return new Promise(function (res) { c.toBlob(res, "image/webp", 0.82); }).then(function (b) {
        if (b && b.type === "image/webp") return { blob: b, ext: "webp" };
        var c2 = document.createElement("canvas"); c2.width = c.width; c2.height = c.height;
        var x = c2.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c2.width, c2.height); x.drawImage(c, 0, 0);
        return new Promise(function (res) { c2.toBlob(res, "image/jpeg", 0.85); }).then(function (j) { return { blob: j, ext: "jpg" }; });
      });
    });
  }

  function adicionarFotos(p, files, refazer) {
    var lista = fotosDe(p);
    var cadeia = Promise.resolve();
    Array.prototype.slice.call(files).forEach(function (f) {
      if (!/^image\//.test(f.type)) return;
      cadeia = cadeia.then(function () { return processarFoto(f); }).then(function (r) {
        var n = 1, caminho;
        do { caminho = "img/" + p.id + "-" + n + "." + r.ext; n++; } while (novas[caminho] || caminhoEmUso(caminho) || lista.indexOf(caminho) > -1);
        novas[caminho] = r.blob; urls[caminho] = URL.createObjectURL(r.blob);
        lista.push(caminho);
      });
    });
    cadeia.then(function () {
      definirFotos(p, lista); alterado(); refazer();
    }).catch(function () { aviso("Não consegui ler uma das imagens.", "erro"); });
  }

  function editorFotos(p, aoMudar) {
    var box = el("div", "fotos");
    function desenhar() {
      box.textContent = "";
      var lista = fotosDe(p);
      lista.forEach(function (caminho, i) {
        var f = el("div", "foto");
        f.appendChild(miniatura(caminho));
        if (i === 0) f.appendChild(el("div", "foto__tag", "Principal"));
        var bar = el("div", "foto__bar");
        var esq = botao("←", "", function () { mover(i, -1); }); esq.title = "Mover para antes"; esq.disabled = i === 0;
        var dir = botao("→", "", function () { mover(i, 1); }); dir.title = "Mover para depois"; dir.disabled = i === lista.length - 1;
        var rem = botao("✕", "", function () { remover(i); }); rem.title = "Remover foto"; rem.setAttribute("aria-label", "Remover foto");
        bar.appendChild(esq); bar.appendChild(rem); bar.appendChild(dir);
        f.appendChild(bar); box.appendChild(f);
      });
      var s = el("label", "soltar");
      s.appendChild(document.createTextNode("+ Adicionar fotos"));
      var inp = el("input"); inp.type = "file"; inp.accept = "image/*"; inp.multiple = true;
      inp.addEventListener("change", function () { adicionarFotos(p, inp.files, desenhar); inp.value = ""; });
      s.appendChild(inp);
      ["dragenter", "dragover"].forEach(function (ev) { s.addEventListener(ev, function (e) { e.preventDefault(); s.classList.add("sobre"); }); });
      ["dragleave", "drop"].forEach(function (ev) { s.addEventListener(ev, function (e) { e.preventDefault(); s.classList.remove("sobre"); }); });
      s.addEventListener("drop", function (e) { if (e.dataTransfer && e.dataTransfer.files) adicionarFotos(p, e.dataTransfer.files, desenhar); });
      box.appendChild(s);
      if (aoMudar) aoMudar();
    }
    function mover(i, d) {
      var l = fotosDe(p), t = l[i]; l[i] = l[i + d]; l[i + d] = t;
      definirFotos(p, l); alterado(); desenhar();
    }
    function remover(i) {
      var l = fotosDe(p), r = l.splice(i, 1)[0];
      definirFotos(p, l);
      if (novas[r] && !caminhoEmUso(r)) delete novas[r];
      alterado(); desenhar();
    }
    desenhar();
    return box;
  }

  /* ---------- Abas ---------- */
  var ABAS = [
    ["checklist", "Começar"],
    ["loja", "Loja"],
    ["produtos", "Produtos"],
    ["pagamento", "Pagamento e frete"],
    ["empresa", "Empresa e políticas"],
    ["conteudo", "Perguntas e depoimentos"]
  ];
  function desenharAbas() {
    var n = $("abas"); n.textContent = "";
    ABAS.forEach(function (a) {
      var b = botao(a[1], "", function () { aba = a[0]; desenharAbas(); desenharConteudo(); window.scrollTo(0, 0); });
      if (aba === a[0]) b.setAttribute("aria-current", "true");
      n.appendChild(b);
    });
  }
  function desenharConteudo() {
    var c = $("conteudo"); c.textContent = "";
    var fn = { checklist: rChecklist, loja: rLoja, produtos: rProdutos, pagamento: rPagamento, empresa: rEmpresa, conteudo: rConteudo }[aba];
    c.appendChild(fn());
  }

  /* ---------- Seção: Começar (checklist) ---------- */
  function checagens() {
    var r = [];
    var w = soDigitos(cfg.whatsapp);
    r.push({ ok: w.length >= 12 && w.slice(0, 2) === "55", t: "WhatsApp da loja", d: "Sem ele o cliente não consegue enviar o pedido.", aba: "loja" });
    r.push({ ok: !!(cfg.empresa.razaoSocial && (cfg.empresa.cnpj || cfg.empresa.cpf)), t: "Razão social e CNPJ (ou CPF)", d: "Exigido por lei em loja online (Decreto 7.962/2013).", aba: "empresa" });
    r.push({ ok: !!cfg.endereco, t: "Endereço físico e e-mail de contato", d: "Também exigido por lei. O e-mail ajuda o atendimento.", aba: "loja" });
    r.push({ ok: !!cfg.url, t: "Endereço do site (URL)", d: "Usado na prévia de links no WhatsApp/redes e para o Google.", aba: "loja" });
    var ps = cfg.produtos;
    r.push({ ok: ps.length > 0, t: "Ao menos um produto", d: "", aba: "produtos" });
    var semFoto = ps.filter(function (p) { return !fotosDe(p).length; }).map(function (p) { return p.nome; });
    r.push({ ok: ps.length > 0 && !semFoto.length, t: "Todos os produtos com foto", d: semFoto.length ? "Faltam fotos em: " + semFoto.join(", ") : "", aba: "produtos" });
    var semPreco = ps.filter(function (p) { return !(Number(p.preco) > 0); }).map(function (p) { return p.nome; });
    r.push({ ok: ps.length > 0 && !semPreco.length, t: "Todos os produtos com preço", d: semPreco.length ? "Sem preço: " + semPreco.join(", ") : "", aba: "produtos" });
    var demo = ps.filter(function (p) { return /exemplo/i.test(p.nome + " " + p.descricao); });
    r.push({ ok: !demo.length, t: "Trocar os produtos de exemplo pelos reais", d: demo.length ? demo.length + " produto(s) ainda são de exemplo." : "", aba: "produtos" });
    var fr = cfg.frete;
    r.push({ ok: (fr.regras && fr.regras.length > 0) || (fr.retirada && fr.retirada.ativa), t: "Regras de frete por CEP (ou retirada na loja)", d: "Sem regras, o frete fica “a combinar” pelo WhatsApp.", aba: "pagamento" });
    return r;
  }
  function rChecklist() {
    var c = cartao("Antes de abrir a loja", "Confira o que ainda falta preencher. Clique em “Ir para” para corrigir.");
    var ul = el("ul", "checklist");
    var itens = checagens();
    itens.forEach(function (i) {
      var li = el("li", i.ok ? "ok" : "falta");
      li.appendChild(el("span", "ico", i.ok ? "✓" : "!"));
      var t = el("div", "txt", i.t);
      if (i.d && !i.ok) t.appendChild(el("small", "", i.d));
      li.appendChild(t);
      if (!i.ok) li.appendChild(botao("Ir para", "btn btn--peq btn--contorno", function () { aba = i.aba; desenharAbas(); desenharConteudo(); }));
      ul.appendChild(li);
    });
    c.appendChild(ul);
    var pend = itens.filter(function (i) { return !i.ok; }).length;
    c.appendChild(el("p", "ajuda", pend ? pend + " item(ns) pendente(s)." : "Tudo certo por aqui."));
    c.appendChild(el("div", "adm-nota", "Lembrete: o GitHub Pages não permite lojas de verdade (uso comercial). Para vender, publique os mesmos arquivos no Cloudflare Pages. As páginas de políticas são modelos: peça a revisão de um advogado ou contador."));
    return c;
  }

  /* ---------- Seção: Loja ---------- */
  function rLoja() {
    var w = el("div");
    var a = cartao("Dados da loja");
    a.appendChild(grade([
      campo("Nome da loja", cfg, "nome"),
      campo("Frase de apresentação", cfg, "slogan"),
      campo("Descrição curta (aparece no Google e nas prévias)", cfg, "descricao", { tipo: "textarea", largo: true, linhas: 2 }),
      campo("Endereço do site (URL)", cfg, "url", { formatar: fmtUrlSite, placeholder: "https://giovannifink.github.io/minha-loja/", ajuda: "Onde a loja está publicada. Usado nas prévias de link e no Google.", largo: true }),
      campo("WhatsApp (com DDD)", cfg, "whatsapp", { formatar: fmtWhats, placeholder: "11 99999-9999", ajuda: "Digite o número normalmente; o painel coloca o 55 e tira os símbolos." }),
      campo("E-mail", cfg, "email"),
      campo("Instagram", cfg, "instagram", { formatar: fmtRede("https://instagram.com/"), placeholder: "@minhaloja" }),
      campo("Facebook", cfg, "facebook", { formatar: fmtRede("https://facebook.com/"), placeholder: "minhaloja" }),
      campo("Endereço da loja", cfg, "endereco", { largo: true, placeholder: "Rua Exemplo, 123 – Centro, Cidade/UF – CEP 00000-000" }),
      campo("Horário de atendimento", cfg, "horario", { placeholder: "Seg a Sex, 9h às 18h", largo: true })
    ]));
    w.appendChild(a);

    var b = cartao("Textos da página inicial");
    b.appendChild(grade([
      campo("Etiqueta (pequena, acima do título)", cfg.hero, "etiqueta"),
      campo("Título principal", cfg.hero, "titulo"),
      campo("Texto de apoio", cfg.hero, "texto", { tipo: "textarea", largo: true, linhas: 2 }),
      campo("Botão principal", cfg.hero, "botaoPrincipal"),
      campo("Botão do WhatsApp", cfg.hero, "botaoSecundario")
    ]));
    w.appendChild(b);

    var c = cartao("Mensagens do WhatsApp");
    c.appendChild(grade([
      campo("Início da mensagem do pedido", cfg, "mensagemPedido", { largo: true }),
      campo("Mensagem do botão “Falar no WhatsApp”", cfg, "mensagemContato", { largo: true })
    ]));
    w.appendChild(c);
    return w;
  }

  /* ---------- Seção: Pagamento e frete ---------- */
  function rPagamento() {
    var w = el("div");
    var a = cartao("Pagamento");
    a.appendChild(grade([
      campo("Texto em “Como comprar”", cfg.pagamento, "texto", { tipo: "textarea", largo: true, linhas: 2 }),
      campo("Desconto no Pix (%)", cfg.pagamento, "pixDesconto", { tipo: "numero" }),
      campo("Máximo de parcelas no cartão", cfg.pagamento.parcelas, "max", { tipo: "numero" }),
      campo("Valor mínimo da parcela (R$)", cfg.pagamento.parcelas, "parcelaMinima", { tipo: "preco" }),
      campo("Parcelamento sem juros (só marque se você absorve os juros)", cfg.pagamento.parcelas, "semJuros", { tipo: "checkbox" })
    ]));
    w.appendChild(a);

    var f = cartao("Frete e entrega", "Informe faixas de CEP com valor e prazo. CEP fora das faixas fica “a combinar” pelo WhatsApp.");
    f.appendChild(grade([
      campo("Frete grátis a partir de (R$, 0 = desligado)", cfg.frete, "gratisAcima", { tipo: "preco" }),
      campo("Retirada na loja", cfg.frete.retirada, "ativa", { tipo: "checkbox" }),
      campo("Texto da retirada", cfg.frete.retirada, "texto"),
      campo("Mensagem quando o CEP não está nas faixas", cfg.frete, "padrao", { largo: true }),
      campo("Prazo de entrega (texto geral)", cfg, "prazoEntrega", { largo: true })
    ]));
    f.appendChild(el("h3", "", "Faixas de CEP"));
    f.appendChild(editorLista(cfg.frete.regras, [
      { rotulo: "Nome da região", chave: "nome" },
      { rotulo: "Prazo", chave: "prazo", op: { placeholder: "1 a 2 dias úteis" } },
      { rotulo: "CEP inicial", chave: "cepDe", op: { formatar: fmtCep, placeholder: "13000000" } },
      { rotulo: "CEP final", chave: "cepAte", op: { formatar: fmtCep, placeholder: "13099999" } },
      { rotulo: "Valor do frete (R$)", chave: "valor", op: { tipo: "preco" } }
    ], function () { return { nome: "", cepDe: "", cepAte: "", valor: 0, prazo: "" }; }, "Adicionar faixa de CEP"));
    w.appendChild(f);

    var t = cartao("Trocas e rastreio");
    t.appendChild(grade([
      campo("Dias para troca por tamanho/cor (política da loja)", cfg.trocas, "diasTroca", { tipo: "numero", ajuda: "Os 7 dias de arrependimento são lei e já estão nas políticas." }),
      campo("Prazo do reembolso", cfg.trocas, "prazoReembolso"),
      campo("Texto sobre rastreio", cfg.rastreio, "texto", { tipo: "textarea", largo: true, linhas: 2 }),
      campo("Link de rastreio (opcional)", cfg.rastreio, "url", { placeholder: "https://rastreamento.correios.com.br" }),
      campo("Texto do botão de rastreio", cfg.rastreio, "botao")
    ]));
    w.appendChild(t);
    return w;
  }

  /* ---------- Seção: Empresa ---------- */
  function hoje() {
    var d = new Date();
    return ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + d.getFullYear();
  }
  function rEmpresa() {
    var a = cartao("Dados da empresa", "Obrigatórios por lei em loja online. Aparecem no rodapé e nas páginas de políticas.");
    a.appendChild(grade([
      campo("Razão social (ou nome completo)", cfg.empresa, "razaoSocial"),
      campo("Nome fantasia", cfg.empresa, "nomeFantasia"),
      campo("CNPJ", cfg.empresa, "cnpj", { formatar: fmtDoc, placeholder: "00.000.000/0001-00" }),
      campo("CPF (só se for pessoa física)", cfg.empresa, "cpf", { formatar: fmtDoc }),
      campo("Quem responde sobre dados pessoais (LGPD)", cfg.empresa, "encarregadoDados", { largo: true, ajuda: "Opcional. Se vazio, usa o e-mail ou o WhatsApp da loja." })
    ]));
    var d = el("div", "grade2");
    d.appendChild(campo("Data de revisão das políticas", cfg.legal, "atualizadoEm"));
    var hojeBtn = botao("Usar a data de hoje", "btn btn--peq btn--contorno", function () { cfg.legal.atualizadoEm = hoje(); alterado(); desenharConteudo(); });
    var cx = el("div", "campo"); cx.appendChild(el("span", "campo__rotulo", " ")); cx.appendChild(hojeBtn); d.appendChild(cx);
    a.appendChild(el("h3", "", "Políticas"));
    a.appendChild(d);
    a.appendChild(el("div", "adm-nota", "As páginas de Trocas, Privacidade e Termos são modelos preenchidos com estes dados. Peça a revisão de um advogado ou contador antes de vender."));
    return a;
  }

  /* ---------- Seção: Perguntas e depoimentos ---------- */
  function rConteudo() {
    var w = el("div");
    var b = cartao("Destaques da loja", "Frases curtas que aparecem na página inicial.");
    b.appendChild(editorLista(cfg.beneficios, [
      { rotulo: "Título", chave: "titulo" },
      { rotulo: "Texto", chave: "texto" }
    ], function () { return { titulo: "", texto: "" }; }, "Adicionar destaque"));
    w.appendChild(b);

    var f = cartao("Perguntas frequentes");
    f.appendChild(editorLista(cfg.faq, [
      { rotulo: "Pergunta", chave: "pergunta", op: { largo: true } },
      { rotulo: "Resposta", chave: "resposta", op: { tipo: "textarea", largo: true, linhas: 3 } }
    ], function () { return { pergunta: "", resposta: "" }; }, "Adicionar pergunta"));
    w.appendChild(f);

    var d = cartao("Depoimentos de clientes", "Coloque SOMENTE depoimentos reais. Lista vazia esconde a seção.");
    d.appendChild(editorLista(cfg.depoimentos, [
      { rotulo: "Nome", chave: "nome" },
      { rotulo: "Depoimento", chave: "texto", op: { tipo: "textarea", largo: true, linhas: 2 } }
    ], function () { return { nome: "", texto: "" }; }, "Adicionar depoimento"));
    w.appendChild(d);
    return w;
  }

  /* ---------- Seção: Produtos ---------- */
  function idUnico(base) {
    var id = slug(base), n = 2, ids = cfg.produtos.map(function (p) { return p.id; });
    var orig = id;
    while (ids.indexOf(id) > -1) { id = orig + "-" + n; n++; }
    return id;
  }
  function categorias() {
    var s = [];
    cfg.produtos.forEach(function (p) { if (p.categoria && s.indexOf(p.categoria) === -1) s.push(p.categoria); });
    return s;
  }
  function brl(n) { return "R$ " + Number(n || 0).toFixed(2).replace(".", ","); }

  function painelProduto(p, i) {
    var det = el("details", "prod");
    det.open = !!abertos[p.id];
    det.addEventListener("toggle", function () { abertos[p.id] = det.open; });

    var sum = el("summary");
    var mini = el("span", "prod__mini");
    var nomeEl = el("span", "prod__nome", p.nome || "Novo produto");
    var precoEl = el("span", "prod__preco", brl(p.preco));
    function atualizarResumo() {
      nomeEl.textContent = p.nome || "Novo produto";
      precoEl.textContent = brl(p.preco);
      mini.textContent = "";
      var f = fotosDe(p)[0];
      if (f) mini.appendChild(miniatura(f)); else mini.textContent = (p.nome || "?").charAt(0).toUpperCase();
    }
    sum.appendChild(mini); sum.appendChild(nomeEl); sum.appendChild(precoEl);
    det.appendChild(sum);

    var corpo = el("div", "prod__corpo");
    var dl = el("datalist"); dl.id = "cats-" + p.id;
    categorias().forEach(function (c) { var o = el("option"); o.value = c; dl.appendChild(o); });
    corpo.appendChild(dl);

    var gCat = campo("Categoria", p, "categoria", { ajuda: "Produtos com a mesma categoria ficam juntos no filtro." });
    gCat.querySelector("input").setAttribute("list", dl.id);
    corpo.appendChild(grade([
      campo("Nome do produto", p, "nome", { aoMudar: atualizarResumo }),
      gCat,
      campo("Preço (R$)", p, "preco", { tipo: "preco", aoMudar: atualizarResumo }),
      campo("Preço antigo (aparece riscado)", p, "precoAntigo", { tipo: "preco", opcional: true }),
      campo("Estoque", p, "estoque", { tipo: "numero", opcional: true, ajuda: "Vazio = sem controle. 0 = esgotado. Com 5 ou menos aparece “Restam N”." }),
      campo("Prazo só deste produto (opcional)", p, "prazo"),
      campo("Descrição curta", p, "descricao", { tipo: "textarea", linhas: 2, largo: true }),
      campo("Mostrar etiqueta “Destaque”", p, "destaque", { tipo: "checkbox", opcional: true }),
      campo("Esgotado (desativa a compra)", p, "esgotado", { tipo: "checkbox", opcional: true })
    ]));

    corpo.appendChild(el("h3", "", "Fotos"));
    corpo.appendChild(el("p", "ajuda", "A primeira é a principal. As fotos são reduzidas e convertidas para WebP automaticamente."));
    corpo.appendChild(editorFotos(p, atualizarResumo));

    corpo.appendChild(el("h3", "", "Variações (tamanho, cor…)"));
    if (!p.variacoes) p.variacoes = [];
    corpo.appendChild(editorLista(p.variacoes, [
      { rotulo: "Nome da variação", chave: "nome", op: { placeholder: "Tamanho" } },
      { rotulo: "Opções (separe por vírgula)", chave: "opcoes", op: { tipo: "csv", placeholder: "P, M, G" } }
    ], function () { return { nome: "", opcoes: [] }; }, "Adicionar variação"));

    corpo.appendChild(el("h3", "", "Descrição completa e ficha técnica"));
    corpo.appendChild(grade([
      campo("Descrição (um parágrafo por linha)", p, "detalhes", { tipo: "linhas", linhas: 4, largo: true }),
      campo("Ficha técnica (uma por linha, no formato Nome: valor)", p, "ficha", { tipo: "ficha", linhas: 4, largo: true }),
      campo("Link de pagamento (opcional, botão “Comprar agora”)", p, "linkPagamento", { largo: true, placeholder: "https://link.mercadopago.com.br/..." })
    ]));

    var av = el("details");
    av.appendChild(el("summary", "", "Avaliações de clientes (somente reais)"));
    if (!p.avaliacoes) p.avaliacoes = [];
    av.appendChild(editorLista(p.avaliacoes, [
      { rotulo: "Nome", chave: "nome" },
      { rotulo: "Nota (1 a 5)", chave: "nota", op: { tipo: "numero" } },
      { rotulo: "Data", chave: "data", op: { placeholder: "10/12/2026" } },
      { rotulo: "Comentário", chave: "texto", op: { tipo: "textarea", linhas: 2 } }
    ], function () { return { nome: "", nota: 5, texto: "", data: "" }; }, "Adicionar avaliação"));
    corpo.appendChild(av);

    var rod = el("div", "prod__rodape");
    var sobe = botao("↑ Subir", "btn btn--peq btn--fantasma", function () { moverProduto(i, -1); }); sobe.disabled = i === 0;
    var desce = botao("↓ Descer", "btn btn--peq btn--fantasma", function () { moverProduto(i, 1); }); desce.disabled = i === cfg.produtos.length - 1;
    rod.appendChild(sobe); rod.appendChild(desce);
    rod.appendChild(botao("Duplicar", "btn btn--peq btn--fantasma", function () {
      var c = JSON.parse(JSON.stringify(p)); c.id = idUnico(p.nome + " copia"); c.nome = p.nome + " (cópia)";
      cfg.produtos.splice(i + 1, 0, c); abertos[c.id] = true; alterado(); desenharConteudo();
    }));
    rod.appendChild(botao("Excluir produto", "btn btn--peq btn--perigo", function () {
      if (!window.confirm("Excluir “" + (p.nome || "este produto") + "”?")) return;
      cfg.produtos.splice(i, 1); alterado(); desenharConteudo();
    }));
    corpo.appendChild(rod);

    det.appendChild(corpo);
    atualizarResumo();
    return det;
  }
  function moverProduto(i, d) {
    var l = cfg.produtos, t = l[i]; l[i] = l[i + d]; l[i + d] = t;
    alterado(); desenharConteudo();
  }
  function rProdutos() {
    var w = el("div");
    var topo = cartao("Produtos", "Clique em um produto para editar. A ordem daqui é a ordem “Em destaque” da loja.");
    topo.appendChild(botao("+ Novo produto", "btn btn--primario btn--peq", function () {
      var p = { id: idUnico("produto"), nome: "", descricao: "", preco: 0, categoria: categorias()[0] || "" };
      cfg.produtos.push(p); abertos[p.id] = true; alterado(); desenharConteudo();
      window.scrollTo(0, document.body.scrollHeight);
    }));
    w.appendChild(topo);
    cfg.produtos.forEach(function (p, i) { w.appendChild(painelProduto(p, i)); });
    return w;
  }

  /* ---------- Arquivos ---------- */
  function caminhoHandle(h, path, criar) {
    var partes = path.split("/"), ult = partes.pop(), p = Promise.resolve(h);
    partes.forEach(function (n) { p = p.then(function (d) { return d.getDirectoryHandle(n, { create: !!criar }); }); });
    return p.then(function (d) { return d.getFileHandle(ult, { create: !!criar }); });
  }
  function lerArquivo(h, path) { return caminhoHandle(h, path, false).then(function (fh) { return fh.getFile(); }); }
  function lerTexto(h, path) { return lerArquivo(h, path).then(function (f) { return f.text(); }); }
  function escrever(h, path, dados) {
    return caminhoHandle(h, path, true).then(function (fh) {
      return fh.createWritable().then(function (w) { return w.write(dados).then(function () { return w.close(); }); });
    });
  }

  function interpretar(texto) {
    var obj = new Function("window", texto + "\n;return window.SITE;")({});
    if (!obj || typeof obj !== "object") throw new Error("config inválido");
    return JSON.parse(JSON.stringify(obj));
  }
  function completar(c) {
    c.hero = c.hero || {};
    c.empresa = c.empresa || {};
    c.pagamento = c.pagamento || {};
    c.pagamento.parcelas = c.pagamento.parcelas || { max: 1, parcelaMinima: 0, semJuros: false };
    c.frete = c.frete || {};
    c.frete.retirada = c.frete.retirada || { ativa: false, texto: "Retirar na loja (grátis)" };
    c.frete.regras = c.frete.regras || [];
    c.trocas = c.trocas || {};
    c.rastreio = c.rastreio || {};
    c.legal = c.legal || {};
    c.beneficios = c.beneficios || [];
    c.faq = c.faq || [];
    c.depoimentos = c.depoimentos || [];
    c.produtos = c.produtos || [];
    if (c.url == null) c.url = "";
    return c;
  }

  function limpar() {
    var c = JSON.parse(JSON.stringify(cfg));
    c.whatsapp = fmtWhats(c.whatsapp || "");
    c.produtos = c.produtos.map(function (p) {
      ["precoAntigo", "estoque", "prazo", "linkPagamento", "imagem", "categoria"].forEach(function (k) {
        if (p[k] === "" || p[k] == null) delete p[k];
      });
      ["destaque", "esgotado"].forEach(function (k) { if (!p[k]) delete p[k]; });
      if (!p.precoAntigo || p.precoAntigo <= p.preco) delete p.precoAntigo;
      if (Array.isArray(p.variacoes)) p.variacoes = p.variacoes.filter(function (v) { return v.nome && v.opcoes && v.opcoes.length; });
      if (Array.isArray(p.avaliacoes)) {
        p.avaliacoes = p.avaliacoes.filter(function (a) { return a.texto || a.nome; }).map(function (a) {
          a.nota = Math.min(5, Math.max(1, Math.round(Number(a.nota) || 5))); return a;
        });
      }
      ["imagens", "variacoes", "detalhes", "avaliacoes"].forEach(function (k) { if (Array.isArray(p[k]) && !p[k].length) delete p[k]; });
      if (p.ficha && !Object.keys(p.ficha).length) delete p.ficha;
      return p;
    });
    c.frete.regras = c.frete.regras.filter(function (r) { return r.cepDe && r.cepAte; }).map(function (r) {
      r.cepDe = soDigitos(r.cepDe); r.cepAte = soDigitos(r.cepAte); r.valor = Number(r.valor) || 0; return r;
    });
    c.beneficios = c.beneficios.filter(function (b) { return b.titulo || b.texto; });
    c.faq = c.faq.filter(function (f) { return f.pergunta && f.resposta; });
    c.depoimentos = c.depoimentos.filter(function (d) { return d.texto; });
    return c;
  }

  function gerarConfig(c) { return CABECALHO + "window.SITE = " + JSON.stringify(c, null, 2) + ";\n"; }

  function trocarTag(html, regex, valor) { return html.replace(regex, function (m, a, b) { return a + valor + b; }); }
  function atualizarIndex(html, c) {
    var titulo = c.nome + (c.slogan ? " – " + c.slogan : "");
    html = html.replace(/<title>[\s\S]*?<\/title>/, function () { return "<title>" + esc(titulo) + "</title>"; });
    html = trocarTag(html, /(<meta name="description" content=")[^"]*(")/, esc(c.descricao || ""));
    html = trocarTag(html, /(<meta property="og:title" content=")[^"]*(")/, esc(c.nome));
    html = trocarTag(html, /(<meta property="og:description" content=")[^"]*(")/, esc(c.descricao || ""));
    if (c.url) html = trocarTag(html, /(<meta property="og:image" content=")[^"]*(")/, esc(c.url + "img/compartilhar.png"));
    return html;
  }
  function gerarSitemap(u) {
    var paginas = ["", "trocas-e-devolucoes.html", "politica-de-privacidade.html", "termos-de-uso.html"];
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      paginas.map(function (p) { return "  <url><loc>" + esc(u + p) + "</loc></url>"; }).join("\n") + "\n</urlset>\n";
  }

  function baixar(nome, blob) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click(); a.remove();
  }

  // produto novo criado com id provisório ("produto", "produto-2"): troca pelo nome quando salvar
  function renomearIdsProvisorios() {
    cfg.produtos.forEach(function (p) {
      if (/^produto(-\d+)?$/.test(p.id) && p.nome) {
        var outros = cfg.produtos.filter(function (x) { return x !== p; }).map(function (x) { return x.id; });
        var base = slug(p.nome), id = base, n = 2;
        while (outros.indexOf(id) > -1) { id = base + "-" + n; n++; }
        abertos[id] = abertos[p.id]; p.id = id;
      }
    });
  }

  function salvar() {
    renomearIdsProvisorios();
    var c = limpar();
    var texto = gerarConfig(c);
    var caminhos = Object.keys(novas);
    $("salvar").disabled = true;
    aviso("Salvando…");

    if (!raiz) {
      baixar("config.js", new Blob([texto], { type: "text/javascript" }));
      caminhos.forEach(function (p, i) {
        setTimeout(function () { baixar(p.split("/").pop(), novas[p]); }, 300 * (i + 1));
      });
      sujo = false;
      aviso("Arquivos baixados. Copie config.js para a pasta js/ e as fotos para a pasta img/.", "ok");
      $("salvar").disabled = false;
      return;
    }

    var cadeia = Promise.resolve();
    caminhos.forEach(function (p) { cadeia = cadeia.then(function () { return escrever(raiz, p, novas[p]); }); });
    cadeia = cadeia.then(function () { return escrever(raiz, "js/config.js", texto); });
    cadeia = cadeia.then(function () {
      return lerTexto(raiz, "index.html").then(function (h) {
        var n = atualizarIndex(h, c);
        return n !== h ? escrever(raiz, "index.html", n) : null;
      }).catch(function () { /* index.html não encontrado: ignora */ });
    });
    if (c.url) {
      cadeia = cadeia.then(function () { return escrever(raiz, "sitemap.xml", gerarSitemap(c.url)); });
      cadeia = cadeia.then(function () {
        return escrever(raiz, "robots.txt", "User-agent: *\nAllow: /\nDisallow: /admin.html\nSitemap: " + c.url + "sitemap.xml\n");
      });
    }
    cadeia.then(function () {
      novas = {}; sujo = false;
      aviso("Salvo! Agora, no terminal: bash publicar.sh", "ok");
      $("salvar").disabled = true;
    }).catch(function (e) {
      aviso("Não consegui salvar: " + (e && e.message ? e.message : e), "erro");
      $("salvar").disabled = false;
    });
  }

  /* ---------- Abertura ---------- */
  function iniciar(c, h) {
    cfg = completar(c); raiz = h || null; novas = {}; urls = {}; abertos = {}; sujo = false;
    $("inicio").hidden = true; $("painel").hidden = false;
    $("salvar").disabled = true;
    aba = "checklist"; desenharAbas(); desenharConteudo();
    aviso(h ? "Pasta aberta." : "config.js carregado (modo download).", "ok");
  }

  function abrirPasta() {
    window.showDirectoryPicker({ mode: "readwrite" }).then(function (h) {
      return lerTexto(h, "js/config.js").then(function (t) {
        return lerArquivo(h, "index.html").then(function () { return iniciar(interpretar(t), h); });
      }).catch(function (e) {
        if (e && e.name === "AbortError") return;
        aviso("Essa não parece ser a pasta da loja (precisa ter index.html e js/config.js).", "erro");
      });
    }).catch(function () { /* cancelado */ });
  }

  $("salvar").addEventListener("click", salvar);
  if (typeof window.showDirectoryPicker === "function") {
    $("abrirPasta").addEventListener("click", abrirPasta);
  } else {
    $("abrirPasta").disabled = true;
    $("semApi").hidden = false; $("blocoArquivo").hidden = false;
  }
  $("arquivoConfig").addEventListener("change", function (e) {
    var f = e.target.files[0]; if (!f) return;
    f.text().then(function (t) { iniciar(interpretar(t), null); }).catch(function () { aviso("Não consegui ler esse arquivo.", "erro"); });
  });
})();

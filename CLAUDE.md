# CLAUDE.md

Site estático de vendas (HTML, CSS e JS puros, sem build, sem CDN). Interface, mensagens e commits em português do Brasil.

- Todo ajuste de conteúdo vai em `js/config.js` (window.SITE). Campo vazio esconde o elemento.
- Caminhos sempre relativos (GitHub Pages serve dentro de /nome-do-repositorio/).
- Sem script inline nem `onclick=`; todo JS em arquivo. Dados do config entram no DOM com `textContent`, nunca `innerHTML`.
- Pedido: o carrinho monta a mensagem e abre `wa.me`. Não guardamos dados de clientes (o carrinho fica só no `localStorage` do aparelho).
- Respeitar `prefers-reduced-motion`. Conferir em 375 px e 1280 px a cada entrega.
- Fontes em `fonts/` (WOFF2 de Sora e Inter, via @fontsource-variable).

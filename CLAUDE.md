# CLAUDE.md – regras deste projeto (loja online estática)

## Regras
- HTML, CSS e JS puros. Sem build, sem framework, sem CDN.
- Fontes e imagens dentro do projeto. Caminhos sempre relativos (nunca começar com `/`).
- Toda a configuração fica em `js/config.js` (`window.SITE`). Campo vazio esconde o elemento.
- Sem scripts inline. Scripts em `js/`.
- Contato e pedidos por WhatsApp (`wa.me`). Pagamento por Pix/cartão combinado na conversa ou por `linkPagamento` do produto.
- Respeitar `prefers-reduced-motion`.
- Conferir em 375 px e 1280 px, sem erros no console, sem rolagem horizontal.
- Visual próprio, interface em português do Brasil.
- Nunca colocar avaliações, depoimentos, preços de frete ou dados de empresa inventados como padrão.
- O carrinho usa `localStorage` (chave `loja-carrinho-v2`) sempre dentro de try/catch.

## Ao mudar algo
- Atualizar `README.md` e `docs/DECISOES.md`.
- Se mudar dados coletados, cookies ou terceiros, atualizar `politica-de-privacidade.html`.
- Teste local: `python3 -m http.server 8000`.

## Painel (admin.html)
- Edita `js/config.js` por formulários e grava direto na pasta (File System Access API, Chrome/Edge). Sem servidor.
- Ao salvar também atualiza título/descrição/og do `index.html`, `sitemap.xml` e `robots.txt` (se `url` estiver preenchida).
- Campos novos no config precisam de um campo correspondente em `js/admin.js`; o que o painel não mostra é preservado ao salvar.
- `admin.html` é `noindex` e não tem link no site.
- `publicar.sh` faz add, commit e push.

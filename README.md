# Loja online (site estático)

Site de vendas em HTML, CSS e JavaScript puros: catálogo, busca, filtro por categoria, carrinho e pedido finalizado pelo WhatsApp. Sem servidor, sem banco, sem build e sem CDN.

## Como ver no computador

Dentro desta pasta, escolha uma forma:

- Python: `python -m http.server 8081` (Mac/Linux: `python3`) e abra http://localhost:8081
- VS Code: extensão **Live Server**, botão *Go Live*
- Docker (opcional): `docker compose up` com um `docker-compose.yml` nginx apontando para esta pasta

Para ver no celular: mesmo Wi-Fi, abra `http://IP-DO-COMPUTADOR:8081`.

## O que trocar (tudo em `js/config.js`)

1. `nome`, `slogan`, `descricao` e os textos do `hero`
2. `whatsapp` (formato `5511999999999`). Enquanto vazio, o botão "Finalizar pelo WhatsApp" fica escondido
3. `produtos`: nome, descrição, preço, categoria e imagem (ponha as fotos em `img/` e use caminho relativo, ex.: `img/camiseta.jpg`)
4. `instagram`, `facebook`, `email`, `endereco`, `horario`, `faq`, `depoimentos`

Campo vazio faz a parte correspondente sumir.

Também troque: `<title>` e textos de `og:` no `index.html`, as cores em `:root` do `css/site.css` e a imagem `img/compartilhar.png` (1200x630). Depois de publicar, coloque o endereço completo no `og:image`.

## Estrutura

```text
index.html        página única
css/site.css      estilos (cores e fontes nas variáveis de :root)
js/config.js      único arquivo de ajustes (window.SITE)
js/inicio.js      marca que o JavaScript está ligado
js/site.js        catálogo, carrinho, menu, FAQ
img/              favicon, imagem de compartilhamento, fotos dos produtos
fonts/            Sora e Inter (WOFF2)
.nojekyll         necessário para o GitHub Pages
```

## Publicar no GitHub Pages

1. Crie um repositório público no GitHub.
2. Na pasta: `git init`, `git add .`, `git commit -m "Primeira versão da loja"`, `git branch -M main`, `git remote add origin https://github.com/SEU-USUARIO/NOME.git`, `git push -u origin main`
3. No repositório: *Settings → Pages → Deploy from a branch → main → / (root)*.
4. O endereço sai em 1 a 2 minutos: `https://SEU-USUARIO.github.io/NOME/`

Todos os caminhos são relativos (nunca começam com `/`), por isso funciona dentro de `/NOME/`.

Para loja de cliente real, prefira Cloudflare Pages ou Netlify.

## Pendências

- Colocar o WhatsApp definitivo, os produtos reais e as fotos
- Definir cores e logo da marca
- Trocar a imagem de compartilhamento

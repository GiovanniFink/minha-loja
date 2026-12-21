# Minha Loja – site de vendas online

Loja estática em HTML, CSS e JavaScript puros. Sem build, sem CDN, sem servidor.
Os pedidos são enviados por WhatsApp (`wa.me`) e o carrinho fica salvo no aparelho do cliente.

Endereço atual (teste): https://giovannifink.github.io/minha-loja/

## Jeito mais fácil: Painel da loja

1. Abra `admin.html` no **Chrome ou Edge** (dois cliques no arquivo, ou `http://localhost:8000/admin.html`).
2. Clique em **Abrir pasta da loja** e escolha esta pasta.
3. Edite nome, WhatsApp, produtos, preços, fotos, frete, empresa, perguntas... e clique em **Salvar**.
4. Publique com `bash publicar.sh` (veja abaixo).

O painel redimensiona as fotos e converte para WebP, formata WhatsApp/CNPJ/Instagram sozinho, avisa o que ainda falta
(aba "Começar") e, ao salvar, atualiza também o título e as prévias de link do `index.html`, o `sitemap.xml` e o `robots.txt`.
Em outros navegadores o painel baixa o `config.js` e as fotos para você copiar para `js/` e `img/`.
O `js/config.js` continua podendo ser editado à mão; o painel só reescreve o arquivo (os comentários explicativos são trocados por um cabeçalho curto).

## O que tem

- Catálogo com busca, categorias, ordenação e filtro de promoções
- Página do produto (janela): galeria, variações (tamanho/cor), estoque, ficha técnica, avaliações, link direto `#produto-ID`
- Preço no Pix com desconto e parcelamento calculado
- Carrinho com frete por faixa de CEP, retirada na loja e escolha Pix/cartão
- Mensagem do pedido pronta para o WhatsApp (itens, frete, pagamento e total)
- Seção "Acompanhar pedido", dúvidas frequentes e depoimentos (só aparecem se preenchidos)
- Botão Compartilhar no produto e dados estruturados para o Google (preço e disponibilidade)
- Rodapé com dados da empresa e páginas de Trocas e devoluções, Privacidade e Termos

## Estrutura

```
index.html                    loja
admin.html                    painel para editar a loja (uso local)
publicar.sh                   publica no GitHub com um comando
trocas-e-devolucoes.html      política de trocas (CDC)
politica-de-privacidade.html  LGPD
termos-de-uso.html            termos de uso e compra
css/site.css                  estilos
js/config.js                  TODA a configuração (edite só este arquivo)
js/site.js                    lógica da loja
js/admin.js, css/admin.css    painel da loja
js/legal.js                   preenche as páginas legais com os dados do config
js/inicio.js                  marca que o JS está ligado
fonts/ img/                   fontes e imagens locais
docs/DECISOES.md              decisões do projeto
```

## Como configurar

Pelo painel (acima) ou direto em `js/config.js`. Campo vazio = o elemento some do site.

1. `whatsapp` (com 55 + DDD, só números): sem ele o botão de enviar pedido fica oculto
2. `empresa` (razão social e CNPJ ou CPF) e `endereco`: a lei exige esses dados no site
3. `produtos`: nome, preço, `precoAntigo`, `imagem`/`imagens`, `variacoes`, `estoque`, `ficha`, `avaliacoes`
4. `pagamento` (desconto do Pix, parcelas), `frete` (`regras` por CEP, `gratisAcima`, `retirada`), `trocas`, `rastreio`
5. `faq` e `depoimentos`. Só coloque avaliações e depoimentos reais.

Fotos: coloque em `img/` e use caminho relativo (`img/produto-01.jpg`). Prefira WebP/JPG de até 150 KB.

## Testar no seu computador

Extraia tudo e abra `index.html`, ou rode na pasta do projeto: `python3 -m http.server 8000` e acesse http://localhost:8000.

## Publicar / atualizar

No terminal, dentro da pasta do projeto:

```
bash publicar.sh
```

Ele mostra o que mudou, pergunta uma descrição (Enter usa a data), faz o commit e o push.
Se preferir manual: `git add .`, `git commit -m "mensagem"`, `git push`.
Para não digitar o token toda vez: `git config --global credential.helper 'cache --timeout=28800'`.
O GitHub Pages atualiza em 1 a 2 minutos (use Ctrl+F5 para ver a versão nova).

## Aviso importante

- O GitHub Pages não permite uso comercial/e-commerce nos termos dele. Serve para testes. Para vender de verdade, migre para Cloudflare Pages (ou hospedagem própria), mantendo os mesmos arquivos.
- As páginas legais são modelos. Revise com um advogado e com o contador (inclusive a emissão de nota fiscal conforme o regime tributário).
- Se adicionar análise de visitas, pixel ou outros cookies, atualize a política de privacidade e inclua um aviso de cookies com consentimento.

# Minha Loja – site de vendas online

Loja estática em HTML, CSS e JavaScript puros. Sem build, sem CDN, sem servidor.
Os pedidos são enviados por WhatsApp (`wa.me`) e o carrinho fica salvo no aparelho do cliente.

Endereço atual (teste): https://giovannifink.github.io/minha-loja/

## O que tem

- Catálogo com busca, categorias, ordenação e filtro de promoções
- Página do produto (janela): galeria, variações (tamanho/cor), estoque, ficha técnica, avaliações, link direto `#produto-ID`
- Preço no Pix com desconto e parcelamento calculado
- Carrinho com frete por faixa de CEP, retirada na loja e escolha Pix/cartão
- Mensagem do pedido pronta para o WhatsApp (itens, frete, pagamento e total)
- Seção "Acompanhar pedido", dúvidas frequentes e depoimentos (só aparecem se preenchidos)
- Rodapé com dados da empresa e páginas de Trocas e devoluções, Privacidade e Termos

## Estrutura

```
index.html                    loja
trocas-e-devolucoes.html      política de trocas (CDC)
politica-de-privacidade.html  LGPD
termos-de-uso.html            termos de uso e compra
css/site.css                  estilos
js/config.js                  TODA a configuração (edite só este arquivo)
js/site.js                    lógica da loja
js/legal.js                   preenche as páginas legais com os dados do config
js/inicio.js                  marca que o JS está ligado
fonts/ img/                   fontes e imagens locais
docs/DECISOES.md              decisões do projeto
```

## Como configurar

Abra `js/config.js` e preencha. Campo vazio = o elemento some do site.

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
git add .
git commit -m "descreva o que mudou"
git push
```

O GitHub Pages atualiza em 1 a 2 minutos (use Ctrl+F5 para ver a versão nova).

## Aviso importante

- O GitHub Pages não permite uso comercial/e-commerce nos termos dele. Serve para testes. Para vender de verdade, migre para Cloudflare Pages (ou hospedagem própria), mantendo os mesmos arquivos.
- As páginas legais são modelos. Revise com um advogado e com o contador (inclusive a emissão de nota fiscal conforme o regime tributário).
- Se adicionar análise de visitas, pixel ou outros cookies, atualize a política de privacidade e inclua um aviso de cookies com consentimento.

# Decisões do projeto

## Stack
HTML/CSS/JS puros, sem build e sem CDN, seguindo o guia de práticas do irmão. Fontes Sora e Inter (WOFF2, subset latin) servidas localmente.

## Pedido por WhatsApp
Sem backend nem gateway. O carrinho gera uma mensagem para `wa.me` com itens, frete, forma de pagamento e total. Pagamento combinado na conversa ou via `linkPagamento` (link de pagamento do banco/gateway) por produto.

## Pagamento
Pix com desconto percentual (`pagamento.pixDesconto`) e parcelamento calculado em `pagamento.parcelas` (máximo, parcela mínima, sem juros). A cobrança real é feita fora do site.

## Frete
Sem API externa: faixas de CEP em `frete.regras` (valor e prazo), frete grátis acima de um valor e retirada na loja. CEP fora das faixas: o cliente é orientado a falar com a loja.

## Página do produto
Janela `<dialog>` com link direto `#produto-ID`. Variações, estoque (limita a quantidade no carrinho), ficha técnica e avaliações vêm do config.

## Conteúdo que não vem pronto
Avaliações, depoimentos, regras de frete e dados da empresa começam vazios. Mostrar conteúdo falso como se fosse real é enganoso e ilegal.

## Páginas legais
Modelos com base no Decreto 7.962/2013, CDC (art. 49 e 18/26) e LGPD, preenchidos por `js/legal.js` a partir do config. Devem ser revisados por advogado/contador. Sem cookies de rastreamento, por isso não há banner de cookies; se adicionar análise ou pixels, incluir banner com consentimento e atualizar a política.

## Painel local em vez de CMS
Para o dono editar sem código e sem servidor: `admin.html` usa a File System Access API para ler e escrever `js/config.js` e as fotos na pasta do projeto. Fotos viram WebP de até 1000 px. Sem banco de dados nem login (nada fica no ar). Limitação: só Chrome/Edge salvam direto; nos outros o painel baixa os arquivos.

## Publicação
`publicar.sh` (add, commit, push). O Pages publica a partir da branch `main`.

## SEO e prévias
`index.html` é estático, então título e prévias de link (og:) são reescritos pelo painel ao salvar. Dados estruturados (schema.org Product) são gerados no navegador por `js/site.js`. `sitemap.xml` e `robots.txt` são gerados quando `url` está preenchida.

## Hospedagem
GitHub Pages só para testes (os termos dele proíbem e-commerce). Para vender: Cloudflare Pages. O Vercel Hobby é não comercial.

## Pendências do dono da loja
- Preencher `whatsapp`, `empresa`, `endereco`, produtos reais, fotos, frete e pagamento
- Definir emissão de nota fiscal com o contador
- Trocar o token de acesso do GitHub usado no `git push` por um novo (apagar o antigo em github.com/settings/tokens)

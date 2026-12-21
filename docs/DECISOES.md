# Decisões

- **Pedido pelo WhatsApp em vez de pagamento no site.** Sem servidor nem banco, como manda o padrão. Se for preciso cobrar online, adicionar links de pagamento (Pix, Mercado Pago, Stripe) por produto no `config.js`.
- **Produtos de exemplo sem foto.** Sem `imagem`, o card mostra a inicial do nome. Trocar pelos produtos reais.
- **WhatsApp vazio por padrão.** Para não enviar mensagens a um número inventado; o botão de finalizar só aparece quando `whatsapp` é preenchido.
- **Visual neutro (off-white, grafite e laranja-avermelhado, fontes Sora e Inter).** Cores nas variáveis de `:root` em `css/site.css`.
- **Carrinho salvo em `localStorage`** (com try/catch), só no aparelho do cliente.

/*
  ÚNICO ARQUIVO DE AJUSTES DO SITE.
  Troque os textos, os produtos e os contatos aqui. Não precisa mexer no resto.
  Campo vazio ("") faz a parte correspondente sumir do site.
*/
window.SITE = {
  nome: "Minha Loja",
  slogan: "Peça pelo celular em poucos toques",
  descricao: "Escolha seus produtos, monte o pedido e finalize direto no WhatsApp.",

  // WhatsApp no formato 55 + DDD + número, só números. Ex.: 5511999999999
  // Enquanto estiver vazio, o carrinho funciona mas o botão de finalizar fica escondido.
  whatsapp: "",
  instagram: "", // endereço completo, ex.: https://instagram.com/minhaloja
  facebook: "",
  email: "",
  endereco: "", // ex.: "Rua Exemplo, 123 – Centro, Cidade/UF"
  horario: "", // ex.: "Seg a Sex, 9h às 18h"

  hero: {
    etiqueta: "Compre online, sem complicação",
    titulo: "Tudo o que você precisa, a um toque de distância.",
    texto: "Veja os produtos, adicione ao carrinho e envie o pedido pelo WhatsApp. Atendimento rápido e humano.",
    botaoPrincipal: "Ver produtos",
    botaoSecundario: "Falar no WhatsApp"
  },

  // Mensagens usadas no pedido pelo WhatsApp
  mensagemPedido: "Olá! Gostaria de fazer este pedido:",
  mensagemContato: "Olá! Vim pelo site e gostaria de mais informações.",

  // Formas de pagamento e entrega (aparece na seção "Como comprar" e no carrinho)
  pagamento: "Pix, cartão ou dinheiro – combinamos pelo WhatsApp.",
  entrega: "Retirada ou entrega – combinamos o frete pelo WhatsApp.",

  /*
    Produtos de EXEMPLO. Troque pelos seus.
    - preco: número (use ponto): 49.9
    - precoAntigo: opcional, aparece riscado
    - imagem: caminho relativo dentro de img/, ex.: "img/produto-1.jpg" (vazio = mostra a inicial do nome)
    - destaque: true mostra a etiqueta "Destaque"
    - esgotado: true desativa o botão de comprar
  */
  produtos: [
    { id: "p1", nome: "Produto exemplo 01", descricao: "Descrição curta do produto, com o que ele tem de melhor.", preco: 49.9, precoAntigo: 59.9, categoria: "Categoria A", imagem: "", destaque: true },
    { id: "p2", nome: "Produto exemplo 02", descricao: "Explique em uma ou duas linhas para que serve.", preco: 89.0, categoria: "Categoria A", imagem: "" },
    { id: "p3", nome: "Produto exemplo 03", descricao: "Um bom texto vende mais que uma foto sozinha.", preco: 129.9, categoria: "Categoria B", imagem: "", destaque: true },
    { id: "p4", nome: "Produto exemplo 04", descricao: "Informe tamanho, cor ou sabor quando fizer sentido.", preco: 24.5, categoria: "Categoria B", imagem: "" },
    { id: "p5", nome: "Produto exemplo 05", descricao: "Produto com estoque acabado fica visível, mas sem compra.", preco: 69.0, categoria: "Categoria C", imagem: "", esgotado: true },
    { id: "p6", nome: "Produto exemplo 06", descricao: "Use a mesma categoria para agrupar e filtrar na loja.", preco: 39.9, precoAntigo: 49.9, categoria: "Categoria C", imagem: "" }
  ],

  beneficios: [
    { titulo: "Pedido em minutos", texto: "Monte o carrinho e envie. Sem cadastro, sem senha." },
    { titulo: "Atendimento direto", texto: "Você conversa com a loja pelo WhatsApp, do início ao fim." },
    { titulo: "Pagamento facilitado", texto: "Combinamos a melhor forma de pagar com você." }
  ],

  faq: [
    { pergunta: "Como faço um pedido?", resposta: "Adicione os produtos ao carrinho, toque em finalizar e envie a mensagem pronta pelo WhatsApp. Confirmamos tudo com você por lá." },
    { pergunta: "Quais as formas de pagamento?", resposta: "Combinamos pelo WhatsApp na hora de confirmar o pedido." },
    { pergunta: "Como funciona a entrega?", resposta: "Informe seu endereço na conversa e passamos o prazo e o valor do frete." }
  ],

  // Opcional: deixe a lista vazia para esconder a seção.
  depoimentos: []
};

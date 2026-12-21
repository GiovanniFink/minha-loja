/*
  ÚNICO ARQUIVO DE AJUSTES DO SITE.
  Troque textos, produtos, pagamento, frete e dados da empresa aqui.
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
  endereco: "", // ex.: "Rua Exemplo, 123 – Centro, Cidade/UF – CEP 00000-000"
  horario: "", // ex.: "Seg a Sex, 9h às 18h"

  /*
    DADOS DA EMPRESA (OBRIGATÓRIO POR LEI EM LOJA ONLINE – Decreto 7.962/2013)
    Preencha razão social e CNPJ (ou, se for pessoa física, nome e CPF), além do endereço acima.
    Aparecem no rodapé e nas páginas de políticas.
  */
  empresa: {
    razaoSocial: "", // ex.: "João da Silva ME"
    nomeFantasia: "", // ex.: "Minha Loja" (se vazio, usa o campo "nome")
    cnpj: "", // ex.: "00.000.000/0001-00"
    cpf: "", // use só se for pessoa física
    encarregadoDados: "" // opcional: nome/contato de quem responde sobre dados pessoais (LGPD)
  },

  hero: {
    etiqueta: "Compre online, sem complicação",
    titulo: "Tudo o que você precisa, a um toque de distância.",
    texto: "Veja os produtos, adicione ao carrinho e envie o pedido pelo WhatsApp. Atendimento rápido e humano.",
    botaoPrincipal: "Ver produtos",
    botaoSecundario: "Falar no WhatsApp"
  },

  mensagemPedido: "Olá! Gostaria de fazer este pedido:",
  mensagemContato: "Olá! Vim pelo site e gostaria de mais informações.",

  /*
    PAGAMENTO
    - texto: aparece em "Como comprar"
    - pixDesconto: % de desconto no Pix (0 = sem desconto)
    - parcelas: máximo de parcelas, valor mínimo da parcela e se é sem juros
      (só marque semJuros: true se você realmente absorve os juros)
  */
  pagamento: {
    texto: "Pix ou cartão: combinamos pelo WhatsApp na hora de confirmar o pedido.",
    pixDesconto: 5,
    parcelas: { max: 6, parcelaMinima: 30, semJuros: true }
  },

  /*
    FRETE
    - gratisAcima: valor do pedido a partir do qual o frete é grátis nas regiões atendidas (0 = desligado)
    - retirada: oferece retirada na loja
    - regras: faixas de CEP com valor e prazo. Sem regra para o CEP, o frete fica "a combinar".
      Exemplo (apague o "//" para usar):
      // { nome: "Minha cidade", cepDe: "13000000", cepAte: "13099999", valor: 12, prazo: "1 a 2 dias úteis" },
  */
  frete: {
    gratisAcima: 0,
    retirada: { ativa: false, texto: "Retirar na loja (grátis)" },
    regras: [],
    padrao: "Informaremos o valor do frete pelo WhatsApp antes de você pagar."
  },

  // Prazo de entrega mostrado na página do produto (cada produto pode ter o seu em "prazo")
  prazoEntrega: "Prazo informado no atendimento, conforme o seu CEP.",

  /*
    TROCAS E DEVOLUÇÕES
    O direito de arrependimento (7 dias após o recebimento) é lei e não pode ser reduzido.
    diasTroca: prazo da SUA política de troca por tamanho/cor/preferência (pode ser maior que a lei).
  */
  trocas: {
    diasTroca: 30,
    prazoReembolso: "até 10 dias úteis após recebermos o produto"
  },

  // Acompanhar o pedido. url: página de rastreio (ex.: dos Correios) ou vazio.
  rastreio: {
    texto: "Depois do envio, mandamos o código de rastreio pelo WhatsApp.",
    url: "",
    botao: "Rastrear meu pedido"
  },

  // Datas e textos das páginas de política
  legal: { atualizadoEm: "21/12/2026" },

  /*
    PRODUTOS DE EXEMPLO. Troque pelos seus.
    Campos:
    - id (único, sem espaços), nome, descricao (curta), preco (número com ponto: 49.9)
    - precoAntigo: opcional, aparece riscado
    - categoria
    - imagem: foto principal (ex.: "img/camiseta.jpg"). imagens: lista de fotos da galeria.
      Sem foto, aparece a inicial do nome.
    - detalhes: lista de parágrafos da descrição completa
    - ficha: tabela de características, ex.: { "Material": "Algodão", "Peso": "300 g" }
    - variacoes: ex.: [{ nome: "Tamanho", opcoes: ["P", "M", "G"] }]
    - estoque: número (0 = esgotado; vazio = sem controle). Com 5 ou menos aparece "Restam N".
    - prazo: prazo de entrega só deste produto
    - linkPagamento: link de pagamento (Mercado Pago, Pagar.me...) para o botão "Comprar agora"
    - avaliacoes: SOMENTE avaliações reais de clientes, ex.:
      [{ nome: "Maria S.", nota: 5, texto: "Chegou rápido!", data: "10/12/2026" }]
    - destaque: true mostra a etiqueta "Destaque"; esgotado: true desativa a compra
  */
  produtos: [
    { id: "p1", nome: "Camiseta Algodão Essencial", descricao: "Camiseta de algodão macio, corte reto e acabamento reforçado.", detalhes: ["Camiseta de uso diário, confortável e fácil de combinar. Tecido macio, que não encolhe na lavagem.", "Modelagem unissex. Lavar do avesso, em água fria."], ficha: { "Material": "100% algodão", "Modelagem": "Unissex", "Garantia": "30 dias" }, preco: 49.9, precoAntigo: 59.9, categoria: "Vestuário", imagem: "img/produto-01.svg", imagens: ["img/produto-01.svg", "img/produto-01b.svg"], destaque: true, variacoes: [{ nome: "Tamanho", opcoes: ["P", "M", "G"] }], estoque: 4 },
    { id: "p2", nome: "Caneca Cerâmica 300 ml", descricao: "Caneca resistente, boa para café, chá e chocolate quente.", preco: 89.0, categoria: "Casa", imagem: "img/produto-02.svg" },
    { id: "p3", nome: "Fone de Ouvido Bluetooth", descricao: "Som claro, bateria para o dia todo e almofadas confortáveis.", preco: 129.9, categoria: "Acessórios", imagem: "img/produto-03.svg", imagens: ["img/produto-03.svg", "img/produto-03b.svg"], destaque: true, variacoes: [{ nome: "Cor", opcoes: ["Preto", "Branco"] }] },
    { id: "p4", nome: "Vela Aromática de Baunilha", descricao: "Vela de cera vegetal em pote de vidro, com cerca de 40 horas de duração.", preco: 24.5, categoria: "Casa", imagem: "img/produto-04.svg" },
    { id: "p5", nome: "Garrafa Térmica 500 ml", descricao: "Mantém a bebida gelada por 12 horas ou quente por 6 horas.", preco: 69.0, categoria: "Acessórios", imagem: "img/produto-05.svg", esgotado: true },
    { id: "p6", nome: "Ecobag de Algodão Cru", descricao: "Sacola reforçada para compras, estudos e passeios.", preco: 39.9, precoAntigo: 49.9, categoria: "Vestuário", imagem: "img/produto-06.svg" }
  ],

  beneficios: [
    { titulo: "Pedido em minutos", texto: "Monte o carrinho e envie. Sem cadastro, sem senha." },
    { titulo: "Atendimento direto", texto: "Você conversa com a loja pelo WhatsApp, do início ao fim." },
    { titulo: "Pagamento facilitado", texto: "Combinamos a melhor forma de pagar com você." }
  ],

  faq: [
    { pergunta: "Como faço um pedido?", resposta: "Adicione os produtos ao carrinho, informe seu CEP, toque em finalizar e envie a mensagem pronta pelo WhatsApp. Confirmamos tudo com você por lá." },
    { pergunta: "Quais as formas de pagamento?", resposta: "Aceitamos Pix e cartão. O Pix tem desconto e o cartão pode ser parcelado, conforme mostrado em cada produto." },
    { pergunta: "Como funciona a entrega?", resposta: "Informe seu CEP no carrinho para ver o frete e o prazo. Se o seu CEP não estiver na tabela, passamos o valor pelo WhatsApp antes de você pagar." },
    { pergunta: "Posso trocar ou devolver?", resposta: "Sim. Você tem 7 dias após o recebimento para desistir da compra e também pode pedir troca conforme nossa política. Veja a página Trocas e devoluções." }
  ],

  // Opcional: SOMENTE depoimentos reais. Lista vazia esconde a seção.
  // Ex.: { nome: "Maria S.", texto: "Chegou rápido e do jeito que eu queria!" }
  depoimentos: []
};

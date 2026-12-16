// Cole aqui o link HTTPS do produto na Kiwify ou Cakto e publique a alteração.
// Uma string vazia mantém o resumo de prévia, sem cobrança.
const CHECKOUT_URL = "";
const WORKSHOP = {
  data: "",
  horario: "",
  formato: ""
};

// Deixe video vazio até receber cada gravação. Campos opcionais: nome, detalhe, legendas.
const RELATOS = [
  {
    titulo: "A primeira negociação",
    resumo: "Como é conversar com o vendedor pela primeira vez quando o carro pode ir a leilão?",
    capa: "assets/relatos/chaves.webp", video: ""
  },
  {
    titulo: "A escolha do carro",
    resumo: "Entre tantos anúncios, o que faz um veículo chamar a atenção de quem está procurando?",
    capa: "assets/relatos/escolha.webp", video: ""
  },
  {
    titulo: "O dia da visita",
    resumo: "O que muda na decisão de compra depois de ver o carro de perto?",
    capa: "assets/relatos/vistoria.webp", video: ""
  },
  {
    titulo: "A hora da proposta",
    resumo: "Como lidar com a dúvida entre fazer uma nova oferta e seguir procurando?",
    capa: "assets/relatos/proposta.webp", video: ""
  },
  {
    titulo: "Depois da compra",
    resumo: "Com as chaves na mão, o que fica de aprendizado para a próxima negociação?",
    capa: "assets/relatos/estrada.webp", video: ""
  }
];

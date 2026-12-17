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
    resumo: "O que perguntar ao vendedor no primeiro contato?",
    capa: "assets/relatos/chaves.webp", video: ""
  },
  {
    titulo: "A escolha do carro",
    resumo: "Como identificar um anúncio que vale uma visita?",
    capa: "assets/relatos/escolha.webp", video: ""
  },
  {
    titulo: "O dia da visita",
    resumo: "O que muda na decisão de compra depois de ver o carro de perto?",
    capa: "assets/relatos/vistoria.webp", video: ""
  },
  {
    titulo: "A hora da proposta",
    resumo: "Até onde vale subir a oferta sem perder a margem de revenda?",
    capa: "assets/relatos/proposta.webp", video: ""
  },
  {
    titulo: "A hora da revenda",
    resumo: "Depois de descontar os gastos com o carro, quanto sobrou da venda?",
    capa: "assets/relatos/estrada.webp", video: ""
  }
];

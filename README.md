# CDA Elite | Negociadores de Sucesso

A saída estática está em `dist/`. Servir a pasta por HTTP. Não há servidor de pagamentos nem coleta de dados neste projeto.

## Ativar o checkout

Edite `dist/config.js` e preencha `CHECKOUT_URL` com o link HTTPS completo do ingresso de R$ 27,90 fornecido pela plataforma. Salve e publique a nova versão. Todos os botões de compra usam a mesma URL e preservam os parâmetros do link. A navegação “Ingresso” continua levando à seção do ingresso.

Com a URL vazia ou inválida, os botões abrem apenas o resumo sem cobrança. Confira o valor, o nome do produto e o destino no celular antes de iniciar a divulgação.

Em `WORKSHOP`, preencha os campos `data`, `horario` e `formato` com os textos de exibição. Exemplo de formato de horário — “20h (Brasília)”. Essas informações aparecem na seção de venda, no resumo de prévia e nas perguntas frequentes.

## Relatos em vídeo

Edite a lista `RELATOS` de `dist/config.js`. Cada item usa `titulo`, `resumo`, `capa` e `video`. Os itens iniciais são pautas ilustrativas. Com `video` vazio, o cartão exibe “Vídeo em breve”. Ao receber um relato, substitua a pauta pelos dados autorizados e informe o arquivo de vídeo. Exemplo de estrutura para preencher

```js
{
  titulo: "Título do relato",
  resumo: "Breve descrição ou trecho autorizado",
  nome: "Nome de exibição",
  detalhe: "Cidade ou contexto",
  capa: "assets/relatos/chaves.webp",
  video: "assets/relatos/relato-01.mp4",
  legendas: "assets/relatos/relato-01.vtt"
}
```

Use caminhos relativos à pasta `dist/` ou URLs HTTPS diretas de mídia. O player nativo aceita MP4 e legendas WebVTT. Prefira hospedar as legendas no próprio site. Só o cartão selecionado monta um player, sem reprodução automática. A troca de cartão interrompe a reprodução.

Ao chegar ao centro da tela, os relatos avançam na horizontal com a rolagem da página. Depois do último, o convite para o workshop aparece no centro e a rolagem vertical continua. Rolar para cima inverte a sequência. Também é possível usar os indicadores, arrastar, rolar na horizontal ou usar as setas do teclado com o foco na seção. Quando a tela é baixa demais ou a preferência por movimento reduzido está ativa, a seção permanece no fluxo normal e os controles manuais continuam disponíveis.

## Manutenção

O ingresso é uma ilustração com duas faces e um código de barras decorativo. Os dados de venda e a emissão de ingressos pertencem ao checkout externo. A arte utiliza Canvas 2D em `dist/pass.js`. O módulo de cena Three.js carrega sob demanda. Após mudanças em `src/three-pass.js`, instale as dependências com npm ci e execute npm run build:ticket para atualizar o módulo distribuído.

O Lenis é servido pelo próprio site. Após alterações em `src/scroll.js`, execute `npm run build:scroll` para atualizar `dist/scroll.js`. O toque mantém a rolagem nativa. A preferência de movimento reduzido desativa o Lenis.

Na revisão, confira o menu, as âncoras, os dois lados do ingresso, a navegação por teclado, o bloqueio de rolagem durante a prévia e os dados oficiais do workshop. As imagens ilustrativas foram produzidas para o projeto. A marca original foi fornecida pela CDA.

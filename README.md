# CDA Elite | Negociadores de Sucesso

A saída estática está em `dist/`. Servir a pasta por HTTP. Não há servidor de pagamentos nem coleta de dados neste projeto.

## Ativar o checkout

Edite `dist/config.js` e preencha `CHECKOUT_URL` com o link HTTPS completo do ingresso de R$ 27,90 fornecido pela plataforma. Salve e publique a nova versão. Todos os botões de compra usam a mesma URL e preservam os parâmetros do link. A navegação “Ingresso” continua levando à seção do ingresso.

Com a URL vazia ou inválida, os botões abrem apenas o resumo sem cobrança. Confira o valor, o nome do produto e o destino no celular antes de iniciar a divulgação.

Em `WORKSHOP`, preencha os campos `data`, `horario` e `formato` com os textos de exibição. Exemplo de formato de horário — “20h (Brasília)”. Essas informações aparecem na seção de venda, no resumo de prévia e nas perguntas frequentes.

## Manutenção

O ingresso é uma ilustração com duas faces e um código de barras decorativo. Os dados de venda e a emissão de ingressos pertencem ao checkout externo. A arte utiliza Canvas 2D em `dist/pass.js`. O módulo de cena Three.js carrega sob demanda. Após mudanças em `src/three-pass.js`, instale as dependências com npm ci e execute npm run build:ticket para atualizar o módulo distribuído.

Na revisão, confira o menu, os links, a simulação e a restauração dos valores, os dois lados do ingresso, o foco do teclado, a preferência de movimento reduzido e a divulgação dos dados oficiais. As imagens ilustrativas foram produzidas para o projeto. A marca original foi fornecida pela CDA.

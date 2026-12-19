# CDA Elite | Códigos do Ágio

A saída estática está em `dist/`. Servir a pasta por HTTP. Não há servidor de pagamentos nem coleta de dados neste projeto.

## Ativar o checkout

Edite `dist/config.js` e preencha `CHECKOUT_URL` com o link HTTPS completo do ingresso de R$ 27,90 fornecido pela plataforma. Salve e publique a nova versão. Todos os botões de compra usam a mesma URL e preservam os parâmetros do link. A navegação “Ingresso” continua levando à seção do ingresso.

Com a URL vazia ou inválida, os botões abrem apenas o resumo sem cobrança. Confira o valor, o nome do produto e o destino no celular antes de iniciar a divulgação.

Em `WORKSHOP`, preencha os campos `data`, `horario` e `formato` com os textos de exibição. Exemplo de formato de horário — “20h (Brasília)”. Essas informações aparecem na seção de venda, no resumo de prévia e nas perguntas frequentes.

## Relatos em vídeo

As três entradas de `RELATOS` em `dist/config.js` seguem a ordem de apresentação. Os arquivos MP4 usam vídeo H.264, áudio AAC e metadados no início do arquivo para reprodução progressiva. Para testar o avanço no vídeo, use um servidor HTTP com suporte a requisições de intervalo (Range).

| Original | Proporção | Duração | Arquivos em `dist/assets/relatos/` |
| --- | --- | --- | --- |
| IMG_5575.MOV | 9:16 | 1:30 | relato-5575.mp4 e relato-5575.webp |
| IMG_5165.MOV | 16:9 | 1:23 | relato-5165.mp4 e relato-5165.webp |
| IMG_5730.MOV | 16:9 | 0:39 | relato-5730.mp4 e relato-5730.webp |

Cada item usa `titulo`, `duracao`, `capa` e `video`. Para vídeos em pé, defina `vertical: true`. O campo opcional `legendas` recebe o caminho do arquivo WebVTT em português.

O player só carrega o MP4 selecionado após o toque na capa. A troca de relato encerra a reprodução. Ao terminar um vídeo, aparece a próxima capa. Depois do terceiro, o convite encerra a sequência. Também é possível navegar com a rolagem vertical, as miniaturas, as setas, o arrasto horizontal e o teclado. Em telas muito baixas ou com movimento reduzido, a seção permanece no fluxo da página e mantém os controles manuais.

## Manutenção

Depois de editar os estilos em `dist/`, execute `npm run build:css` antes de testar ou publicar. O comando minifica as cinco folhas e atualiza apenas o bloco `site-css` em `dist/index.html`. A animação de entrada fica em `text-entry.css` e a interação com o ponteiro em `text-hover.css`. Mantenha o HTML gerado no mesmo commit dos estilos.

O ingresso é uma ilustração com duas faces e um código de barras decorativo. Os dados de venda e a emissão de ingressos pertencem ao checkout externo. A arte utiliza Canvas 2D em `dist/pass.js`. Em telas pequenas ou de toque, o ingresso gira em CSS. Em telas maiores com mouse, o módulo de cena Three.js carrega sob demanda. Após mudanças em `src/three-pass.js`, instale as dependências com npm ci e execute npm run build:ticket para atualizar o módulo distribuído.

O site carrega o Lenis para mouse e mantém a rolagem nativa no toque. A preferência de movimento reduzido desativa o Lenis. Após alterações em `src/scroll.js`, execute `npm run build:scroll` para atualizar `dist/scroll.js`. Nos relatos, os navegadores com suporte a `view-timeline` sincronizam as luzes com a rolagem em CSS. Nos demais, `dist/relatos.js` calcula o deslocamento.

Na revisão, confira o menu, as âncoras, os dois lados do ingresso, a navegação por teclado, o bloqueio de rolagem durante a prévia e os dados oficiais do workshop. As imagens ilustrativas foram produzidas para o projeto. A marca original foi fornecida pela CDA.

# Memória da Fé · Batista Baluarte

Jogo da memória bíblico da Comunidade Batista Baluarte, criado em 26/12/2026 a pedido do Pr. Junio Salatiel.

Endereço oficial: https://batistabaluarte.github.io/memoria-da-fe/
Também dentro do aplicativo, em Mais > Jogos.

## Modos

1. **Sozinho** — tabuleiros Fácil (6 pares), Médio (8), Difícil (10) e Desafio (12), com cronômetro, jogadas, erros e recorde salvo no aparelho por tamanho. Vitória com versículo.
2. **Contra o computador** — turnos alternados, placar de pares, acertou joga de novo. O computador tem memória imperfeita: no Fácil esquece a maioria das cartas vistas, no Médio lembra de muita coisa, no Difícil lembra quase tudo, sem nunca olhar o baralho escondido.
3. **Sala com amigos** — 2 a 4 jogadores online, cada um no seu celular. Quem cria a sala recebe um código de 6 caracteres e um link de convite (com botão de WhatsApp). Turnos sincronizados, placar, revanche na mesma sala e aviso claro quando alguém sai ou a conexão oscila.

## Como funciona a sala

Mesmo padrão da Corrida dos Heróis da Fé: Supabase Realtime Broadcast no projeto da igreja, canal público por sala, sem login dos jogadores. Quem cria a sala é o anfitrião e a autoridade da partida: ele guarda o baralho e publica o estado; os convidados pedem para virar cartas e só veem o símbolo quando a carta vira. Se o anfitrião sair, a sala é encerrada com aviso. Se um convidado sair ou cair, a partida continua com quem ficou e a vez pula quem saiu.

## Símbolos

12 símbolos bíblicos desenhados em SVG para este jogo: pomba, peixe, cruz, chama, videira, pão, cálice, estrela, cordeiro, arca, tábuas e trombeta.

## Offline

Depois de abrir uma vez com internet, sozinho e contra o computador funcionam sem internet (service worker). A sala com amigos pede internet. Recordes e preferência de som ficam salvos no aparelho.

## Testes

`node testes.js` — testes automatizados da lógica: baralho com pares, acerto/erro, turnos de 2 a 4 jogadores, fim de jogo, empate, memória do computador por nível e partidas inteiras simuladas.

## Publicação

GitHub Pages, repositório `batistabaluarte/memoria-da-fe`, arquivos `index.html`, `sw.js`, `manifest.webmanifest`, `icone-192.png`, `icone-512.png` (e este README e `testes.js` como bastidor). No aplicativo, cópia em `memoria-da-fe.html` dentro do pacote, na cópia offline.

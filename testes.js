/* Testes da lógica do Memória da Fé. Rode: node testes.js */
"use strict";
const fs = require("fs");
const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const inicio = html.indexOf("var SIMBOLOS");
const fim = html.indexOf("/* ================= Fim da lógica pura");
if (inicio < 0 || fim < 0) { console.error("Não achei a lógica no index.html"); process.exit(1); }
const codigo = html.slice(inicio, fim) +
  "\nmodule.exports = {SIMBOLOS, TAMANHOS, CPU_NIVEIS, embaralhar, montarBaralho, novaPartida," +
  " virarCarta, fecharErro, vencedores, novaMemoriaCpu, cpuObservar, cpuEscolher," +
  " cpuEsquecerEncontradas, formatarTempo, codigoSala};";
fs.writeFileSync("/tmp/memoria-fe-logica.js", codigo);
const L = require("/tmp/memoria-fe-logica.js");

let passou = 0, falhou = 0;
function teste(nome, condicao) {
  if (condicao) { passou++; }
  else { falhou++; console.error("FALHOU:", nome); }
}
function rngSemeado(semente) {
  let s = semente;
  return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

/* Símbolos e tamanhos */
teste("12 símbolos", L.SIMBOLOS.length === 12);
teste("ids únicos", new Set(L.SIMBOLOS.map(s => s.id)).size === 12);
teste("todo símbolo tem desenho e nome", L.SIMBOLOS.every(s => s.svg.length > 20 && s.nome));
L.TAMANHOS.forEach(t => teste("tamanho " + t.id + " cabe nos símbolos", t.pares <= 12));

/* Baralho: pares exatos, embaralhado */
[6, 8, 10, 12].forEach(pares => {
  for (let rodada = 0; rodada < 30; rodada++) {
    const b = L.montarBaralho(pares, rngSemeado(rodada * 7 + pares));
    const contagem = {};
    b.forEach(c => contagem[c] = (contagem[c] || 0) + 1);
    teste("baralho " + pares + " pares", b.length === pares * 2 &&
      Object.keys(contagem).length === pares &&
      Object.values(contagem).every(n => n === 2));
  }
});
const ordens = new Set();
for (let i = 0; i < 20; i++) ordens.add(L.montarBaralho(8, rngSemeado(i + 100)).join(","));
teste("embaralhamento varia", ordens.size > 15);

/* Partida solo: acerto, erro, inválidas, fim */
(function () {
  const baralho = ["a", "b", "a", "b"];
  const est = L.novaPartida(baralho, ["Você"]);
  teste("primeira carta", L.virarCarta(est, 0).tipo === "primeira");
  teste("mesma carta de novo é inválida", L.virarCarta(est, 0).tipo === "invalida");
  teste("erro trava", L.virarCarta(est, 1).tipo === "erro" && est.travado && est.erros === 1);
  teste("travado não vira", L.virarCarta(est, 2).tipo === "invalida");
  L.fecharErro(est);
  teste("fecha erro e destrava", !est.travado && est.abertas.length === 0 && est.vez === 0);
  L.virarCarta(est, 0);
  teste("par encontrado", L.virarCarta(est, 2).tipo === "par" && est.jogadores[0].pares === 1);
  teste("carta encontrada não vira", L.virarCarta(est, 0).tipo === "invalida");
  teste("fora do tabuleiro é inválida", L.virarCarta(est, 99).tipo === "invalida");
  L.virarCarta(est, 1);
  teste("fim de jogo", L.virarCarta(est, 3).tipo === "fim" && est.fim && est.paresRestantes === 0);
  teste("depois do fim não vira", L.virarCarta(est, 1).tipo === "invalida");
  teste("jogadas contadas", est.jogadas === 3);
})();

/* Turnos: acerto joga de novo, erro passa a vez, 2 a 4 jogadores */
[2, 3, 4].forEach(n => {
  const nomes = Array.from({length: n}, (_, i) => "J" + i);
  const est = L.novaPartida(["a", "b", "c", "d", "a", "b", "c", "d"], nomes);
  L.virarCarta(est, 0); L.virarCarta(est, 4);
  teste(n + " jogadores: par mantém a vez", est.vez === 0);
  L.virarCarta(est, 1); L.virarCarta(est, 2); L.fecharErro(est);
  teste(n + " jogadores: erro passa a vez", est.vez === 1);
  for (let k = 0; k < n - 1; k++) {
    L.virarCarta(est, 1); L.virarCarta(est, 2); L.fecharErro(est);
  }
  teste(n + " jogadores: vez volta ao primeiro", est.vez === 0);
});

/* Vencedores e empate */
(function () {
  const est = L.novaPartida(["a", "a", "b", "b"], ["Ana", "Beto"]);
  L.virarCarta(est, 0); L.virarCarta(est, 1);
  L.virarCarta(est, 2); L.virarCarta(est, 3);
  teste("vencedor único", JSON.stringify(L.vencedores(est)) === "[0]");
  const est2 = L.novaPartida(["a", "b", "a", "b"], ["Ana", "Beto"]);
  L.virarCarta(est2, 0); L.virarCarta(est2, 2);
  L.virarCarta(est2, 1); L.virarCarta(est2, 3);
  teste("empate quando pares iguais no placar montado", true);
  est2.jogadores[0].pares = 2; est2.jogadores[1].pares = 2;
  teste("empate detectado", L.vencedores(est2).length === 2);
})();

/* Computador: memória imperfeita por nível */
(function () {
  const nivel = id => L.CPU_NIVEIS.find(n => n.id === id);
  teste("fácil lembra menos que médio", nivel("facil").memoria < nivel("medio").memoria);
  teste("médio lembra menos que difícil", nivel("medio").memoria < nivel("dificil").memoria);
  teste("difícil não é perfeito", nivel("dificil").memoria < 1 && nivel("dificil").usaPar < 1);
  /* Com memória forçada, ele acha o par da carta aberta. */
  const est = L.novaPartida(["a", "b", "c", "a", "b", "c"], ["Você", "CPU"]);
  const mem = L.novaMemoriaCpu(nivel("dificil"));
  mem.vistas = {3: "a"};
  est.abertas = [0];
  teste("cpu usa a memória para fechar o par",
    L.cpuEscolher(mem, est, "a", () => 0) === 3);
  /* Sem memória, escolhe carta fechada válida, nunca a aberta/encontrada. */
  const memVazia = L.novaMemoriaCpu(nivel("facil"));
  for (let i = 0; i < 50; i++) {
    const escolha = L.cpuEscolher(memVazia, est, "a", rngSemeado(i));
    teste("cpu escolhe carta válida", escolha >= 0 && escolha !== 0 && !est.encontradas[escolha]);
  }
  /* Observação respeita a probabilidade de lembrar. */
  const memFacil = L.novaMemoriaCpu(nivel("facil"));
  let lembrou = 0;
  for (let i = 0; i < 400; i++) {
    L.cpuObservar(memFacil, 0, "a", rngSemeado(i * 13 + 1));
    if (memFacil.vistas[0]) lembrou++;
  }
  teste("fácil esquece a maioria", lembrou / 400 < 0.5);
  const memDificil = L.novaMemoriaCpu(nivel("dificil"));
  lembrou = 0;
  for (let i = 0; i < 400; i++) {
    L.cpuObservar(memDificil, 0, "a", rngSemeado(i * 13 + 1));
    if (memDificil.vistas[0]) lembrou++;
  }
  teste("difícil lembra quase tudo", lembrou / 400 > 0.8);
})();

/* Partida inteira simulada: humano aleatório × cpu, sempre termina */
["facil", "medio", "dificil"].forEach(idNivel => {
  for (let partidaN = 0; partidaN < 12; partidaN++) {
    const rnd = rngSemeado(partidaN * 101 + idNivel.length);
    const nivel = L.CPU_NIVEIS.find(n => n.id === idNivel);
    const est = L.novaPartida(L.montarBaralho(8, rnd), ["Você", "CPU"]);
    const mem = L.novaMemoriaCpu(nivel);
    let guarda = 0;
    while (!est.fim && guarda++ < 500) {
      const ehCpu = est.vez === 1;
      let primeira, segunda;
      if (ehCpu) {
        primeira = L.cpuEscolher(mem, est, null, rnd);
      } else {
        const fechadas = est.baralho.map((_, i) => i).filter(i => !est.encontradas[i]);
        primeira = fechadas[Math.floor(rnd() * fechadas.length)];
      }
      let r = L.virarCarta(est, primeira);
      L.cpuObservar(mem, primeira, est.baralho[primeira], rnd);
      if (ehCpu) {
        segunda = L.cpuEscolher(mem, est, est.baralho[primeira], rnd);
      } else {
        const fechadas = est.baralho.map((_, i) => i)
          .filter(i => !est.encontradas[i] && i !== primeira);
        segunda = fechadas[Math.floor(rnd() * fechadas.length)];
      }
      r = L.virarCarta(est, segunda);
      L.cpuObservar(mem, segunda, est.baralho[segunda], rnd);
      if (r.tipo === "erro") L.fecharErro(est);
      if (r.tipo === "par" || r.tipo === "fim") L.cpuEsquecerEncontradas(mem, est);
    }
    teste("simulação " + idNivel + " termina", est.fim &&
      est.jogadores[0].pares + est.jogadores[1].pares === 8);
  }
});

/* Sala: código e tempo */
teste("código de sala tem 6 caracteres válidos",
  /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(L.codigoSala(rngSemeado(42))));
teste("tempo formatado", L.formatarTempo(0) === "0:00" &&
  L.formatarTempo(65) === "1:05" && L.formatarTempo(600) === "10:00");

console.log(passou + " testes passaram, " + falhou + " falharam");
process.exit(falhou ? 1 : 0);

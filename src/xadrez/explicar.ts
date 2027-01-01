/** Transforma lances em explicações: por que um lance é bom e por que outro não funcionou. */
import type { Chess, Color, Move, PieceSymbol, Square } from 'chess.js'
import { saldo, saldoDaTroca } from './golpes'
import { CASAS, PECAS, casaDoRei, comArtigo, comArtigoIndefinido, comVezDe, criarJogo, maiuscula, pontos } from './regras'

const MOVIMENTO: Record<PieceSymbol, string> = {
  k: 'O rei anda só uma casa por vez, para qualquer lado.',
  q: 'A dama anda em linha reta ou na diagonal, quantas casas quiser, mas não pula peças.',
  r: 'A torre anda em linha reta, como uma cruz, e não pula peças.',
  b: 'O bispo anda só na diagonal, como um X, e não pula peças.',
  n: 'O cavalo anda em L: duas casas para um lado e uma para o outro.',
  p: 'O peão anda uma casa para a frente (ou duas, no primeiro lance) e captura só na diagonal.',
}

const seu = (t: PieceSymbol) => `${PECAS[t].feminino ? 'sua' : 'seu'} ${PECAS[t].nome}`
const oposta = (c: Color): Color => (c === 'w' ? 'b' : 'w')
const valorReal = (t: PieceSymbol) => (t === 'k' ? 100 : PECAS[t].valor)

/** A peça nessa casa pode ser perdida (atacada sem proteção, ou por algo mais barato)? */
export function emPerigo(jogo: Chess, casa: Square): boolean {
  const p = jogo.get(casa)
  if (!p || p.type === 'k') return false
  const inimigos = jogo.attackers(casa, oposta(p.color))
  if (!inimigos.length) return false
  const protegida = jogo.attackers(casa, p.color).length > 0
  const maisBarato = Math.min(...inimigos.map((c) => valorReal(jogo.get(c)!.type)))
  if (!protegida) return true
  return maisBarato < PECAS[p.type].valor
}

/** Uma frase dizendo por que o lance sugerido é bom. `antes` é a posição antes do lance. */
export function porQueEBom(antes: Chess, l: Move): string {
  const depois = criarJogo(l.after)
  const eu = l.color
  if (depois.isCheckmate()) return 'É xeque-mate: o rei adversário não tem mais como escapar.'
  if (l.promotion) return `Seu peão chega ao fim do tabuleiro e vira ${PECAS[l.promotion].nome}.`
  if (l.captured) {
    const alvo = comArtigo(l.captured)
    const vale = pontos(PECAS[l.captured].valor)
    if (!depois.attackers(l.to, oposta(eu)).length) return `Captura ${alvo}, que estava sem proteção. São ${vale} de graça.`
    if (PECAS[l.captured].valor > PECAS[l.piece].valor)
      return `Captura ${alvo} (${vale}) arriscando só ${seu(l.piece)} (${pontos(PECAS[l.piece].valor)}).`
    return `Captura ${alvo} e abre espaço para suas peças, em uma troca justa.`
  }
  if (antes.isCheck()) return 'Tira o seu rei do xeque da forma mais segura.'
  if (l.isKingsideCastle() || l.isQueensideCastle()) return 'Faz o roque: o rei vai para um canto seguro e a torre entra no jogo.'
  if (emPerigo(antes, l.from)) return `Salva ${seu(l.piece)}, que estava em perigo em ${l.from}.`
  const salva = CASAS.find((c) => c !== l.from && antes.get(c)?.color === eu && emPerigo(antes, c) && !emPerigo(depois, c))
  if (salva) return `Protege ${seu(antes.get(salva)!.type)} em ${salva}, que estava em perigo.`
  const alvo = CASAS.filter(
    (c) => depois.get(c)?.color === oposta(eu) && depois.get(c)!.type !== 'k' && depois.attackers(c, eu).includes(l.to),
  )
    .filter((c) => emPerigo(depois, c))
    .sort((a, b) => PECAS[depois.get(b)!.type].valor - PECAS[depois.get(a)!.type].valor)[0]
  if (depois.isCheck())
    return alvo
      ? `Dá xeque (ataca o rei) e, ao mesmo tempo, ameaça ${comArtigo(depois.get(alvo)!.type)} em ${alvo}.`
      : 'Dá xeque, ou seja, ataca o rei, e obriga o adversário a se defender.'
  if (alvo) return `Ameaça capturar ${comArtigo(depois.get(alvo)!.type)} em ${alvo} no próximo lance.`
  const fileiraInicial = eu === 'w' ? '1' : '8'
  if ((l.piece === 'n' || l.piece === 'b') && l.from[1] === fileiraInicial)
    return `Tira ${seu(l.piece)} da casa inicial e coloca a peça para trabalhar.`
  if (l.piece === 'p' && 'cdef'.includes(l.to[0]) && '45'.includes(l.to[1]))
    return 'Ocupa o centro, a região mais importante do tabuleiro.'
  if (l.piece === 'p') return 'Avança um peão com segurança e ganha espaço para suas peças.'
  if (l.piece === 'k') return 'Leva o rei para uma casa melhor, sem correr perigo.'
  return `Coloca ${seu(l.piece)} em uma casa melhor, sem deixar nada desprotegido.`
}

/** Explica por que um lance fora das regras não é permitido. */
export function porQueEIlegal(fen: string, de: Square, para: Square): string {
  const jogo = criarJogo(fen)
  const p = jogo.get(de)
  if (!p) return 'Escolha primeiro uma das suas peças.'
  const nome = maiuscula(comArtigo(p.type))
  // Sem o próprio rei no tabuleiro o lance valeria? Então o problema é a segurança do rei.
  const semRei = criarJogo(fen)
  const rei = casaDoRei(semRei, p.color)
  const adversario = casaDoRei(jogo, oposta(p.color))
  if (adversario === para) return 'O rei nunca é capturado. A partida acaba antes, no xeque-mate.'
  if (p.type === 'k') {
    const perto = Math.abs(de.charCodeAt(0) - para.charCodeAt(0)) <= 1 && Math.abs(+de[1] - +para[1]) <= 1
    if (perto) return `O rei não pode ir para ${para}: essa casa está atacada por uma peça adversária.`
    if (Math.abs(de.charCodeAt(0) - para.charCodeAt(0)) === 2 && de[1] === para[1])
      return 'O roque não vale agora: o caminho precisa estar livre e seguro, e o rei e a torre não podem ter se mexido.'
  } else if (rei) {
    semRei.remove(rei)
    if (semRei.moves({ square: de, verbose: true }).some((l) => l.to === para))
      return jogo.isCheck()
        ? 'Seu rei está em xeque, e esse lance não resolve. Mova o rei, bloqueie o ataque ou capture quem ataca.'
        : `${nome} não pode sair daí agora: seu rei ficaria exposto a um ataque.`
  }
  return `${nome} não chega em ${para}. ${MOVIMENTO[p.type]}`
}

/** Explica por que um lance permitido não resolve um exercício de xeque-mate. */
export function porQueNaoEMate(l: Move): string {
  const depois = criarJogo(l.after)
  const eu = l.color
  const nome = maiuscula(comArtigo(l.piece))
  if (depois.isStalemate())
    return 'Cuidado! O rei não está em xeque e não tem para onde ir. Isso é afogamento, e a partida termina empatada.'
  const rei = casaDoRei(depois, oposta(eu))
  if (!depois.isCheck()) return `Esse lance não dá xeque: ninguém ataca o rei em ${rei}.`
  const respostas = depois.moves({ verbose: true })
  const captura = respostas.find((r) => r.captured)
  if (captura) return `É xeque, mas não é mate: ${comArtigo(captura.piece)} captura ${seu(l.piece)} em ${captura.to}.`
  const fuga = respostas.find((r) => r.piece === 'k')
  if (fuga) return `É xeque, mas não é mate: o rei ainda foge para ${fuga.to}.`
  const bloqueio = respostas[0]
  return `${nome} dá xeque, mas ${comArtigo(bloqueio.piece)} entra na frente em ${bloqueio.to}.`
}

/** Aviso quando a peça movida pode ser capturada com prejuízo; null se está segura. */
export function avisoDePerda(l: Move): string | null {
  const depois = criarJogo(l.after)
  if (!emPerigo(depois, l.to)) return null
  const quem = depois
    .moves({ verbose: true })
    .filter((r) => r.to === l.to)
    .sort((a, b) => valorReal(a.piece) - valorReal(b.piece))[0]
  if (!quem) return null
  return `Em ${l.to}, ${seu(l.promotion ?? l.piece)} pode ser ${PECAS[l.promotion ?? l.piece].feminino ? 'capturada' : 'capturado'} por ${comArtigoIndefinido(quem.piece)}.`
}

/**
 * Ajuda do nível fácil logo depois do lance do computador: dá para capturar de volta, a peça perdida pode
 * ter sido um descuido, ou há uma peça em perigo agora. null quando não há nada a dizer.
 */
export function avisoDoProfessor(jogo: Chess, resposta: Move, meu?: Move): { texto: string; casa?: Square } | null {
  if (jogo.isCheck() || jogo.isGameOver()) return null
  const eu = jogo.turn()
  if (resposta.captured && valorReal(resposta.captured) >= 3) {
    const casa = resposta.to
    const tomada = valorReal(resposta.promotion ?? resposta.piece)
    const devolve = jogo
      .moves({ verbose: true })
      .some((l) => l.to === casa && l.captured && (tomada >= valorReal(l.piece) || !emPerigo(criarJogo(l.after), casa)))
    if (devolve) return { texto: `Você pode capturar de volta em ${casa}.`, casa }
    const troca = meu?.captured && valorReal(meu.captured) >= valorReal(resposta.captured)
    return troca ? null : { texto: 'Se foi sem querer, toque em “Desfazer lance” e tente outro.' }
  }
  // Só vale o aviso se o adversário puder mesmo capturar: uma peça cravada, por exemplo, não ameaça nada.
  const ameacadas = new Set(
    criarJogo(comVezDe(jogo.fen(), oposta(eu)))
      .moves({ verbose: true })
      .filter((l) => l.captured)
      .map((l) => l.to),
  )
  const casa = CASAS.filter((c) => ameacadas.has(c) && jogo.get(c)!.color === eu && valorReal(jogo.get(c)!.type) >= 3)
    .filter((c) => emPerigo(jogo, c))
    .sort((a, b) => valorReal(jogo.get(b)!.type) - valorReal(jogo.get(a)!.type))[0]
  if (!casa) return null
  const { type } = jogo.get(casa)!
  return { texto: `Cuidado: ${seu(type)} em ${casa} pode ser ${PECAS[type].feminino ? 'capturada' : 'capturado'}.`, casa }
}

/** Conta o que o adversário faz depois de um lance que perde peça. `fen` é a posição logo depois do lance. */
export function explicarTropeco(fen: string, resposta: string): { texto: string; de: Square; para: Square } {
  const l = criarJogo(fen).move(resposta)
  const depois = criarJogo(l.after)
  const quem = maiuscula(comArtigo(l.piece))
  const dizer = (texto: string) => ({ texto, de: l.from, para: l.to })
  if (depois.isCheckmate()) return dizer(`${quem} vai para ${l.to} e dá xeque-mate: seu rei fica sem saída.`)
  if (l.captured) {
    const perde = `${quem} captura ${seu(l.captured)} em ${l.to}`
    if (!depois.moves({ verbose: true }).some((r) => r.to === l.to && r.captured))
      return dizer(`${perde}, e você não consegue capturar de volta.`)
    const [minha, dele] = [PECAS[l.captured].valor, PECAS[l.piece].valor]
    return dizer(
      minha > dele
        ? `${perde}. Você captura de volta, mas troca ${comArtigoIndefinido(l.captured)} (${pontos(minha)}) por ${comArtigoIndefinido(l.piece)} (${pontos(dele)}).`
        : `${perde}. Mesmo capturando de volta, você termina as trocas com menos peças.`,
    )
  }
  if (l.promotion) return dizer(`O peão chega em ${l.to} e vira ${PECAS[l.promotion].nome}.`)
  if (depois.isCheck()) return dizer(`${quem} dá xeque em ${l.to}. Você salva o rei, e ele captura outra peça em seguida.`)
  return dizer(`${quem} vai para ${l.to}, e você perde uma peça logo depois.`)
}

/**
 * O pior que o adversário faz logo depois de um lance: dar mate ou ganhar peças na troca. null se nada disso acontece.
 * Olha só a resposta imediata, por isso cabe entre um toque e outro.
 */
export function castigo(l: Move): { texto: string; de: Square; para: Square } | null {
  const respostas = criarJogo(l.after).moves({ verbose: true })
  const mate = respostas.find((r) => r.san.endsWith('#'))
  if (mate) return explicarTropeco(l.after, mate.san)
  const antes = saldo(criarJogo(l.before), l.color)
  const pior = respostas
    .filter((r) => r.captured)
    .map((r) => ({ r, fica: saldoDaTroca(r.after, r.to, l.color) - antes }))
    .sort((a, b) => a.fica - b.fica)[0]
  return pior && pior.fica <= -2 ? explicarTropeco(l.after, pior.r.san) : null
}

/** O que deu errado em um lance da partida e o que teria sido melhor. */
export function explicarMomento(fen: string, jogado: string, melhor: string) {
  const antes = criarJogo(fen)
  const ruim = criarJogo(fen).move(jogado)
  const bom = criarJogo(fen).move(melhor)
  const depois = criarJogo(ruim.after)
  const mate = depois.moves({ verbose: true }).find((r) => r.san.endsWith('#'))
  const solta = CASAS.filter((c) => depois.get(c)?.color === ruim.color && emPerigo(depois, c)).sort(
    (a, b) => PECAS[depois.get(b)!.type].valor - PECAS[depois.get(a)!.type].valor,
  )[0]
  let problema = 'Havia uma chance bem melhor nessa posição.'
  if (bom.san.endsWith('#')) problema = 'Você tinha um xeque-mate aqui.'
  else if (mate) problema = `Depois desse lance, o adversário podia dar xeque-mate com ${comArtigo(mate.piece)} em ${mate.to}.`
  else if (solta === ruim.to) problema = avisoDePerda(ruim) ?? problema
  else if (solta) problema = `${maiuscula(seu(depois.get(solta)!.type))} em ${solta} ficou em perigo.`
  return { problema, melhor: bom, motivo: porQueEBom(antes, bom) }
}

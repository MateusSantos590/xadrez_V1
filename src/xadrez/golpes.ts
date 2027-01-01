/**
 * Lê o tabuleiro e conta, em português, por que um golpe funciona: quem ataca quem, quem não pode se mexer, por
 * que o rei não foge. Tudo sai da posição, então a mesma frase vale para qualquer exercício.
 */
import type { Chess, Color, Move, PieceSymbol, Square } from 'chess.js'
import { CASAS, PECAS, casaDoRei, comArtigo, comArtigoIndefinido, comVezDe, criarJogo, maiuscula, pontos } from './regras'

/** O golpe que o exercício treina. Nos mates, quantos lances são está no tamanho da solução. */
export type Golpe =
  | 'mate'
  | 'solta'
  | 'falsa'
  | 'defesa'
  | 'garfo'
  | 'crava'
  | 'ataca-cravada'
  | 'espeto'
  | 'descoberto'
  | 'defensor'
  | 'desvio'
  | 'presa'
  | 'promocao'

export const oposta = (c: Color): Color => (c === 'w' ? 'b' : 'w')
const valor = (t: PieceSymbol) => (t === 'k' ? 100 : PECAS[t].valor)
const o = (t: PieceSymbol, feminino: string, masculino: string) => (PECAS[t].feminino ? feminino : masculino)
/** "a torre em d8" */
const naCasa = (jogo: Chess, c: Square) => `${comArtigo(jogo.get(c)!.type)} em ${c}`
const juntar = (x: string[]) => (x.length < 2 ? (x[0] ?? '') : `${x.slice(0, -1).join(', ')} e ${x.at(-1)}`)
const coluna = (c: Square) => c.charCodeAt(0)
const vizinhas = (casa: Square) =>
  CASAS.filter((c) => c !== casa && Math.abs(coluna(c) - coluna(casa)) <= 1 && Math.abs(+c[1] - +casa[1]) <= 1)

/** As casas entre duas casas da mesma linha, coluna ou diagonal. null se não estão alinhadas. */
export function entre(a: Square, b: Square): Square[] | null {
  const [dx, dy] = [coluna(b) - coluna(a), +b[1] - +a[1]]
  if (a === b || (dx && dy && Math.abs(dx) !== Math.abs(dy))) return null
  const n = Math.max(Math.abs(dx), Math.abs(dy))
  return Array.from(
    { length: n - 1 },
    (_, i) => (String.fromCharCode(coluna(a) + (dx / n) * (i + 1)) + (+a[1] + (dy / n) * (i + 1))) as Square,
  )
}

/** As peças que dão xeque em quem tem a vez. */
export const quemDaXeque = (jogo: Chess): Square[] =>
  jogo.isCheck() ? jogo.attackers(casaDoRei(jogo, jogo.turn())!, oposta(jogo.turn())) : []

/** Peças adversárias que a peça em `casa` ataca e que doem: o rei, quem vale mais do que ela e quem está sem proteção. */
export function alvosDe(jogo: Chess, casa: Square): Square[] {
  const eu = jogo.get(casa)!
  const dele = oposta(eu.color)
  return CASAS.filter((c) => {
    const p = jogo.get(c)
    if (p?.color !== dele || !jogo.attackers(c, eu.color).includes(casa)) return false
    return valor(p.type) > valor(eu.type) || (valor(p.type) >= 3 && !jogo.attackers(c, dele).length)
  }).sort((a, b) => valor(jogo.get(b)!.type) - valor(jogo.get(a)!.type))
}

/** Se a peça em `casa` sair, o rei dela fica em xeque de quem? null se ela está livre. */
export function quemCrava(jogo: Chess, casa: Square): Square | null {
  const p = jogo.get(casa)
  const rei = p && p.type !== 'k' && casaDoRei(jogo, p.color)
  if (!rei) return null
  const sem = criarJogo(jogo.fen())
  const antes = sem.attackers(rei, oposta(p.color))
  sem.remove(casa)
  return sem.attackers(rei, oposta(p.color)).find((c) => !antes.includes(c) && entre(c, rei)?.includes(casa)) ?? null
}

/** Casas em volta do rei que estão livres, mas atacadas: as fugas que o mate fechou. */
export function fugasFechadas(jogo: Chess): Square[] {
  const rei = casaDoRei(jogo, jogo.turn())!
  const sem = criarJogo(jogo.fen())
  sem.remove(rei) // o rei não protege do ataque a casa que está atrás dele
  return vizinhas(rei).filter((c) => jogo.get(c)?.color !== jogo.turn() && sem.attackers(c, oposta(jogo.turn())).length)
}

/** Por que o rei não tem como escapar. `fen` é a posição final. */
export function porQueEMate(fen: string): string {
  const jogo = criarJogo(fen)
  const dele = jogo.turn()
  const rei = casaDoRei(jogo, dele)!
  const xeques = quemDaXeque(jogo)
  const frases: string[] = []
  if (xeques.length > 1)
    frases.push(
      `São dois xeques ao mesmo tempo, d${naCasa(jogo, xeques[0])} e d${naCasa(jogo, xeques[1])}. Ninguém consegue parar os dois.`,
    )
  else {
    const c = xeques[0]
    const { type } = jogo.get(c)!
    frases.push(`${maiuscula(naCasa(jogo, c))} ataca o rei.`)
    const colada = vizinhas(rei).includes(c)
    const guarda = jogo.attackers(c, oposta(dele))[0]
    if (colada && guarda)
      frases.push(`Ele não pode ${o(type, 'capturá-la', 'capturá-lo')}, porque ${naCasa(jogo, guarda)} protege.`)
    const presa = jogo.attackers(c, dele).find((x) => jogo.get(x)!.type !== 'k' && quemCrava(jogo, x))
    if (presa)
      frases.push(
        `${maiuscula(naCasa(jogo, presa))} também não pode capturar: está ${o(jogo.get(presa)!.type, 'presa', 'preso')} na frente do rei.`,
      )
  }
  const volta = vizinhas(rei).filter((c) => !xeques.includes(c))
  const ocupadas = volta.filter((c) => jogo.get(c)?.color === dele).length
  if (ocupadas === volta.length) frases.push('E as próprias peças ocupam todas as casas em volta dele.')
  else if (ocupadas) frases.push('As casas em volta estão atacadas ou ocupadas pelas próprias peças.')
  else frases.push('Todas as casas em volta estão atacadas.')
  return frases.join(' ')
}

/** Pontos de quem joga de `eu` menos os do adversário. */
export const saldo = (jogo: Chess, eu: Color) =>
  jogo
    .board()
    .flat()
    .reduce((s, p) => (p && p.type !== 'k' ? s + (p.color === eu ? 1 : -1) * PECAS[p.type].valor : s), 0)

/** O saldo depois das trocas que ainda podem acontecer na casa `onde`. */
export function saldoDaTroca(fen: string, onde: Square, eu: Color): number {
  const jogo = criarJogo(fen)
  const voltas = jogo
    .moves({ verbose: true })
    .filter((l) => l.to === onde && l.captured)
    .map((l) => saldoDaTroca(l.after, onde, eu))
  return (jogo.turn() === eu ? Math.max : Math.min)(saldo(jogo, eu), ...voltas)
}

const NUMEROS = ['', '', 'dois', 'três', 'quatro', 'cinco']
/** "uma dama e dois peões (11 pontos)" */
function listar(x: PieceSymbol[]): string {
  const nomes = [...new Set(x)]
    .sort((a, b) => PECAS[b].valor - PECAS[a].valor)
    .map((t) => {
      const n = x.filter((y) => y === t).length
      if (n === 1) return comArtigoIndefinido(t)
      const quantas = PECAS[t].feminino && n === 2 ? 'duas' : NUMEROS[n]
      return `${quantas} ${t === 'p' ? 'peões' : `${PECAS[t].nome}s`}`
    })
  return `${juntar(nomes)} (${pontos(x.reduce((s, t) => s + PECAS[t].valor, 0))})`
}

/** O que mudou de mãos na solução inteira, já descontada a captura de volta que ainda pode vir. */
function balanco(lances: Move[]): string {
  const eu = lances[0].color
  const fim = lances.at(-1)!
  const virouDama = new Set<Square>()
  const ganhei: PieceSymbol[] = []
  const perdi: PieceSymbol[] = []
  for (const l of lances) {
    if (l.color === eu) {
      if (l.captured) ganhei.push(l.captured)
      if (l.promotion) virouDama.add(l.to)
      else if (virouDama.delete(l.from)) virouDama.add(l.to)
      // O peão que virou dama e foi capturado custou só um peão.
    } else if (l.captured) perdi.push(virouDama.delete(l.to) ? 'p' : l.captured)
  }
  const sobra = saldoDaTroca(fim.after, fim.to, eu) - saldo(criarJogo(lances[0].before), eu)
  // O que ainda pode ser capturado de volta depois do último lance.
  const volta = saldo(criarJogo(fim.after), eu) - saldoDaTroca(fim.after, fim.to, eu)
  if (!perdi.length && volta <= 0) return `Você ganhou ${listar(ganhei)} sem perder nada.`
  if (!perdi.length)
    return `Você ganhou ${listar(ganhei)}. Se ele capturar de volta, você perde ${comArtigoIndefinido(fim.promotion ?? fim.piece)} e ainda fica com ${pontos(sobra)} de lucro.`
  return `No total, você ganhou ${listar(ganhei)}. Em troca, entregou ${listar(perdi)}.${volta > 0 ? ` Mesmo que ele capture de volta, sobram ${pontos(sobra)} de lucro.` : ''}`
}

/** Conta o que um lance do meio da solução fez: o xeque, os alvos, o sacrifício. */
export function contarLance(l: Move): string {
  const jogo = criarJogo(l.after)
  const peca = l.promotion ?? l.piece
  const quem = comArtigo(peca)
  const xeques = quemDaXeque(jogo)
  const alvos = alvosDe(jogo, l.to).filter((c) => jogo.get(c)!.type !== 'k')
  const respostas = jogo.moves({ verbose: true })
  const so = respostas.length === 1
  const abriu = xeques.find((c) => c !== l.to)
  if (xeques.length > 1)
    return `Xeque duplo: ${naCasa(jogo, xeques[0])} e ${naCasa(jogo, xeques[1])} atacam juntos. Bloquear ou capturar só para um deles, então o rei é obrigado a andar.`
  if (abriu) {
    const abre = `${maiuscula(quem)} saiu da frente e abriu o caminho d${naCasa(jogo, abriu)}: é xeque.`
    return alvos.length ? `${abre} Ao mesmo tempo, ${quem} ataca ${naCasa(jogo, alvos[0])}.` : abre
  }
  if (xeques.length) {
    const entrega = respostas.find((r) => r.to === l.to && r.captured)
    if (so && entrega)
      return `Você entrega ${quem}, e ${comArtigo(entrega.piece)} é ${o(entrega.piece, 'obrigada', 'obrigado')} a capturar.`
    if (alvos.length && !entrega)
      return `${maiuscula(quem)} ataca ${juntar(['o rei', ...alvos.map((c) => naCasa(jogo, c))])}. Ele precisa cuidar do rei primeiro.`
    if (so) return 'É xeque, e só existe uma resposta.'
    return respostas.every((r) => r.piece === 'k') ? 'É xeque, e o rei é obrigado a andar.' : 'É xeque, e ele precisa responder.'
  }
  if (l.promotion) return `O peão virou ${PECAS[l.promotion].nome}.`
  if (alvos.length > 1)
    return `${maiuscula(quem)} ataca ${juntar(alvos.map((c) => naCasa(jogo, c)))}. Só dá para salvar ${alvos.every((c) => PECAS[jogo.get(c)!.type].feminino) ? 'uma delas' : 'uma das peças'}.`
  if (alvos.length) return `${maiuscula(quem)} ataca ${naCasa(jogo, alvos[0])}.`
  if (l.captured) return `Você capturou ${comArtigo(l.captured)}.`
  if (l.piece === 'p') {
    const faltam = l.color === 'w' ? 8 - +l.to[1] : +l.to[1] - 1
    if (faltam < 4)
      return `O peão avança. ${faltam === 1 ? 'Falta um passo' : `Faltam ${NUMEROS[faltam]} passos`} para virar dama.`
  }
  return 'Este lance não dá xeque nem captura. Ele prepara o próximo.'
}

export type Explicacao = {
  /** Uma frase depois de cada lance do aluno, menos o último. */
  parciais: string[]
  acerto: string
}

/** Joga a solução e explica cada passo. Só chama de garfo, cravada ou espeto o que está mesmo no tabuleiro. */
export function explicarSolucao(fen: string, solucao: string[], golpe: Golpe): Explicacao {
  const jogo = criarJogo(fen)
  const lances = solucao.map((x) => jogo.move({ from: x.slice(0, 2), to: x.slice(2, 4), promotion: x[4] }))
  const [l, resposta, segundo] = lances as [Move, Move | undefined, Move | undefined]
  const antes = criarJogo(fen)
  const depois = criarJogo(l.after)
  const eu = l.color
  const fim = lances.at(-1)!
  const parciais = lances.filter((_, i) => i % 2 === 0 && i < lances.length - 1).map(contarLance)
  const quem = comArtigo(l.piece)
  const alvo = segundo?.to ?? l.to
  const pecaNoAlvo = depois.get(alvo)?.type ?? segundo?.captured ?? l.captured

  if (fim.san.endsWith('#')) {
    if (golpe === 'desvio') parciais[0] = desviou(antes, l, resposta!, alvo)
    return { parciais, acerto: porQueEMate(fim.after) }
  }
  const conta = balanco(lances)
  switch (golpe) {
    case 'solta':
      return {
        parciais,
        acerto: `Ninguém protegia ${comArtigo(l.captured!)}. ${maiuscula(comArtigoIndefinido(l.captured!))} vale ${pontos(PECAS[l.captured!].valor)}, e ${o(l.piece, 'sua', 'seu')} ${PECAS[l.piece].nome} continua em segurança.`,
      }
    case 'falsa': {
      const guarda = depois.attackers(l.to, oposta(eu))[0]
      const cravada = depois.get(guarda)!.type
      return {
        parciais,
        acerto: `${maiuscula(naCasa(depois, guarda))} parecia proteger, mas está ${o(cravada, 'cravada', 'cravado')}: se sair de lá, deixa o rei em xeque. Por isso ${comArtigo(l.captured!)} (${pontos(PECAS[l.captured!].valor)}) saiu de graça.`,
      }
    }
    case 'defesa':
      return { parciais, acerto: escapou(antes, l) }
    case 'garfo':
      return { parciais, acerto: conta }
    case 'crava': {
      const rei = casaDoRei(depois, oposta(eu))!
      parciais[0] = `${maiuscula(naCasa(depois, alvo))} ficou ${o(pecaNoAlvo!, 'cravada', 'cravado')}: atrás ${o(pecaNoAlvo!, 'dela', 'dele')} está o rei em ${rei}, e por isso ${o(pecaNoAlvo!, 'ela', 'ele')} não pode fugir do ataque.`
      return { parciais, acerto: conta }
    }
    case 'ataca-cravada': {
      const quemPrende = quemCrava(depois, alvo)!
      parciais[0] = `${maiuscula(naCasa(depois, alvo))} já estava ${o(pecaNoAlvo!, 'presa', 'preso')} ${o(depois.get(quemPrende)!.type, 'pela', 'pelo')} ${PECAS[depois.get(quemPrende)!.type].nome} em ${quemPrende}. Agora ${quem} ataca quem não pode sair.`
      return { parciais, acerto: conta }
    }
    case 'espeto': {
      const frente = resposta!.from
      const dama = depois.get(frente)!.type
      parciais[0] =
        dama === 'k'
          ? `Xeque! O rei é obrigado a sair, e atrás dele está ${naCasa(depois, alvo)}.`
          : `${maiuscula(quem)} ataca ${naCasa(depois, frente)}. Se ${o(dama, 'ela', 'ele')} sair, aparece ${naCasa(depois, alvo)}, que estava atrás.`
      return { parciais, acerto: conta }
    }
    case 'descoberto': {
      if (segundo!.from === l.to) return { parciais, acerto: conta }
      const atras = naCasa(depois, segundo!.from)
      const meus = alvosDe(depois, l.to)
      parciais[0] = `São dois ataques em um lance: ${quem} ataca ${juntar(meus.map((c) => (depois.get(c)!.type === 'k' ? 'o rei' : naCasa(depois, c))))}, e o caminho d${atras} se abriu até ${naCasa(depois, alvo)}.`
      return { parciais, acerto: conta }
    }
    case 'defensor':
      parciais[0] = `Você capturou ${comArtigo(l.captured!)}, que era quem protegia ${naCasa(antes, alvo)}. Ele captura de volta, mas a proteção acabou.`
      return { parciais, acerto: conta }
    case 'desvio':
      parciais[0] = desviou(antes, l, resposta!, alvo)
      return { parciais, acerto: conta }
    case 'presa': {
      const onde = alvosDe(depois, l.to).find((c) => depois.get(c)!.type === segundo!.captured) ?? alvo
      parciais[0] = `${maiuscula(naCasa(depois, onde))} está ${o(depois.get(onde)!.type, 'atacada', 'atacado')} e não tem casa segura para ir.`
      return { parciais, acerto: conta }
    }
    default:
      return {
        parciais,
        acerto: `O peão chegou ao fim e virou ${PECAS[fim.promotion ?? 'q'].nome}. Você trocou 1 ponto por ${PECAS[fim.promotion ?? 'q'].valor}.`,
      }
  }
}

function desviou(antes: Chess, l: Move, resposta: Move, alvo: Square) {
  const guarda = comArtigo(resposta.piece)
  const o_que = antes.get(alvo) ? naCasa(antes, alvo) : `a casa ${alvo}`
  return `Quem guardava ${o_que} era ${guarda} em ${resposta.from}. Para capturar ${comArtigo(l.promotion ?? l.piece)}, ${PECAS[resposta.piece].feminino ? 'ela' : 'ele'} precisa abandonar o posto.`
}

function escapou(antes: Chess, l: Move) {
  const atacante = quemDaXeque(antes)[0]
  const resto =
    antes.moves().length > 1 ? ' Os outros lances também salvavam o rei, mas deixavam você pior.' : ' Era a única saída.'
  const depois = criarJogo(l.after)
  const guardado = l.to === atacante && depois.attackers(l.to, oposta(l.color)).length > 0
  if (l.to === atacante)
    return (
      (guardado
        ? `Você capturou quem dava xeque: ${comArtigo(l.captured!)} saiu do tabuleiro, e o rei ficou livre.`
        : `Você capturou quem dava xeque. O rei está salvo, e ${comArtigo(l.captured!)} saiu de graça.`) + resto
    )
  if (l.piece === 'k')
    return (
      (l.captured
        ? `O rei saiu do ataque e ainda capturou ${comArtigo(l.captured)} em ${l.to}.`
        : `O rei foi para ${l.to}, onde ninguém o ataca.`) + resto
    )
  const ameaca = alvosDe(depois, l.to)[0]
  return (
    `${maiuscula(comArtigo(l.piece))} entrou na frente e cortou o xeque${ameaca ? `, e de lá ainda ataca ${depois.get(ameaca)!.type === 'k' ? 'o rei adversário' : naCasa(depois, ameaca)}` : ''}.` +
    resto
  )
}

/** Setas que mostram o golpe depois do lance: de quem ataca até cada alvo. */
export function setasDoGolpe(l: Move): { de: Square; para: Square }[] {
  const jogo = criarJogo(l.after)
  const rei = casaDoRei(jogo, oposta(l.color))
  const daqui = [l.to, ...quemDaXeque(jogo).filter((c) => c !== l.to)]
  const setas = daqui.flatMap((de) => (de === l.to ? alvosDe(jogo, de) : rei ? [rei] : []).map((para) => ({ de, para })))
  // Quem saiu da frente abriu o caminho de alguém?
  const sem = criarJogo(comVezDe(l.before, l.color))
  for (const c of CASAS) {
    const p = jogo.get(c)
    if (p?.color !== l.color || !'qrb'.includes(p.type) || daqui.includes(c)) continue
    for (const para of alvosDe(jogo, c))
      if (entre(c, para)?.includes(l.from) && !sem.attackers(para, l.color).includes(c)) setas.push({ de: c, para })
  }
  return setas.slice(0, 4)
}

/** Como pedir cada golpe, antes do primeiro lance. */
const PEDIDO: Record<Exclude<Golpe, 'mate'>, string> = {
  solta: 'Uma peça adversária está sem proteção. Capture-a.',
  falsa: 'Uma peça parece protegida, mas quem a protege não pode sair do lugar. Capture-a.',
  defesa: 'Seu rei está em [[xeque]]. Ache a melhor saída.',
  garfo: 'Ataque duas peças com um lance só. Depois, capture uma delas.',
  crava: 'Crave uma peça na frente do rei. Depois, capture-a.',
  'ataca-cravada': 'Uma peça está cravada na frente do rei. Ataque-a e depois capture.',
  espeto: 'Ataque a peça da frente. Quando ela sair, capture a de trás.',
  descoberto: 'Tire uma peça da frente e ataque com duas ao mesmo tempo.',
  defensor: 'Capture primeiro quem protege. Depois, a peça que ficou sozinha.',
  desvio: 'Obrigue o defensor a sair do posto. Depois, aproveite.',
  presa: 'Ataque uma peça que não tem para onde fugir. Depois, capture-a.',
  promocao: 'Leve o peão até o fim do tabuleiro.',
}
/** Lembrete para quem errou. É sempre uma pergunta ou um pedido: vale para qualquer lance errado. */
const PROCURE: Record<Golpe, string> = {
  mate: 'Procure um xeque que não deixe saída.',
  solta: 'Olhe as peças adversárias uma por uma: qual delas ninguém protege?',
  falsa: 'Procure a peça cujo protetor está na frente do próprio rei.',
  defesa: 'Compare as três saídas: capturar quem ataca, bloquear ou mover o rei.',
  garfo: 'Procure uma casa de onde uma peça sua ataque duas ao mesmo tempo.',
  crava: 'Procure uma peça que esteja na mesma linha ou diagonal do próprio rei.',
  'ataca-cravada': 'Procure a peça que não pode sair e veja quem pode atacá-la.',
  espeto: 'Procure duas peças em fila, na mesma linha ou diagonal.',
  descoberto: 'Procure uma peça sua que esteja tapando o caminho de outra.',
  defensor: 'Pergunte quem protege a peça que você quer e comece por ele.',
  desvio: 'Procure a peça que guarda a casa mais importante e dê a ela um motivo para sair.',
  presa: 'Procure uma peça adversária com poucas casas para andar.',
  promocao: 'Procure o peão com o caminho mais livre.',
}

export const procurar = (g: Golpe) => PROCURE[g]
export const pedir = (g: Golpe, lances: number) =>
  g === 'mate' ? `Dê [[xeque-mate]] em ${lances} ${lances === 1 ? 'lance' : 'lances'}.` : PEDIDO[g]

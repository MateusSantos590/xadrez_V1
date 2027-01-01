/** Os seis adversários, do mais fraco ao mais forte. Cada um é uma peça, na ordem em que elas valem mais. */
import type { Forca } from '../xadrez/motor'

export type NivelId = 'peao' | 'cavalo' | 'bispo' | 'torre' | 'dama' | 'rei'
export type Grupo = 'Iniciante' | 'Intermediário' | 'Avançado'
export type Nivel = {
  id: NivelId
  nome: string
  grupo: Grupo
  /** Como ele joga, em palavras que o aluno possa usar contra ele. */
  texto: string
  /** O professor acompanha: avisa do perigo e para o jogo quando um lance perde uma peça. */
  professor: boolean
  forca: Forca
}

/**
 * Cada adversário joga como as pessoas de uma faixa de força (ver xadrez/motor.ts): abre como elas e erra no que elas
 * erram. `cuidado` e `olha` foram ajustados com partidas entre vizinhos, e cada nível vence o anterior com folga.
 */
export const NIVEIS: Nivel[] = [
  {
    id: 'peao',
    nome: 'Peãozinho',
    grupo: 'Iniciante',
    texto: 'Acabou de aprender. Deixa peças soltas e quase nunca olha a sua resposta.',
    professor: true,
    forca: { faixa: 'comeco', olha: 2, tempo: 300, cuidado: 0.1, apego: 2 },
  },
  {
    id: 'cavalo',
    nome: 'Potrinho',
    grupo: 'Iniciante',
    texto: 'Captura com pressa. Em um de cada cinco lances, entrega alguma coisa.',
    professor: true,
    forca: { faixa: 'comeco', olha: 2, tempo: 300, cuidado: 0.5, apego: 2 },
  },
  {
    id: 'bispo',
    nome: 'Bispo Tomé',
    grupo: 'Intermediário',
    texto: 'Confere a sua resposta antes de jogar, mas de vez em quando se distrai.',
    professor: false,
    forca: { faixa: 'pratica', olha: 2, tempo: 400, cuidado: 0.85, apego: 2 },
  },
  {
    id: 'torre',
    nome: 'Dona Torre',
    grupo: 'Intermediário',
    texto: 'Captura o que você deixar solto e quase nunca deixa uma peça sem proteção.',
    professor: false,
    forca: { faixa: 'clube', olha: 3, tempo: 500, cuidado: 1.2, apego: 2 },
  },
  {
    id: 'dama',
    nome: 'Dama Aurora',
    grupo: 'Avançado',
    texto: 'Pensa no lance dela, no seu e no próximo dela. Não se distrai.',
    professor: false,
    forca: { faixa: 'forte', olha: 3, tempo: 600, cuidado: 6, apego: 2 },
  },
  {
    id: 'rei',
    nome: 'Rei Otto',
    grupo: 'Avançado',
    texto: 'Olha até cinco lances à frente e aproveita qualquer descuido.',
    professor: false,
    forca: { faixa: 'forte', olha: 5, tempo: 900, cuidado: 20, apego: 2 },
  },
]
export const NIVEL = Object.fromEntries(NIVEIS.map((n) => [n.id, n])) as Record<NivelId, Nivel>
export const ehNivel = (x: unknown): x is NivelId => NIVEIS.some((n) => n.id === x)
export const numeroDe = (id: NivelId) => NIVEIS.findIndex((n) => n.id === id) + 1

/** Ajuda é o que a pessoa pede: dica ou desfazer. Tentar de novo na pausa não conta, porque quem parou foi o professor. */
export const coroasPor = (ajudas: number) => (ajudas === 0 ? 3 : ajudas <= 3 ? 2 : 1)

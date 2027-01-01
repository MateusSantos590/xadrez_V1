import { ChessKnight, ChessPawn, GraduationCap, House, Lightbulb, Puzzle } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Aba } from '../estado/aba'

/** Nome e desenho de cada aba, no menu. A cor do desenho é a cor da etapa no caminho do início. */
export const MENU: Record<Aba, { nome: string; icone: ReactNode }> = {
  inicio: { nome: 'Início', icone: <House className="icone text-texto-suave" aria-hidden /> },
  jogar: { nome: 'Jogar', icone: <ChessPawn className="icone text-verde" aria-hidden /> },
  pecas: { nome: 'Peças', icone: <ChessKnight className="icone text-creme" aria-hidden /> },
  licoes: { nome: 'Lições', icone: <GraduationCap className="icone text-azul" aria-hidden /> },
  exercicios: { nome: 'Exercícios', icone: <Puzzle className="icone text-laranja" aria-hidden /> },
  dicas: { nome: 'Dicas', icone: <Lightbulb className="icone text-amarelo" aria-hidden /> },
}

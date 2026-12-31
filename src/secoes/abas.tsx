import { ChessKnight, ChessPawn, GraduationCap, House, Lightbulb, Puzzle } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Aba } from '../estado/aba'

/** Nome e desenho de cada aba. `curto` aparece no pé da tela do celular e no menu estreito. */
export const MENU: Record<Aba, { nome: string; curto: string; icone: ReactNode }> = {
  inicio: { nome: 'Início', curto: 'Início', icone: <House className="icone text-texto-suave" aria-hidden /> },
  jogar: { nome: 'Jogar', curto: 'Jogar', icone: <ChessPawn className="icone text-verde" aria-hidden /> },
  pecas: { nome: 'Aprender as peças', curto: 'Peças', icone: <ChessKnight className="icone text-creme" aria-hidden /> },
  licoes: { nome: 'Lições', curto: 'Lições', icone: <GraduationCap className="icone text-azul" aria-hidden /> },
  exercicios: { nome: 'Exercícios', curto: 'Exercícios', icone: <Puzzle className="icone text-laranja" aria-hidden /> },
  dicas: { nome: 'Dicas', curto: 'Dicas', icone: <Lightbulb className="icone text-amarelo" aria-hidden /> },
}

import { Marca } from '../componentes/Passeio'

export function Rodape() {
  return (
    <footer className="faixa">
      <div className="miolo grid gap-x-12 gap-y-6 text-base min-[56rem]:grid-cols-3">
        <div>
          <p className="flex items-center gap-2.5 font-titulo text-lg font-extrabold tracking-tight text-texto">
            <Marca />
            Xadrez Fácil
          </p>
          <p className="mt-3">Um site para quem nunca jogou aprender uma regra por vez e chegar à primeira partida completa.</p>
        </div>
        <p>
          Seu progresso e a partida em andamento ficam salvos só neste navegador. O site não usa cookies e não envia nada para
          ninguém. Se você limpar os dados ou trocar de aparelho, começa de novo.
        </p>
        <p>
          Créditos: regras conferidas pela biblioteca chess.js. Letras Montserrat e Inter, ícones Lucide e peças da fonte DejaVu
          Sans, todos de uso livre.
        </p>
      </div>
    </footer>
  )
}

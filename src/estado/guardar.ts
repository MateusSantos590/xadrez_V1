/**
 * Único ponto de contato com o localStorage. Pode faltar, estar cheio ou ter sido editado à mão:
 * nenhuma leitura é confiável, e quem chama sempre valida o que recebe.
 */
const LIMITE = 100_000

export function lerJson(chave: string): unknown {
  try {
    const texto = localStorage.getItem(chave)
    return texto && texto.length <= LIMITE ? JSON.parse(texto) : null
  } catch {
    return null
  }
}

export function gravarJson(chave: string, valor: unknown) {
  try {
    if (valor === null) localStorage.removeItem(chave)
    else localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    /* sem espaço ou sem permissão: o site segue funcionando, só não lembra */
  }
}

import type { Situacao } from '../services/api'
import { SITUACOES } from '../services/formatos'

export default function Etiqueta({ situacao }: { situacao: Situacao }) {
  return <span className={`etiqueta ${situacao.toLowerCase()}`}>{SITUACOES[situacao]}</span>
}

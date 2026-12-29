import { createContext, useContext } from 'react'
import type { Loja } from '../services/api'

type Contexto = { loja: Loja; atualizar: (loja: Loja) => void }

export const LojaContexto = createContext<Contexto | null>(null)

export function useLoja() {
  const contexto = useContext(LojaContexto)
  if (!contexto) throw new Error('useLoja deve ser usado dentro de LojaProvider')
  return contexto
}

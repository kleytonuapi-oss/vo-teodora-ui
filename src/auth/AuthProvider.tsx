import { useCallback, useMemo, useState, type ReactNode } from 'react'
import type { Sessao } from '../services/api'
import { AuthContexto } from './contexto'

const CHAVE = 'vo-teodora:sessao'

function lerSessao(): Sessao | null {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? 'null')
  } catch {
    return null
  }
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState(lerSessao)

  const iniciar = useCallback((nova: Sessao) => {
    localStorage.setItem(CHAVE, JSON.stringify(nova))
    setSessao(nova)
  }, [])

  const sair = useCallback(() => {
    localStorage.removeItem(CHAVE)
    setSessao(null)
  }, [])

  const valor = useMemo(() => ({ sessao, iniciar, sair }), [sessao, iniciar, sair])
  return <AuthContexto value={valor}>{children}</AuthContexto>
}

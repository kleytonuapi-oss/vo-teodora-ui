import { createContext, useContext } from 'react'
import type { Sessao } from '../services/api'

type Auth = {
  sessao: Sessao | null
  iniciar: (sessao: Sessao) => void
  sair: () => void
}

export const AuthContexto = createContext<Auth | null>(null)

// Página de cada perfil depois do login. O cliente volta para onde estava.
export function paginaInicial(sessao: Sessao, voltar = '/conta') {
  return sessao.usuario.perfil === 'ARTESAO' ? '/painel' : voltar
}

export function useAuth() {
  const auth = useContext(AuthContexto)
  if (!auth) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return auth
}

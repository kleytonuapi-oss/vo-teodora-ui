import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { paginaInicial, useAuth } from '../auth/contexto'
import type { Sessao } from '../services/api'

export default function RotaProtegida({ perfil }: { perfil: Sessao['usuario']['perfil'] }) {
  const { sessao } = useAuth()
  const { pathname } = useLocation()
  if (!sessao) return <Navigate to="/entrar" replace state={{ voltar: pathname }} />
  if (sessao.usuario.perfil !== perfil) return <Navigate to={paginaInicial(sessao)} replace />
  return <Outlet />
}

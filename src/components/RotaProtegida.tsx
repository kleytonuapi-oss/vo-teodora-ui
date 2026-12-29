import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/contexto'

export default function RotaProtegida() {
  const { sessao } = useAuth()
  return sessao ? <Outlet /> : <Navigate to="/entrar" replace />
}

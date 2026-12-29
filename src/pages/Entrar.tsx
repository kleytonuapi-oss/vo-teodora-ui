import { Link, Navigate } from 'react-router-dom'
import { paginaInicial, useAuth } from '../auth/contexto'
import { useEnvio } from '../auth/useEnvio'
import Campo from '../components/Campo'
import { entrar } from '../services/api'

export default function Entrar() {
  const { sessao } = useAuth()
  const { erro, enviando, aoEnviar } = useEnvio(entrar)
  if (sessao) return <Navigate to={paginaInicial(sessao)} replace />

  return (
    <form className="formulario" onSubmit={aoEnviar}>
      <h1>Entrar</h1>
      <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" />
      <Campo rotulo="Senha" name="senha" type="password" autoComplete="current-password" />
      {erro && <p role="alert">{erro}</p>}
      <button disabled={enviando}>{enviando ? 'Entrando...' : 'Entrar'}</button>
      <p>
        Ainda não tem conta? <Link to="/cadastro">Criar conta</Link>
      </p>
    </form>
  )
}

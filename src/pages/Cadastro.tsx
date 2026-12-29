import { Link, Navigate, useLocation } from 'react-router-dom'
import { paginaInicial, useAuth } from '../auth/contexto'
import { useEnvio } from '../auth/useEnvio'
import Campo from '../components/Campo'
import { cadastrar } from '../services/api'

export default function Cadastro() {
  const { sessao } = useAuth()
  const { state } = useLocation()
  const { erro, enviando, aoEnviar } = useEnvio(cadastrar)
  if (sessao) return <Navigate to={paginaInicial(sessao, state?.voltar)} replace />

  return (
    <form className="formulario" onSubmit={aoEnviar}>
      <h1>Criar conta</h1>
      <Campo rotulo="Nome completo" name="nome" autoComplete="name" maxLength={100} />
      <Campo rotulo="CPF" name="cpf" inputMode="numeric" placeholder="000.000.000-00" maxLength={14} />
      <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" maxLength={150} />
      <Campo rotulo="Telefone com DDD" name="telefone" type="tel" autoComplete="tel" maxLength={20} />
      <Campo
        rotulo="Endereço (rua, número e bairro)"
        name="endereco"
        autoComplete="street-address"
        maxLength={255}
      />
      <Campo
        rotulo="Senha (mínimo de 8 caracteres)"
        name="senha"
        type="password"
        autoComplete="new-password"
        minLength={8}
      />
      {erro && <p role="alert">{erro}</p>}
      <button disabled={enviando}>{enviando ? 'Criando conta...' : 'Criar conta'}</button>
      <p>
        Já tem conta? <Link to="/entrar" state={state}>Entrar</Link>
      </p>
    </form>
  )
}

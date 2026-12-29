import { useEffect, useState } from 'react'
import { useAuth } from '../auth/contexto'
import { buscarPerfil, ErroApi, type Perfil } from '../services/api'

function DadosCliente({ token }: { token: string }) {
  const { sair } = useAuth()
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    buscarPerfil(token)
      .then(setPerfil)
      .catch((falha: Error) => {
        if (falha instanceof ErroApi && falha.status === 401) sair()
        else setErro(falha.message)
      })
  }, [token, sair])

  if (erro) return <p role="alert">{erro}</p>
  if (!perfil) return <p>Carregando seus dados...</p>
  return (
    <dl>
      <dt>E-mail</dt>
      <dd>{perfil.email}</dd>
      <dt>Telefone</dt>
      <dd>{perfil.telefone}</dd>
      <dt>Endereço</dt>
      <dd>{perfil.endereco}</dd>
    </dl>
  )
}

export default function Conta() {
  const { sessao } = useAuth()
  if (!sessao) return null

  return (
    <>
      <h1>Olá, {sessao.usuario.nome}</h1>
      {sessao.usuario.perfil === 'CLIENTE' ? (
        <DadosCliente token={sessao.token} />
      ) : (
        <p>Você entrou como artesão.</p>
      )}
    </>
  )
}

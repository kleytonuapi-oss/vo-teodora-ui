import { useState, type FormEvent } from 'react'
import type { Sessao } from '../services/api'
import { useAuth } from './contexto'

// Envia o formulário e inicia a sessão quando a API aceita os dados.
export function useEnvio<T>(enviar: (dados: T) => Promise<Sessao>) {
  const { iniciar } = useAuth()
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const dados = Object.fromEntries(new FormData(evento.currentTarget)) as T
    setErro('')
    setEnviando(true)
    try {
      iniciar(await enviar(dados))
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Algo deu errado. Tente novamente.')
    } finally {
      setEnviando(false)
    }
  }

  return { erro, enviando, aoEnviar }
}

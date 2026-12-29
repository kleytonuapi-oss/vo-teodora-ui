import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/contexto'
import { useCarrinho } from '../carrinho/contexto'
import { useResumo } from '../carrinho/useResumo'
import Campo from '../components/Campo'
import { buscarPerfil, criarPedido, ErroApi } from '../services/api'
import { formatarPreco } from '../services/formatos'

export default function Finalizar() {
  const { sessao, sair } = useAuth()
  const token = sessao?.token ?? ''
  const { esvaziar } = useCarrinho()
  const { linhas, total, carregando, erro: erroResumo } = useResumo()
  const navegar = useNavigate()
  const [endereco, setEndereco] = useState<string | null>(null)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    buscarPerfil(token)
      .then((perfil) => setEndereco(perfil.endereco))
      .catch((falha: Error) => {
        if (falha instanceof ErroApi && falha.status === 401) sair()
        else setErro(falha.message)
      })
  }, [token, sair])

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      const pedido = await criarPedido(token, {
        enderecoEntrega: endereco ?? '',
        itens: linhas.map(({ produto, quantidade }) => ({ produtoId: produto.id, quantidade })),
      })
      await navegar('/pedidos', { replace: true, state: { pedidoFeito: pedido.id } })
      esvaziar()
    } catch (falha) {
      if (falha instanceof ErroApi && falha.status === 401) sair()
      setErro((falha as Error).message)
      setEnviando(false)
    }
  }

  if (erroResumo) return <p role="alert">{erroResumo}</p>
  if (carregando) return <p>Carregando pedido...</p>
  if (linhas.length === 0) {
    return (
      <p>
        Seu carrinho está vazio. <Link to="/">Ver produtos</Link>
      </p>
    )
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <h1>Finalizar pedido</h1>
      <ul className="itens">
        {linhas.map(({ produto, quantidade }) => (
          <li key={produto.id}>
            {quantidade} × {produto.nome} ({formatarPreco(produto.preco)} cada)
          </li>
        ))}
      </ul>
      <p className="total">Total: {formatarPreco(total)}</p>
      <Campo
        rotulo="Endereço de entrega (rua, número e bairro)"
        name="endereco"
        maxLength={255}
        value={endereco ?? ''}
        onChange={(evento) => setEndereco(evento.target.value)}
      />
      <p>Entrega grátis em até 24 horas na zona urbana de São João da Serra - PI.</p>
      {erro && (
        <p role="alert">
          {erro} <Link to="/carrinho">Voltar ao carrinho</Link>
        </p>
      )}
      <button disabled={enviando || endereco === null}>
        {enviando ? 'Enviando pedido...' : 'Confirmar pedido'}
      </button>
    </form>
  )
}

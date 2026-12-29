import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/contexto'
import { ErroApi, listarPedidos, type Pedido } from '../services/api'
import { formatarData, formatarPreco } from '../services/formatos'

const SITUACAO = { PENDENTE: 'Pendente', EM_PRODUCAO: 'Em produção', ENTREGUE: 'Entregue' }

export default function Pedidos() {
  const { sessao, sair } = useAuth()
  const token = sessao?.token ?? ''
  const pedidoFeito = useLocation().state?.pedidoFeito as number | undefined
  const [pedidos, setPedidos] = useState<Pedido[] | null>(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    listarPedidos(token)
      .then(setPedidos)
      .catch((falha: Error) => {
        if (falha instanceof ErroApi && falha.status === 401) sair()
        else setErro(falha.message)
      })
  }, [token, sair])

  return (
    <>
      <h1>Meus pedidos</h1>
      {pedidoFeito && (
        <p role="status" className="sucesso">
          Pedido nº {pedidoFeito} realizado com sucesso!
        </p>
      )}
      {erro && <p role="alert">{erro}</p>}
      {!erro && !pedidos && <p>Carregando pedidos...</p>}
      {pedidos?.length === 0 && (
        <p>
          Você ainda não fez pedidos. <Link to="/">Ver produtos</Link>
        </p>
      )}
      <ul className="lista">
        {pedidos?.map((pedido) => (
          <li key={pedido.id}>
            <div>
              <strong>Pedido nº {pedido.id}</strong>
              <p>
                {formatarData(pedido.dataPedido)} · {SITUACAO[pedido.status]}
              </p>
              <ul className="itens">
                {pedido.itens.map((item) => (
                  <li key={item.id}>
                    {item.quantidade} × {item.produto.nome} ({formatarPreco(item.precoUnitario)} cada)
                  </li>
                ))}
              </ul>
              <p>Entrega: {pedido.enderecoEntrega}</p>
            </div>
            <strong>{formatarPreco(pedido.valorTotal)}</strong>
          </li>
        ))}
      </ul>
    </>
  )
}

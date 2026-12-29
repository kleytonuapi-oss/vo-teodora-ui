import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/contexto'
import AvisarPorWhatsapp from '../components/AvisarPorWhatsapp'
import Etiqueta from '../components/Etiqueta'
import ItensPedido from '../components/ItensPedido'
import { ErroApi, listarPedidos, type PedidoDoCliente } from '../services/api'
import { formatarData, formatarPreco } from '../services/formatos'

export default function Pedidos() {
  const { sessao, sair } = useAuth()
  const token = sessao?.token ?? ''
  const pedidoFeito = useLocation().state?.pedidoFeito as number | undefined
  const [pedidos, setPedidos] = useState<PedidoDoCliente[] | null>(null)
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
                {formatarData(pedido.dataPedido)} <Etiqueta situacao={pedido.status} />{' '}
                {pedido.pagoEm && <span className="etiqueta entregue">Pago</span>}
              </p>
              <ItensPedido itens={pedido.itens} />
              {Number(pedido.taxaPix) > 0 && (
                <p>Taxa do Pix: {formatarPreco(pedido.taxaPix)}</p>
              )}
              <p>Entrega: {pedido.enderecoEntrega}</p>
            </div>
            <div className="acoes">
              <strong>
                {formatarPreco(Number(pedido.valorTotal) + Number(pedido.taxaPix))}
              </strong>
              {pedido.podePagar && (
                <Link
                  to={`/pedidos/${pedido.id}/pagamento`}
                  className="botao"
                  aria-label={`Pagar pedido ${pedido.id} com Pix`}
                >
                  Pagar com Pix
                </Link>
              )}
              {pedido.status !== 'ENTREGUE' && <AvisarPorWhatsapp pedido={pedido} />}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

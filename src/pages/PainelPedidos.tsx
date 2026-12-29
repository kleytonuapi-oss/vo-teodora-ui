import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth/contexto'
import Etiqueta from '../components/Etiqueta'
import ItensPedido from '../components/ItensPedido'
import {
  alterarSituacao,
  ErroApi,
  listarPedidosDaLoja,
  type PedidoDaLoja,
  type Situacao,
} from '../services/api'
import { formatarData, formatarPreco, SITUACOES } from '../services/formatos'

const INTERVALO = 30_000

// Próximo passo de cada pedido, com um toque.
const PROXIMA = {
  PENDENTE: { status: 'EM_PRODUCAO', texto: 'Iniciar produção' },
  EM_PRODUCAO: { status: 'ENTREGUE', texto: 'Marcar como entregue' },
  ENTREGUE: null,
} as const

export default function PainelPedidos() {
  const { sessao, sair } = useAuth()
  const token = sessao?.token ?? ''
  const [pedidos, setPedidos] = useState<PedidoDaLoja[] | null>(null)
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState<number | null>(null)

  const tratarErro = useCallback(
    (falha: Error) => {
      if (falha instanceof ErroApi && falha.status === 401) sair()
      else setErro(falha.message)
    },
    [sair],
  )

  const carregar = useCallback(
    () =>
      listarPedidosDaLoja(token)
        .then((lista) => {
          setPedidos(lista)
          setErro('')
        })
        .catch(tratarErro),
    [token, tratarErro],
  )

  // Busca novos pedidos enquanto a página estiver visível.
  useEffect(() => {
    void carregar()
    const relogio = setInterval(() => {
      if (!document.hidden) void carregar()
    }, INTERVALO)
    return () => clearInterval(relogio)
  }, [carregar])

  async function mudar(id: number, status: Situacao) {
    setSalvando(id)
    try {
      await alterarSituacao(token, id, status)
      await carregar()
    } catch (falha) {
      tratarErro(falha as Error)
    } finally {
      setSalvando(null)
    }
  }

  const pendentes = pedidos?.filter((pedido) => pedido.status === 'PENDENTE').length ?? 0

  return (
    <>
      <h1>Pedidos</h1>
      {erro && <p role="alert">{erro}</p>}
      {!erro && !pedidos && <p>Carregando pedidos...</p>}
      {pedidos?.length === 0 && <p>Nenhum pedido recebido.</p>}
      {pendentes > 0 && (
        <p role="status" className="sucesso">
          {pendentes === 1 ? '1 pedido pendente' : `${pendentes} pedidos pendentes`}
        </p>
      )}
      <ul className="lista">
        {pedidos?.map((pedido) => {
          const proxima = PROXIMA[pedido.status]
          return (
            <li key={pedido.id}>
              <div>
                <strong>Pedido nº {pedido.id}</strong>
                <Etiqueta situacao={pedido.status} />
                {pedido.pagoEm && <span className="etiqueta entregue">Pago</span>}
                <p>
                  {formatarData(pedido.dataPedido)} · {formatarPreco(pedido.valorTotal)}
                </p>
                <ItensPedido itens={pedido.itens} />
                <p>
                  {pedido.cliente.nome} · {pedido.cliente.telefone}
                </p>
                <p>Entrega: {pedido.enderecoEntrega}</p>
                {pedido.bairroEntrega && <p>Bairro: {pedido.bairroEntrega}</p>}
              </div>
              <div className="acoes">
                {proxima && (
                  <button
                    type="button"
                    aria-label={`${proxima.texto}: pedido ${pedido.id}`}
                    disabled={salvando === pedido.id}
                    onClick={() => void mudar(pedido.id, proxima.status)}
                  >
                    {proxima.texto}
                  </button>
                )}
                <label className="campo">
                  Situação
                  <select
                    aria-label={`Situação do pedido ${pedido.id}`}
                    value={pedido.status}
                    disabled={salvando === pedido.id}
                    onChange={(evento) => void mudar(pedido.id, evento.target.value as Situacao)}
                  >
                    {Object.entries(SITUACOES).map(([valor, nome]) => (
                      <option key={valor} value={valor}>
                        {nome}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}

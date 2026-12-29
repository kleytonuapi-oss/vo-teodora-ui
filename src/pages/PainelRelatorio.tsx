import { useEffect, useState } from 'react'
import { useAuth } from '../auth/contexto'
import { buscarRelatorio, ErroApi, type Relatorio, type Situacao } from '../services/api'
import { formatarPreco, SITUACOES } from '../services/formatos'

export default function PainelRelatorio() {
  const { sessao, sair } = useAuth()
  const token = sessao?.token ?? ''
  const [relatorio, setRelatorio] = useState<Relatorio | null>(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    buscarRelatorio(token)
      .then(setRelatorio)
      .catch((falha: Error) => {
        if (falha instanceof ErroApi && falha.status === 401) sair()
        else setErro(falha.message)
      })
  }, [token, sair])

  if (erro) return <p role="alert">{erro}</p>
  if (!relatorio) return <p>Carregando relatório...</p>

  return (
    <>
      <h1>Relatório de vendas</h1>
      <dl className="numeros">
        <div>
          <dt>Total vendido</dt>
          <dd>{formatarPreco(relatorio.totalVendido)}</dd>
        </div>
        <div>
          <dt>Total pago por Pix</dt>
          <dd>{formatarPreco(relatorio.totalPago)}</dd>
        </div>
        <div>
          <dt>Pedidos recebidos</dt>
          <dd>{relatorio.pedidos}</dd>
        </div>
        {Object.entries(SITUACOES).map(([situacao, nome]) => (
          <div key={situacao}>
            <dt>{nome}</dt>
            <dd>{relatorio.porSituacao[situacao as Situacao]}</dd>
          </div>
        ))}
      </dl>
      <h2>Produtos mais vendidos</h2>
      {relatorio.maisVendidos.length === 0 ? (
        <p>Nenhuma venda registrada.</p>
      ) : (
        <ol>
          {relatorio.maisVendidos.map((produto) => (
            <li key={produto.produtoId}>
              {produto.nome}: {produto.quantidade}{' '}
              {produto.quantidade === 1 ? 'unidade' : 'unidades'}
            </li>
          ))}
        </ol>
      )}
    </>
  )
}

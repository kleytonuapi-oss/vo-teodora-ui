import { useEffect, useState } from 'react'
import { useAuth } from '../auth/contexto'
import {
  buscarRelatorio,
  ErroApi,
  type Periodo,
  type Relatorio,
  type Situacao,
} from '../services/api'
import { diaDeHoje, formatarPreco, SITUACOES } from '../services/formatos'

const ATALHOS = [
  { nome: 'Tudo', dias: null },
  { nome: 'Hoje', dias: 0 },
  { nome: 'Últimos 7 dias', dias: 6 },
  { nome: 'Últimos 30 dias', dias: 29 },
]

const periodoDe = (dias: number | null): Periodo =>
  dias === null ? { de: '', ate: '' } : { de: diaDeHoje(dias), ate: diaDeHoje() }

export default function PainelRelatorio() {
  const { sessao, sair } = useAuth()
  const token = sessao?.token ?? ''
  const [relatorio, setRelatorio] = useState<Relatorio | null>(null)
  const [periodo, setPeriodo] = useState(() => periodoDe(null))
  const [erro, setErro] = useState('')

  useEffect(() => {
    let atual = true
    buscarRelatorio(token, periodo)
      .then((dados) => {
        if (!atual) return
        setRelatorio(dados)
        setErro('')
      })
      .catch((falha: Error) => {
        if (!atual) return
        if (falha instanceof ErroApi && falha.status === 401) sair()
        else setErro(falha.message)
      })
    return () => {
      atual = false
    }
  }, [token, sair, periodo])

  return (
    <>
      <h1>Relatório de vendas</h1>
      <div className="filtros">
        <div className="acoes" role="group" aria-label="Período">
          {ATALHOS.map(({ nome, dias }) => {
            const opcao = periodoDe(dias)
            const ativo = opcao.de === periodo.de && opcao.ate === periodo.ate
            return (
              <button
                key={nome}
                type="button"
                className={ativo ? undefined : 'secundario'}
                aria-pressed={ativo}
                onClick={() => setPeriodo(opcao)}
              >
                {nome}
              </button>
            )
          })}
        </div>
        <label className="campo">
          De
          <input
            type="date"
            value={periodo.de}
            max={periodo.ate || undefined}
            onChange={(evento) => setPeriodo({ ...periodo, de: evento.target.value })}
          />
        </label>
        <label className="campo">
          Até
          <input
            type="date"
            value={periodo.ate}
            min={periodo.de || undefined}
            onChange={(evento) => setPeriodo({ ...periodo, ate: evento.target.value })}
          />
        </label>
      </div>
      {erro && <p role="alert">{erro}</p>}
      {!erro && !relatorio && <p>Carregando relatório...</p>}
      {!erro && relatorio && <Numeros relatorio={relatorio} />}
    </>
  )
}

function Numeros({ relatorio }: { relatorio: Relatorio }) {
  return (
    <>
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

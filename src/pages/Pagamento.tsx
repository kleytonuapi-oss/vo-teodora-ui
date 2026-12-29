import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../auth/contexto'
import { consultarPagamento, ErroApi, gerarPagamento, type Pagamento as Dados } from '../services/api'
import { formatarPreco } from '../services/formatos'

const INTERVALO = 5_000

export default function Pagamento() {
  const { sessao, sair } = useAuth()
  const token = sessao?.token ?? ''
  const id = Number(useParams().id)
  const pedidoFeito = useLocation().state?.pedidoFeito as number | undefined
  const [dados, setDados] = useState<Dados | null>(null)
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)
  const [aviso, setAviso] = useState('')
  const taxa = Number(dados?.taxaPix ?? 0)
  const total = Number(dados?.valorTotal ?? 0) + taxa
  const aguardando = dados?.pago === false

  useEffect(() => {
    gerarPagamento(token, id)
      .then(setDados)
      .catch((falha: Error) => {
        if (falha instanceof ErroApi && falha.status === 401) sair()
        else setErro(falha.message)
      })
  }, [token, id, sair, tentativa])

  // Verifica se o pagamento foi confirmado enquanto a página estiver visível.
  useEffect(() => {
    if (!aguardando) return
    const relogio = setInterval(() => {
      if (document.hidden) return
      consultarPagamento(token, id)
        .then(({ pago }) => {
          if (pago) setDados((atual) => atual && { ...atual, pago })
        })
        .catch((falha: Error) => {
          if (falha instanceof ErroApi && falha.status === 401) sair()
        })
    }, INTERVALO)
    return () => clearInterval(relogio)
  }, [aguardando, token, id, sair])

  async function copiar(codigo: string) {
    try {
      await navigator.clipboard.writeText(codigo)
      setAviso('Código copiado.')
    } catch {
      setAviso('Não foi possível copiar. Selecione o código e copie manualmente.')
    }
  }

  return (
    <section className="pagamento">
      <h1>Pagamento do pedido nº {id}</h1>
      {pedidoFeito === id && !dados?.pago && (
        <p className="sucesso">Pedido realizado! Falta só o pagamento.</p>
      )}
      {erro && (
        <>
          <p role="alert">{erro}</p>
          <button
            type="button"
            onClick={() => {
              setErro('')
              setTentativa(tentativa + 1)
            }}
          >
            Tentar novamente
          </button>
        </>
      )}
      {!erro && !dados && <p role="status">Gerando o Pix...</p>}
      {dados?.pago && (
        <p role="status" className="sucesso">
          Pagamento confirmado! Recebemos {formatarPreco(total)}.
        </p>
      )}
      {dados?.pago === false && (
        <>
          <p className="total">Total: {formatarPreco(total)}</p>
          {taxa > 0 && <p>Inclui a taxa do Pix de {formatarPreco(taxa)}.</p>}
          <p>Leia o QR Code no aplicativo do banco ou use o código Pix copia e cola.</p>
          <img
            className="qr-code"
            src={`data:image/png;base64,${dados.qrCode}`}
            alt="QR Code do Pix"
            width={240}
            height={240}
          />
          <label className="campo">
            Pix copia e cola
            <textarea readOnly rows={4} value={dados.copiaECola} />
          </label>
          <button type="button" onClick={() => void copiar(dados.copiaECola)}>
            Copiar código
          </button>
          <p role="status">{aviso}</p>
          <p>
            Aguardando o pagamento. Esta página é atualizada sozinha. Projeto acadêmico: o Pix é de
            teste e não movimenta dinheiro real.
          </p>
        </>
      )}
      <p>
        <Link to="/pedidos">Ver meus pedidos</Link>
      </p>
    </section>
  )
}

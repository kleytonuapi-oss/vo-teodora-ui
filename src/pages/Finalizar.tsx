import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/contexto'
import { useCarrinho } from '../carrinho/contexto'
import { useResumo } from '../carrinho/useResumo'
import Campo from '../components/Campo'
import { useLoja } from '../loja/contexto'
import {
  buscarLoja,
  buscarPerfil,
  criarPedido,
  ErroApi,
  listarBairros,
  type Bairro,
} from '../services/api'
import { formatarPreco } from '../services/formatos'

const FORA_DA_AREA = 'fora'

export default function Finalizar() {
  const { sessao, sair } = useAuth()
  const token = sessao?.token ?? ''
  const { esvaziar } = useCarrinho()
  const { linhas, total, carregando, erro: erroResumo } = useResumo()
  const { loja, atualizar } = useLoja()
  const { whatsapp, taxaPix } = loja
  const taxa = Number(taxaPix)
  const navegar = useNavigate()
  const [endereco, setEndereco] = useState<string | null>(null)
  const [bairros, setBairros] = useState<Bairro[] | null>(null)
  const [bairro, setBairro] = useState('')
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

  useEffect(() => {
    // A taxa pode ter mudado desde que o site foi aberto.
    Promise.all([listarBairros(), buscarLoja()])
      .then(([lista, atual]) => {
        atualizar(atual)
        setBairros(lista)
      })
      .catch((falha: Error) => setErro(falha.message))
  }, [atualizar])

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      const pedido = await criarPedido(token, {
        enderecoEntrega: endereco ?? '',
        bairroId: Number(bairro),
        itens: linhas.map(({ produto, quantidade }) => ({ produtoId: produto.id, quantidade })),
      })
      await navegar(pedido.podePagar ? `/pedidos/${pedido.id}/pagamento` : '/pedidos', { replace: true, state: { pedidoFeito: pedido.id } })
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
      {taxa > 0 && (
        <p>
          Produtos: {formatarPreco(total)}
          <br />
          Taxa do Pix: {formatarPreco(taxa)}
        </p>
      )}
      <p className="total">Total: {formatarPreco(total + taxa)}</p>
      <Campo
        rotulo="Endereço de entrega (rua e número)"
        name="endereco"
        maxLength={255}
        value={endereco ?? ''}
        onChange={(evento) => setEndereco(evento.target.value)}
      />
      <label className="campo">
        Bairro
        <select
          name="bairro"
          value={bairro}
          onChange={(evento) => {
            setBairro(evento.target.value)
            setErro('')
          }}
          required
        >
          <option value="" disabled>
            Escolha
          </option>
          {bairros?.map(({ id, nome }) => (
            <option key={id} value={id}>
              {nome}
            </option>
          ))}
          <option value={FORA_DA_AREA}>Outro bairro ou zona rural</option>
        </select>
      </label>
      {bairro === FORA_DA_AREA && (
        <p role="alert">
          Não é possível finalizar: a entrega pelo site atende somente os bairros da lista. Para
          outros locais, combine a entrega com o vendedor
          {whatsapp && (
            <>
              {' '}
              <a href={`https://wa.me/55${whatsapp}`} target="_blank" rel="noreferrer">
                pelo WhatsApp
              </a>
            </>
          )}
          .
        </p>
      )}
      <p>Entrega grátis em até 24 horas na zona urbana de São João da Serra, PI.</p>
      {erro && (
        <p role="alert">
          {erro} <Link to="/carrinho">Voltar ao carrinho</Link>
        </p>
      )}
      <button disabled={enviando || endereco === null || !bairros || bairro === FORA_DA_AREA}>
        {enviando ? 'Enviando pedido...' : 'Confirmar pedido'}
      </button>
    </form>
  )
}

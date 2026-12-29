import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth/contexto'
import FormularioProduto from '../components/FormularioProduto'
import ResumoPainel from '../components/ResumoPainel'
import {
  buscarResumo,
  criarProduto,
  editarProduto,
  ErroApi,
  excluirProduto,
  listarProdutos,
  type DadosProduto,
  type Produto,
  type Resumo,
} from '../services/api'
import { formatarPreco } from '../services/formatos'

function situacaoDoEstoque(quantidade: number, minimo: number) {
  if (quantidade === 0) return 'Esgotado'
  if (quantidade <= minimo) return 'Estoque baixo'
  return ''
}

export default function Painel() {
  const { sessao, sair } = useAuth()
  const token = sessao?.token ?? ''
  const [produtos, setProdutos] = useState<Produto[] | null>(null)
  const [resumo, setResumo] = useState<Resumo | null>(null)
  const [editando, setEditando] = useState<Produto | 'novo' | null>(null)
  const [erro, setErro] = useState('')

  const carregar = useCallback(
    () =>
      Promise.all([listarProdutos(), buscarResumo(token)])
        .then(([lista, numeros]) => {
          setProdutos(lista)
          setResumo(numeros)
          setErro('')
        })
        .catch((falha: Error) => {
          if (falha instanceof ErroApi && falha.status === 401) sair()
          else setErro(falha.message)
        }),
    [token, sair],
  )

  useEffect(() => {
    void carregar()
  }, [carregar])

  // Sessão vencida volta para a tela de login.
  function tratarSessao(falha: unknown) {
    if (falha instanceof ErroApi && falha.status === 401) sair()
  }

  async function salvar(dados: DadosProduto) {
    try {
      if (editando && editando !== 'novo') await editarProduto(token, editando.id, dados)
      else await criarProduto(token, dados)
    } catch (falha) {
      tratarSessao(falha)
      throw falha
    }
    setEditando(null)
    await carregar()
  }

  async function excluir(produto: Produto) {
    const aviso = produto.qtdEstoque > 0 ? ` Ainda há ${produto.qtdEstoque} em estoque.` : ''
    if (!window.confirm(`Excluir "${produto.nome}"?${aviso}`)) return
    try {
      await excluirProduto(token, produto.id)
      await carregar()
    } catch (falha) {
      tratarSessao(falha)
      setErro((falha as Error).message)
    }
  }

  if (editando) {
    return (
      <FormularioProduto
        produto={editando === 'novo' ? null : editando}
        aoSalvar={salvar}
        aoCancelar={() => setEditando(null)}
      />
    )
  }

  return (
    <>
      {resumo && <ResumoPainel resumo={resumo} />}
      <div className="titulo">
        <h1>Produtos e estoque</h1>
        <button type="button" onClick={() => setEditando('novo')}>
          Novo produto
        </button>
      </div>
      {erro && <p role="alert">{erro}</p>}
      {!erro && !produtos && <p>Carregando produtos...</p>}
      {produtos?.length === 0 && <p>Nenhum produto cadastrado.</p>}

      <ul className="lista">
        {produtos?.map((produto) => {
          const situacao = situacaoDoEstoque(produto.qtdEstoque, resumo?.estoqueMinimo ?? 0)
          return (
            <li key={produto.id}>
              <div>
                <strong>{produto.nome}</strong>
                <p>
                  {formatarPreco(produto.preco)} · {produto.qtdEstoque} em estoque
                  {situacao && <span className="etiqueta alerta">{situacao}</span>}
                </p>
              </div>
              <div className="acoes">
                <button
                  type="button"
                  aria-label={`Editar ${produto.nome}`}
                  onClick={() => setEditando(produto)}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="secundario"
                  aria-label={`Excluir ${produto.nome}`}
                  onClick={() => void excluir(produto)}
                >
                  Excluir
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}

import { useEffect, useState } from 'react'
import { useAuth } from '../auth/contexto'
import { useCarrinho } from '../carrinho/contexto'
import { listarProdutos, type Produto } from '../services/api'
import { formatarPreco } from '../services/formatos'

export default function Catalogo() {
  const { sessao } = useAuth()
  const { itens, definir } = useCarrinho()
  const [produtos, setProdutos] = useState<Produto[] | null>(null)
  const [erro, setErro] = useState(false)
  const podeComprar = sessao?.usuario.perfil !== 'ARTESAO'

  useEffect(() => {
    listarProdutos()
      .then(setProdutos)
      .catch(() => setErro(true))
  }, [])

  return (
    <>
      <h1>Produtos Vó Teodora</h1>
      <p>Produtos artesanais de caju de São João da Serra - PI</p>

      {erro && <p role="alert">Não foi possível carregar os produtos. Tente novamente.</p>}
      {!erro && !produtos && <p>Carregando produtos...</p>}
      {produtos?.length === 0 && <p>Nenhum produto cadastrado.</p>}

      <ul className="catalogo">
        {produtos?.map((produto) => {
          const noCarrinho = itens.find((item) => item.produtoId === produto.id)?.quantidade ?? 0
          return (
            <li key={produto.id}>
              {produto.fotoUrl && <img src={produto.fotoUrl} alt={produto.nome} />}
              <h2>{produto.nome}</h2>
              <p>{produto.descricao}</p>
              <strong>{formatarPreco(produto.preco)}</strong>
              {produto.qtdEstoque === 0 && <p>Esgotado</p>}
              {podeComprar && produto.qtdEstoque > 0 && (
                <button
                  type="button"
                  className="comprar"
                  aria-label={`Adicionar ${produto.nome} ao carrinho`}
                  disabled={noCarrinho >= produto.qtdEstoque}
                  onClick={() => definir(produto.id, noCarrinho + 1)}
                >
                  {noCarrinho ? `Adicionar mais (${noCarrinho} no carrinho)` : 'Adicionar ao carrinho'}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}

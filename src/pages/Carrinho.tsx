import { Link } from 'react-router-dom'
import { useCarrinho } from '../carrinho/contexto'
import { useResumo } from '../carrinho/useResumo'
import Caju from '../components/Caju'
import { formatarPreco } from '../services/formatos'

export default function Carrinho() {
  const { definir } = useCarrinho()
  const { linhas, total, semEstoque, carregando, erro } = useResumo()

  if (carregando) return <p>Carregando carrinho...</p>
  if (erro) return <p role="alert">{erro}</p>
  if (linhas.length === 0) {
    return (
      <div className="vazio">
        <Caju />
        <h1>Seu carrinho está vazio</h1>
        <p>Escolha um produto do catálogo para começar.</p>
        <Link to="/" className="botao">
          Ver produtos
        </Link>
      </div>
    )
  }

  return (
    <>
      <h1>Carrinho</h1>
      <ul className="lista">
        {linhas.map(({ produto, quantidade }) => (
          <li key={produto.id}>
            <div>
              <strong>{produto.nome}</strong>
              <p>{formatarPreco(produto.preco)} cada</p>
              {quantidade > produto.qtdEstoque && (
                <p role="alert">
                  {produto.qtdEstoque === 0
                    ? 'Produto esgotado. Remova para continuar.'
                    : `Só há ${produto.qtdEstoque} em estoque.`}
                </p>
              )}
            </div>
            <div className="acoes">
              <button
                type="button"
                className="secundario"
                aria-label={`Diminuir ${produto.nome}`}
                disabled={quantidade === 1}
                onClick={() => definir(produto.id, quantidade - 1)}
              >
                −
              </button>
              <span className="quantidade">{quantidade}</span>
              <button
                type="button"
                className="secundario"
                aria-label={`Aumentar ${produto.nome}`}
                disabled={quantidade >= produto.qtdEstoque}
                onClick={() => definir(produto.id, quantidade + 1)}
              >
                +
              </button>
              <button
                type="button"
                className="secundario"
                aria-label={`Remover ${produto.nome}`}
                onClick={() => definir(produto.id, 0)}
              >
                Remover
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p className="total">Total: {formatarPreco(total)}</p>
      {semEstoque ? (
        <p>Ajuste as quantidades para finalizar o pedido.</p>
      ) : (
        <Link to="/finalizar" className="botao">
          Finalizar pedido
        </Link>
      )}
    </>
  )
}

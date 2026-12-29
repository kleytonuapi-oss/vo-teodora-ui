import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/contexto'
import { useCarrinho } from '../carrinho/contexto'
import Caju from '../components/Caju'
import Icone from '../components/Icone'
import { listarProdutos, type Produto } from '../services/api'
import { formatarPreco } from '../services/formatos'

export default function Catalogo() {
  const { sessao } = useAuth()
  const { itens, definir } = useCarrinho()
  const [produtos, setProdutos] = useState<Produto[] | null>(null)
  const [erro, setErro] = useState(false)
  const podeComprar = sessao?.usuario.perfil !== 'ARTESAO'
  const total = itens.reduce((soma, item) => soma + item.quantidade, 0)

  useEffect(() => {
    listarProdutos()
      .then(setProdutos)
      .catch(() => setErro(true))
  }, [])

  return (
    <>
      <section className="destaque">
        <div>
          <h1>Os melhores derivados do caju na sua mesa</h1>
          <p>Doces, castanhas e cajuína de produção artesanal, direto de quem faz.</p>
          <ul>
            <li>
              <Icone nome="local" /> São João da Serra, PI
            </li>
            <li>
              <Icone nome="entrega" /> Entrega grátis em até 24 horas na zona urbana
            </li>
          </ul>
          <a href="#produtos" className="botao">
            Ver produtos
          </a>
        </div>
        <Caju />
      </section>

      <section id="produtos">
        <h2>Produtos</h2>
        {erro && <p role="alert">Não foi possível carregar os produtos. Tente novamente.</p>}
        {!erro && !produtos && (
          <>
            <p role="status">Carregando produtos...</p>
            <ul className="catalogo" aria-hidden="true">
              {[1, 2, 3].map((item) => (
                <li key={item} className="esqueleto" />
              ))}
            </ul>
          </>
        )}
        {produtos?.length === 0 && <p>Nenhum produto cadastrado.</p>}

        <ul className="catalogo">
          {produtos?.map((produto) => {
            const noCarrinho = itens.find((item) => item.produtoId === produto.id)?.quantidade ?? 0
            const esgotado = produto.qtdEstoque === 0
            return (
              <li key={produto.id} className={esgotado ? 'esgotado' : undefined}>
                <div className="foto">
                  {produto.fotoUrl ? (
                    <img src={produto.fotoUrl} alt={produto.nome} loading="lazy" />
                  ) : (
                    <Caju />
                  )}
                  {esgotado && <span className="etiqueta alerta">Esgotado</span>}
                </div>
                <h3>{produto.nome}</h3>
                <p>{produto.descricao}</p>
                <strong className="preco">{formatarPreco(produto.preco)}</strong>
                {podeComprar && !esgotado && (
                  <button
                    type="button"
                    aria-label={`Adicionar ${produto.nome} ao carrinho`}
                    disabled={noCarrinho >= produto.qtdEstoque}
                    onClick={() => definir(produto.id, noCarrinho + 1)}
                  >
                    {noCarrinho ? `Adicionar mais (${noCarrinho})` : 'Adicionar ao carrinho'}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      {podeComprar && total > 0 && (
        <div className="barra-carrinho">
          <p role="status">
            {total === 1 ? '1 item adicionado' : `${total} itens adicionados`}
          </p>
          <Link to="/carrinho" className="botao">
            Ver carrinho
          </Link>
        </div>
      )}
    </>
  )
}

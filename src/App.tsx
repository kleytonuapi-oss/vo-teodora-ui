import { useEffect, useState } from 'react'
import { listarProdutos, type Produto } from './services/api'

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export default function App() {
  const [produtos, setProdutos] = useState<Produto[] | null>(null)
  const [erro, setErro] = useState(false)

  useEffect(() => {
    listarProdutos()
      .then(setProdutos)
      .catch(() => setErro(true))
  }, [])

  return (
    <main>
      <h1>Produtos Vó Teodora</h1>
      <p>Produtos artesanais de caju de São João da Serra - PI</p>

      {erro && <p role="alert">Não foi possível carregar os produtos. Tente novamente.</p>}
      {!erro && !produtos && <p>Carregando produtos...</p>}
      {produtos?.length === 0 && <p>Nenhum produto cadastrado.</p>}

      <ul className="catalogo">
        {produtos?.map((produto) => (
          <li key={produto.id}>
            {produto.fotoUrl && <img src={produto.fotoUrl} alt={produto.nome} />}
            <h2>{produto.nome}</h2>
            <p>{produto.descricao}</p>
            <strong>{moeda.format(Number(produto.preco))}</strong>
            {produto.qtdEstoque === 0 && <p>Esgotado</p>}
          </li>
        ))}
      </ul>
    </main>
  )
}

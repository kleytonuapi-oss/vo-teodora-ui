import { useEffect, useState } from 'react'
import { listarProdutos, type Produto } from '../services/api'
import { useCarrinho } from './contexto'

// Junta o carrinho com o preço e o estoque atuais de cada produto.
export function useResumo() {
  const { itens, manterSomente } = useCarrinho()
  const [produtos, setProdutos] = useState<Produto[] | null>(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    listarProdutos()
      .then((lista) => {
        setProdutos(lista)
        manterSomente(lista.map((produto) => produto.id))
      })
      .catch((falha: Error) => setErro(falha.message))
  }, [manterSomente])

  const linhas = itens.flatMap(({ produtoId, quantidade }) => {
    const produto = produtos?.find((candidato) => candidato.id === produtoId)
    return produto ? [{ produto, quantidade }] : []
  })
  // Soma em centavos para evitar erros de arredondamento.
  const centavos = linhas.reduce(
    (soma, { produto, quantidade }) => soma + Math.round(Number(produto.preco) * 100) * quantidade,
    0,
  )

  return {
    linhas,
    total: centavos / 100,
    semEstoque: linhas.some(({ produto, quantidade }) => quantidade > produto.qtdEstoque),
    carregando: !produtos && !erro,
    erro,
  }
}

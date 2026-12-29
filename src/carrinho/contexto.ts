import { createContext, useContext } from 'react'

export type ItemCarrinho = { produtoId: number; quantidade: number }

type Carrinho = {
  itens: ItemCarrinho[]
  // Quantidade zero remove o produto.
  definir: (produtoId: number, quantidade: number) => void
  // Descarta produtos que saíram do catálogo.
  manterSomente: (produtoIds: number[]) => void
  esvaziar: () => void
}

export const CarrinhoContexto = createContext<Carrinho | null>(null)

export function useCarrinho() {
  const carrinho = useContext(CarrinhoContexto)
  if (!carrinho) throw new Error('useCarrinho deve ser usado dentro de CarrinhoProvider')
  return carrinho
}

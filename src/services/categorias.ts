import type { Categoria, Produto } from './api'

export const CATEGORIAS: { valor: Categoria; nome: string }[] = [
  { valor: 'DOCES', nome: 'Doces' },
  { valor: 'CASTANHAS', nome: 'Castanhas' },
  { valor: 'BEBIDAS', nome: 'Bebidas' },
]

// Ignora acentos e maiúsculas: "cajuina" encontra "Cajuína".
const simplificar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()

export function filtrarProdutos(produtos: Produto[], busca: string, categoria: Categoria | null) {
  const palavras = simplificar(busca).split(/\s+/).filter(Boolean)
  return produtos.filter((produto) => {
    const texto = simplificar(`${produto.nome} ${produto.descricao}`)
    return (
      (!categoria || produto.categoria === categoria) &&
      palavras.every((palavra) => texto.includes(palavra))
    )
  })
}

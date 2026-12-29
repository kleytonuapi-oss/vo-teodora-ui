const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333'

export type Produto = {
  id: number
  nome: string
  descricao: string
  preco: string
  qtdEstoque: number
  fotoUrl: string | null
}

export async function listarProdutos(): Promise<Produto[]> {
  const resposta = await fetch(`${API_URL}/produtos`)
  if (!resposta.ok) throw new Error('Não foi possível carregar os produtos')
  return resposta.json()
}

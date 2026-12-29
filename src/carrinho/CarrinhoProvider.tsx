import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { CarrinhoContexto, type ItemCarrinho } from './contexto'

const CHAVE = 'vo-teodora:carrinho'

function lerItens(): ItemCarrinho[] {
  try {
    const itens = JSON.parse(localStorage.getItem(CHAVE) ?? '[]')
    return Array.isArray(itens) ? itens : []
  } catch {
    return []
  }
}

export default function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState(lerItens)

  useEffect(() => {
    localStorage.setItem(CHAVE, JSON.stringify(itens))
  }, [itens])

  const definir = useCallback((produtoId: number, quantidade: number) => {
    setItens((atuais) => {
      if (quantidade <= 0) return atuais.filter((item) => item.produtoId !== produtoId)
      if (!atuais.some((item) => item.produtoId === produtoId)) {
        return [...atuais, { produtoId, quantidade }]
      }
      return atuais.map((item) => (item.produtoId === produtoId ? { produtoId, quantidade } : item))
    })
  }, [])

  const manterSomente = useCallback((produtoIds: number[]) => {
    setItens((atuais) => atuais.filter((item) => produtoIds.includes(item.produtoId)))
  }, [])

  const esvaziar = useCallback(() => setItens([]), [])

  const valor = useMemo(
    () => ({ itens, definir, manterSomente, esvaziar }),
    [itens, definir, manterSomente, esvaziar],
  )
  return <CarrinhoContexto value={valor}>{children}</CarrinhoContexto>
}

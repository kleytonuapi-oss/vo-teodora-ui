import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { buscarLoja, type Loja } from '../services/api'
import { LojaContexto } from './contexto'

const CHAVE = 'vo-teodora:loja'
const PADRAO: Loja = { whatsapp: null, instagram: null, email: null, logoUrl: null, taxaPix: '0' }

// Mostra os últimos dados conhecidos enquanto a API responde.
function lerLoja(): Loja {
  try {
    return { ...PADRAO, ...JSON.parse(localStorage.getItem(CHAVE) ?? '{}') }
  } catch {
    return PADRAO
  }
}

export default function LojaProvider({ children }: { children: ReactNode }) {
  const [loja, setLoja] = useState(lerLoja)

  const atualizar = useCallback((nova: Loja) => {
    localStorage.setItem(CHAVE, JSON.stringify(nova))
    setLoja(nova)
  }, [])

  useEffect(() => {
    // Sem resposta, o site segue com os últimos dados conhecidos.
    buscarLoja()
      .then(atualizar)
      .catch(() => {})
  }, [atualizar])

  const valor = useMemo(() => ({ loja, atualizar }), [loja, atualizar])
  return <LojaContexto value={valor}>{children}</LojaContexto>
}

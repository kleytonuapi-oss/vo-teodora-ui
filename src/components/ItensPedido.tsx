import type { Pedido } from '../services/api'
import { formatarPreco } from '../services/formatos'

export default function ItensPedido({ itens }: { itens: Pedido['itens'] }) {
  return (
    <ul className="itens">
      {itens.map((item) => (
        <li key={item.id}>
          {item.quantidade} × {item.produto.nome} ({formatarPreco(item.precoUnitario)} cada)
        </li>
      ))}
    </ul>
  )
}

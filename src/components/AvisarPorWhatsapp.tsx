import { useLoja } from '../loja/contexto'
import type { Pedido } from '../services/api'
import { formatarPreco } from '../services/formatos'

// Abre o WhatsApp com o resumo do pedido, que serve como cópia da venda.
export default function AvisarPorWhatsapp({ pedido }: { pedido: Pedido }) {
  const { whatsapp } = useLoja().loja
  if (!whatsapp) return null

  const mensagem = [
    `Olá! Fiz o pedido nº ${pedido.id} no site.`,
    ...pedido.itens.map((item) => `${item.quantidade} × ${item.produto.nome}`),
    `Total: ${formatarPreco(Number(pedido.valorTotal) + Number(pedido.taxaPix))}`,
    `Entrega: ${pedido.enderecoEntrega}`,
    ...(pedido.bairroEntrega ? [`Bairro: ${pedido.bairroEntrega}`] : []),
  ].join('\n')

  return (
    <a
      className="botao secundario"
      href={`https://wa.me/55${whatsapp}?text=${encodeURIComponent(mensagem)}`}
      target="_blank"
      rel="noreferrer"
      aria-label={`Avisar o vendedor sobre o pedido ${pedido.id} pelo WhatsApp`}
    >
      Avisar pelo WhatsApp
    </a>
  )
}

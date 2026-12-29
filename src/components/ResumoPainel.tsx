import { Link } from 'react-router-dom'
import type { Resumo } from '../services/api'

export default function ResumoPainel({ resumo }: { resumo: Resumo }) {
  return (
    <dl className="numeros">
      <div>
        <dt>
          <Link to="/painel/pedidos">Pedidos de hoje</Link>
        </dt>
        <dd>{resumo.pedidosHoje}</dd>
      </div>
      <div>
        <dt>
          <Link to="/painel/pedidos">Total em produção</Link>
        </dt>
        <dd>{resumo.emProducao}</dd>
      </div>
      <div className={resumo.estoqueBaixo > 0 ? 'urgente' : undefined}>
        <dt>Alertas de estoque baixo</dt>
        <dd>{resumo.estoqueBaixo}</dd>
      </div>
    </dl>
  )
}

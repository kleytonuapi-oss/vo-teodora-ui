import { Link } from 'react-router-dom'
import { useAuth } from '../auth/contexto'
import { useCarrinho } from '../carrinho/contexto'

export default function Cabecalho() {
  const { sessao, sair } = useAuth()
  const { itens } = useCarrinho()
  const perfil = sessao?.usuario.perfil
  const quantidade = itens.reduce((soma, item) => soma + item.quantidade, 0)

  return (
    <header className="cabecalho">
      <Link to="/" className="marca">
        Produtos Vó Teodora
      </Link>
      <nav>
        {perfil !== 'ARTESAO' && <Link to="/carrinho">Carrinho ({quantidade})</Link>}
        {perfil === 'ARTESAO' && (
          <>
            <Link to="/painel">Produtos</Link>
            <Link to="/painel/pedidos">Pedidos</Link>
            <Link to="/painel/relatorio">Relatório</Link>
          </>
        )}
        {perfil === 'CLIENTE' && (
          <>
            <Link to="/pedidos">Meus pedidos</Link>
            <Link to="/conta">Minha conta</Link>
          </>
        )}
        {sessao ? (
          <button type="button" onClick={sair}>
            Sair
          </button>
        ) : (
          <>
            <Link to="/entrar">Entrar</Link>
            <Link to="/cadastro">Criar conta</Link>
          </>
        )}
      </nav>
    </header>
  )
}

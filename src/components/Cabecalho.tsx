import { Link } from 'react-router-dom'
import { useAuth } from '../auth/contexto'

export default function Cabecalho() {
  const { sessao, sair } = useAuth()

  return (
    <header className="cabecalho">
      <Link to="/" className="marca">
        Produtos Vó Teodora
      </Link>
      <nav>
        {sessao ? (
          <>
            {sessao.usuario.perfil === 'ARTESAO' ? (
              <Link to="/painel">Painel</Link>
            ) : (
              <Link to="/conta">Minha conta</Link>
            )}
            <button type="button" onClick={sair}>
              Sair
            </button>
          </>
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

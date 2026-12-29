import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/contexto'
import { useCarrinho } from '../carrinho/contexto'
import { useLoja } from '../loja/contexto'
import { urlDaFoto } from '../services/api'
import Icone from './Icone'

export default function Cabecalho() {
  const { sessao, sair } = useAuth()
  const { itens } = useCarrinho()
  const { logoUrl } = useLoja().loja
  const [aberto, setAberto] = useState(false)
  const perfil = sessao?.usuario.perfil
  const quantidade = itens.reduce((soma, item) => soma + item.quantidade, 0)

  return (
    <header className="cabecalho">
      <div className="cabecalho-conteudo">
        <Link to="/" className="marca" onClick={() => setAberto(false)}>
          <img
            src={logoUrl ? urlDaFoto(logoUrl) : '/favicon.png'}
            alt=""
            width={48}
            height={48}
          />
          <span>
            Vó Teodora
            <small>Produtos artesanais</small>
          </span>
        </Link>

        <nav
          id="menu"
          className={aberto ? 'menu aberto' : 'menu'}
          aria-label="Principal"
          onClick={() => setAberto(false)}
        >
          {perfil === 'ARTESAO' && (
            <>
              <NavLink to="/painel" end>
                Produtos
              </NavLink>
              <NavLink to="/painel/pedidos">Pedidos</NavLink>
              <NavLink to="/painel/entrega">Entrega</NavLink>
              <NavLink to="/painel/relatorio">Relatório</NavLink>
              <NavLink to="/painel/configuracoes">Configurações</NavLink>
            </>
          )}
          {perfil === 'CLIENTE' && (
            <>
              <NavLink to="/pedidos">Meus pedidos</NavLink>
              <NavLink to="/conta">Minha conta</NavLink>
            </>
          )}
          {sessao ? (
            <button type="button" className="secundario" onClick={sair}>
              Sair
            </button>
          ) : (
            <>
              <NavLink to="/entrar">Entrar</NavLink>
              <NavLink to="/cadastro">Criar conta</NavLink>
            </>
          )}
        </nav>

        {perfil !== 'ARTESAO' && (
          <NavLink to="/carrinho" className="link-carrinho" onClick={() => setAberto(false)}>
            <Icone nome="carrinho" />
            <span>Carrinho ({quantidade})</span>
          </NavLink>
        )}
        <button
          type="button"
          className="secundario abrir-menu"
          aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={aberto}
          aria-controls="menu"
          onClick={() => setAberto(!aberto)}
        >
          <Icone nome={aberto ? 'fechar' : 'menu'} />
        </button>
      </div>
    </header>
  )
}

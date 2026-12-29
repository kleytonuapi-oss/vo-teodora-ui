import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AuthProvider from './auth/AuthProvider'
import CarrinhoProvider from './carrinho/CarrinhoProvider'
import Cabecalho from './components/Cabecalho'
import Rodape from './components/Rodape'
import RotaProtegida from './components/RotaProtegida'
import LojaProvider from './loja/LojaProvider'
import Cadastro from './pages/Cadastro'
import Carrinho from './pages/Carrinho'
import Catalogo from './pages/Catalogo'
import Conta from './pages/Conta'
import Entrar from './pages/Entrar'
import Finalizar from './pages/Finalizar'
import NaoEncontrada from './pages/NaoEncontrada'
import Pagamento from './pages/Pagamento'
import Painel from './pages/Painel'
import PainelConfiguracoes from './pages/PainelConfiguracoes'
import PainelEntrega from './pages/PainelEntrega'
import PainelPedidos from './pages/PainelPedidos'
import PainelRelatorio from './pages/PainelRelatorio'
import Pedidos from './pages/Pedidos'
import Privacidade from './pages/Privacidade'

export default function App() {
  return (
    <LojaProvider>
      <AuthProvider>
        <CarrinhoProvider>
          <BrowserRouter>
            <a href="#conteudo" className="pular">
              Pular para o conteúdo
            </a>
            <Cabecalho />
            <main id="conteudo" tabIndex={-1}>
              <Routes>
                <Route path="/" element={<Catalogo />} />
                <Route path="/carrinho" element={<Carrinho />} />
                <Route path="/privacidade" element={<Privacidade />} />
                <Route path="/entrar" element={<Entrar />} />
                <Route path="/cadastro" element={<Cadastro />} />
                <Route element={<RotaProtegida perfil="CLIENTE" />}>
                  <Route path="/conta" element={<Conta />} />
                  <Route path="/finalizar" element={<Finalizar />} />
                  <Route path="/pedidos" element={<Pedidos />} />
                  <Route path="/pedidos/:id/pagamento" element={<Pagamento />} />
                </Route>
                <Route element={<RotaProtegida perfil="ARTESAO" />}>
                  <Route path="/painel" element={<Painel />} />
                  <Route path="/painel/pedidos" element={<PainelPedidos />} />
                  <Route path="/painel/configuracoes" element={<PainelConfiguracoes />} />
                  <Route path="/painel/entrega" element={<PainelEntrega />} />
                  <Route path="/painel/relatorio" element={<PainelRelatorio />} />
                </Route>
                <Route path="*" element={<NaoEncontrada />} />
              </Routes>
            </main>
            <Rodape />
          </BrowserRouter>
        </CarrinhoProvider>
      </AuthProvider>
    </LojaProvider>
  )
}

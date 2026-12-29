import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AuthProvider from './auth/AuthProvider'
import CarrinhoProvider from './carrinho/CarrinhoProvider'
import Cabecalho from './components/Cabecalho'
import RotaProtegida from './components/RotaProtegida'
import Cadastro from './pages/Cadastro'
import Carrinho from './pages/Carrinho'
import Catalogo from './pages/Catalogo'
import Conta from './pages/Conta'
import Entrar from './pages/Entrar'
import Finalizar from './pages/Finalizar'
import Painel from './pages/Painel'
import PainelPedidos from './pages/PainelPedidos'
import PainelRelatorio from './pages/PainelRelatorio'
import Pedidos from './pages/Pedidos'

export default function App() {
  return (
    <AuthProvider>
      <CarrinhoProvider>
        <BrowserRouter>
          <Cabecalho />
          <main>
            <Routes>
              <Route path="/" element={<Catalogo />} />
              <Route path="/carrinho" element={<Carrinho />} />
              <Route path="/entrar" element={<Entrar />} />
              <Route path="/cadastro" element={<Cadastro />} />
              <Route element={<RotaProtegida perfil="CLIENTE" />}>
                <Route path="/conta" element={<Conta />} />
                <Route path="/finalizar" element={<Finalizar />} />
                <Route path="/pedidos" element={<Pedidos />} />
              </Route>
              <Route element={<RotaProtegida perfil="ARTESAO" />}>
                <Route path="/painel" element={<Painel />} />
                <Route path="/painel/pedidos" element={<PainelPedidos />} />
                <Route path="/painel/relatorio" element={<PainelRelatorio />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </BrowserRouter>
      </CarrinhoProvider>
    </AuthProvider>
  )
}

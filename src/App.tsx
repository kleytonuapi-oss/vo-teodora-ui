import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AuthProvider from './auth/AuthProvider'
import Cabecalho from './components/Cabecalho'
import RotaProtegida from './components/RotaProtegida'
import Cadastro from './pages/Cadastro'
import Catalogo from './pages/Catalogo'
import Conta from './pages/Conta'
import Entrar from './pages/Entrar'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Cabecalho />
        <main>
          <Routes>
            <Route path="/" element={<Catalogo />} />
            <Route path="/entrar" element={<Entrar />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route element={<RotaProtegida />}>
              <Route path="/conta" element={<Conta />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  )
}

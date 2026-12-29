import { Link } from 'react-router-dom'
import Caju from '../components/Caju'

export default function NaoEncontrada() {
  return (
    <div className="vazio">
      <Caju />
      <h1>Página não encontrada</h1>
      <p>O endereço pode ter mudado ou estar incompleto.</p>
      <Link to="/" className="botao">
        Ver produtos
      </Link>
    </div>
  )
}

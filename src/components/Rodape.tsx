import { Link } from 'react-router-dom'

export default function Rodape() {
  return (
    <footer className="rodape">
      <div>
        <strong>Produtos Vó Teodora</strong>
        <p>Derivados de caju artesanais de São João da Serra, PI.</p>
        <p>Entrega grátis em até 24 horas na zona urbana.</p>
      </div>
      <div>
        <Link to="/privacidade">Privacidade</Link>
        <p>Projeto Integrador II, Tecnologia em Sistemas para Internet, UESPI/UAPI.</p>
      </div>
    </footer>
  )
}

import { Link } from 'react-router-dom'
import { INSTAGRAM, WHATSAPP } from '../services/contato'

export default function Rodape() {
  return (
    <footer className="rodape">
      <div>
        <strong>Produtos Vó Teodora</strong>
        <p>Derivados de caju artesanais de São João da Serra, PI.</p>
        <p>Entrega grátis em até 24 horas na zona urbana.</p>
      </div>
      <div>
        <strong>Fale com a loja</strong>
        <p>
          <a href={WHATSAPP} target="_blank" rel="noreferrer">
            WhatsApp (86) 98115 1180
          </a>
        </p>
        <p>
          <a href={INSTAGRAM} target="_blank" rel="noreferrer">
            Instagram @produtos_voteodora
          </a>
        </p>
      </div>
      <div>
        <Link to="/privacidade">Privacidade</Link>
        <p>Projeto Integrador II, Tecnologia em Sistemas para Internet, UESPI/UAPI.</p>
      </div>
    </footer>
  )
}

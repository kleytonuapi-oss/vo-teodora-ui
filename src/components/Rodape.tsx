import { Link } from 'react-router-dom'
import { useLoja } from '../loja/contexto'
import { formatarTelefone } from '../services/formatos'

export default function Rodape() {
  const { whatsapp, instagram, email } = useLoja().loja

  return (
    <footer className="rodape">
      <div>
        <strong>Produtos Vó Teodora</strong>
        <p>Derivados de caju artesanais de São João da Serra, PI.</p>
        <p>Entrega grátis em até 24 horas na zona urbana.</p>
      </div>
      {(whatsapp || instagram || email) && (
        <div>
          <strong>Fale com a loja</strong>
          {whatsapp && (
            <p>
              <a href={`https://wa.me/55${whatsapp}`} target="_blank" rel="noreferrer">
                WhatsApp {formatarTelefone(whatsapp)}
              </a>
            </p>
          )}
          {instagram && (
            <p>
              <a
                href={`https://www.instagram.com/${instagram}/`}
                target="_blank"
                rel="noreferrer"
              >
                Instagram @{instagram}
              </a>
            </p>
          )}
          {email && (
            <p>
              <a href={`mailto:${email}`}>{email}</a>
            </p>
          )}
        </div>
      )}
      <div>
        <Link to="/privacidade">Privacidade</Link>
        <p>Projeto Integrador II, Tecnologia em Sistemas para Internet, UESPI/UAPI.</p>
      </div>
    </footer>
  )
}

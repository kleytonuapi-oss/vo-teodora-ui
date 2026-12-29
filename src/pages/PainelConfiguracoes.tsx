import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../auth/contexto'
import Campo from '../components/Campo'
import CampoFoto, { type Foto } from '../components/CampoFoto'
import { useLoja } from '../loja/contexto'
import {
  alterarAcesso,
  buscarAcesso,
  buscarLoja,
  buscarPix,
  buscarResumo,
  desligarPix,
  enviarFoto,
  ErroApi,
  ligarPix,
  salvarEstoqueMinimo,
  salvarLoja,
  salvarTaxa,
  type Pix,
} from '../services/api'
import { formatarTelefone } from '../services/formatos'

type Aviso = { erro?: string; sucesso?: string }

// Controla o envio e as mensagens de cada formulário da página.
function useAcao() {
  const { sair } = useAuth()
  const [aviso, setAviso] = useState<Aviso>({})
  const [enviando, setEnviando] = useState(false)

  async function executar(acao: () => Promise<string>) {
    setAviso({})
    setEnviando(true)
    try {
      setAviso({ sucesso: await acao() })
    } catch (falha) {
      if (falha instanceof ErroApi && falha.status === 401) sair()
      setAviso({ erro: (falha as Error).message })
    } finally {
      setEnviando(false)
    }
  }
  return { aviso, enviando, executar }
}

function Mensagem({ aviso }: { aviso: Aviso }) {
  if (aviso.erro) return <p role="alert">{aviso.erro}</p>
  if (aviso.sucesso) {
    return (
      <p role="status" className="sucesso">
        {aviso.sucesso}
      </p>
    )
  }
  return null
}

function lerCampos(evento: FormEvent<HTMLFormElement>) {
  evento.preventDefault()
  const form = new FormData(evento.currentTarget)
  return (campo: string) => String(form.get(campo) ?? '').trim()
}

function DadosDaLoja({ token }: { token: string }) {
  const { loja, atualizar } = useLoja()
  const [foto, setFoto] = useState<Foto>({ url: loja.logoUrl, arquivo: null })
  const { aviso, enviando, executar } = useAcao()

  function enviar(evento: FormEvent<HTMLFormElement>) {
    const campo = lerCampos(evento)
    void executar(async () => {
      const logoUrl = foto.arquivo ? await enviarFoto(token, foto.arquivo) : foto.url
      const nova = await salvarLoja(token, {
        whatsapp: campo('whatsapp'),
        instagram: campo('instagram'),
        email: campo('email'),
        logoUrl,
      })
      atualizar(nova)
      setFoto({ url: nova.logoUrl, arquivo: null })
      return 'Dados da loja salvos.'
    })
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <h2>Dados da loja</h2>
      <p>Aparecem no rodapé do site. Deixe em branco o que não quiser mostrar.</p>
      <Campo
        rotulo="Telefone com WhatsApp"
        name="whatsapp"
        type="tel"
        maxLength={20}
        required={false}
        defaultValue={loja.whatsapp ? formatarTelefone(loja.whatsapp) : ''}
      />
      <Campo
        rotulo="E-mail da loja"
        name="email"
        type="email"
        maxLength={150}
        required={false}
        defaultValue={loja.email ?? ''}
      />
      <Campo
        rotulo="Perfil no Instagram"
        name="instagram"
        maxLength={31}
        required={false}
        defaultValue={loja.instagram ?? ''}
      />
      <CampoFoto
        rotulo="Logo"
        foto={foto}
        aoMudar={setFoto}
        padrao="/logo.webp"
        opcoes={{ lado: 560, tipo: 'image/webp' }}
      />
      <Mensagem aviso={aviso} />
      <button disabled={enviando}>{enviando ? 'Salvando...' : 'Salvar dados da loja'}</button>
    </form>
  )
}

function PagamentoPix({ token }: { token: string }) {
  const { loja, atualizar } = useLoja()
  const [pix, setPix] = useState<Pix | null>(null)
  const [cobrar, setCobrar] = useState(false)
  const chave = useAcao()
  const taxa = useAcao()
  const [erro, setErro] = useState('')

  useEffect(() => {
    buscarPix(token)
      .then((atual) => {
        setPix(atual)
        setCobrar(atual.cobrarTaxaPix)
      })
      .catch((falha: Error) => setErro(falha.message))
  }, [token])

  // O site mostra a taxa somente com o Pix ligado.
  async function recarregar() {
    setPix(await buscarPix(token))
    atualizar(await buscarLoja())
  }

  function ligar(evento: FormEvent<HTMLFormElement>) {
    const campo = lerCampos(evento)
    const formulario = evento.currentTarget
    void chave.executar(async () => {
      const { semChavePix } = await ligarPix(token, {
        chave: campo('chave'),
        email: campo('emailAvisos'),
      })
      formulario.reset()
      await recarregar()
      return semChavePix
        ? 'Pix ligado. Falta cadastrar uma chave Pix na sua conta do Asaas.'
        : 'Pix ligado. Os clientes já podem pagar.'
    })
  }

  function desligar() {
    if (!window.confirm('Desligar o Pix? Os clientes não poderão mais pagar pelo site.')) return
    void chave.executar(async () => {
      await desligarPix(token)
      await recarregar()
      return 'Pix desligado.'
    })
  }

  function salvar(evento: FormEvent<HTMLFormElement>) {
    const campo = lerCampos(evento)
    void taxa.executar(async () => {
      await salvarTaxa(token, { cobrarTaxaPix: cobrar, taxaPix: Number(campo('taxaPix') || 0) })
      await recarregar()
      return cobrar ? 'Pronto. O cliente paga a taxa.' : 'Pronto. A loja paga a taxa.'
    })
  }

  return (
    <>
      <form className="formulario" onSubmit={ligar}>
        <h2>Pagamento por Pix (Asaas)</h2>
        {erro && <p role="alert">{erro}</p>}
        {pix && (
          <p>
            Situação:{' '}
            <span className={`etiqueta ${pix.ativo ? 'entregue' : 'pendente'}`}>
              {pix.ativo ? 'Ligado' : 'Desligado'}
            </span>
          </p>
        )}
        <p>
          Crie a conta em{' '}
          <a href="https://sandbox.asaas.com" target="_blank" rel="noreferrer">
            sandbox.asaas.com
          </a>
          , gere a chave de API em Integrações e cole abaixo. A confirmação dos pagamentos é
          configurada sozinha. É o ambiente de testes, sem dinheiro real.
        </p>
        <Campo
          rotulo={pix?.ativo ? 'Nova chave de API' : 'Chave de API'}
          name="chave"
          type="password"
          autoComplete="off"
          placeholder="$aact_hmlg_..."
          maxLength={500}
        />
        <Campo
          rotulo="E-mail para avisos do Asaas"
          name="emailAvisos"
          type="email"
          maxLength={150}
          defaultValue={loja.email ?? ''}
        />
        <Mensagem aviso={chave.aviso} />
        <div className="acoes">
          <button disabled={chave.enviando}>
            {chave.enviando ? 'Aguarde...' : pix?.ativo ? 'Trocar a chave' : 'Ligar o Pix'}
          </button>
          {pix?.ativo && (
            <button
              type="button"
              className="secundario"
              disabled={chave.enviando}
              onClick={desligar}
            >
              Desligar o Pix
            </button>
          )}
        </div>
      </form>

      {pix && (
        <form className="formulario" onSubmit={salvar}>
          <h2>Taxa do Pix</h2>
          <p>
            O Asaas desconta uma taxa em cada Pix recebido. Consulte o valor na sua conta e escolha
            quem paga.
          </p>
          <label className="opcao">
            <input
              type="checkbox"
              checked={cobrar}
              onChange={(evento) => setCobrar(evento.target.checked)}
            />
            Somar a taxa ao total do cliente
          </label>
          {cobrar && (
            <Campo
              rotulo="Valor da taxa (R$)"
              name="taxaPix"
              type="number"
              min="0.01"
              max="100"
              step="0.01"
              defaultValue={Number(pix.taxaPix) || ''}
            />
          )}
          <Mensagem aviso={taxa.aviso} />
          <button disabled={taxa.enviando}>{taxa.enviando ? 'Salvando...' : 'Salvar taxa'}</button>
        </form>
      )}
    </>
  )
}

function AvisoDeEstoque({ token }: { token: string }) {
  const [minimo, setMinimo] = useState<string | null>(null)
  const [erro, setErro] = useState('')
  const { aviso, enviando, executar } = useAcao()

  useEffect(() => {
    buscarResumo(token)
      .then((resumo) => setMinimo(String(resumo.estoqueMinimo)))
      .catch((falha: Error) => setErro(falha.message))
  }, [token])

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    void executar(async () => {
      await salvarEstoqueMinimo(token, Number(minimo))
      return 'Aviso de estoque salvo.'
    })
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <h2>Aviso de estoque baixo</h2>
      <p>O painel destaca o produto quando o estoque chega a esta quantidade.</p>
      {erro && <p role="alert">{erro}</p>}
      <Campo
        rotulo="Avisar a partir de (unidades)"
        name="estoqueMinimo"
        type="number"
        min="0"
        max="9999"
        step="1"
        value={minimo ?? ''}
        onChange={(evento) => setMinimo(evento.target.value)}
      />
      <Mensagem aviso={aviso} />
      <button disabled={enviando || minimo === null}>
        {enviando ? 'Salvando...' : 'Salvar aviso'}
      </button>
    </form>
  )
}

function Acesso({ token }: { token: string }) {
  const [email, setEmail] = useState('')
  const { aviso, enviando, executar } = useAcao()

  useEffect(() => {
    buscarAcesso(token)
      .then((acesso) => setEmail(acesso.email))
      .catch(() => {})
  }, [token])

  function enviar(evento: FormEvent<HTMLFormElement>) {
    const campo = lerCampos(evento)
    const formulario = evento.currentTarget
    const form = new FormData(formulario)
    void executar(async () => {
      const novaSenha = String(form.get('novaSenha'))
      if (novaSenha !== String(form.get('repetirSenha'))) {
        throw new Error('A nova senha e a repetição estão diferentes.')
      }
      const senhaAtual = String(form.get('senhaAtual'))
      const acesso = await alterarAcesso(token, { senhaAtual, email: campo('email'), novaSenha })
      formulario.reset()
      setEmail(acesso.email)
      return 'Acesso alterado. Use os novos dados no próximo login.'
    })
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <h2>Acesso ao painel</h2>
      <Campo
        rotulo="E-mail de acesso"
        name="email"
        type="email"
        autoComplete="username"
        maxLength={150}
        value={email}
        onChange={(evento) => setEmail(evento.target.value)}
      />
      <Campo
        rotulo="Nova senha (deixe em branco para manter)"
        name="novaSenha"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required={false}
      />
      <Campo
        rotulo="Repita a nova senha"
        name="repetirSenha"
        type="password"
        autoComplete="new-password"
        required={false}
      />
      <Campo
        rotulo="Senha atual"
        name="senhaAtual"
        type="password"
        autoComplete="current-password"
      />
      <Mensagem aviso={aviso} />
      <button disabled={enviando}>{enviando ? 'Salvando...' : 'Alterar acesso'}</button>
    </form>
  )
}

export default function PainelConfiguracoes() {
  const { sessao } = useAuth()
  const token = sessao?.token ?? ''
  const { atualizar } = useLoja()
  const [pronto, setPronto] = useState(false)
  const [erro, setErro] = useState('')

  // Os formulários abrem com os dados atuais, não com os guardados no aparelho.
  useEffect(() => {
    buscarLoja()
      .then((loja) => {
        atualizar(loja)
        setPronto(true)
      })
      .catch((falha: Error) => setErro(falha.message))
  }, [atualizar])

  return (
    <>
      <h1>Configurações</h1>
      {erro && <p role="alert">{erro}</p>}
      {!erro && !pronto && <p>Carregando configurações...</p>}
      {pronto && (
        <div className="configuracoes">
          <DadosDaLoja token={token} />
          <div>
            <PagamentoPix token={token} />
            <AvisoDeEstoque token={token} />
          </div>
          <Acesso token={token} />
        </div>
      )}
    </>
  )
}

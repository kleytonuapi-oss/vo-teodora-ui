import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../auth/contexto'
import Campo from '../components/Campo'
import { criarBairro, ErroApi, excluirBairro, listarBairros, type Bairro } from '../services/api'

export default function PainelEntrega() {
  const { sessao, sair } = useAuth()
  const token = sessao?.token ?? ''
  const [bairros, setBairros] = useState<Bairro[] | null>(null)
  const [nome, setNome] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  const carregar = useCallback(
    () =>
      listarBairros()
        .then(setBairros)
        .catch((falha: Error) => setErro(falha.message)),
    [],
  )

  useEffect(() => {
    void carregar()
  }, [carregar])

  async function executar(acao: () => Promise<unknown>) {
    setErro('')
    setSalvando(true)
    try {
      await acao()
      await carregar()
    } catch (falha) {
      if (falha instanceof ErroApi && falha.status === 401) sair()
      setErro((falha as Error).message)
    } finally {
      setSalvando(false)
    }
  }

  function incluir(evento: FormEvent) {
    evento.preventDefault()
    void executar(async () => {
      await criarBairro(token, nome)
      setNome('')
    })
  }

  function excluir(bairro: Bairro) {
    if (!window.confirm(`Parar de entregar em "${bairro.nome}"?`)) return
    void executar(() => excluirBairro(token, bairro.id))
  }

  return (
    <>
      <h1>Área de entrega</h1>
      <p>Só é possível comprar para os bairros desta lista.</p>
      <form className="filtros" onSubmit={incluir}>
        <Campo
          rotulo="Novo bairro"
          name="nome"
          minLength={2}
          maxLength={80}
          value={nome}
          onChange={(evento) => setNome(evento.target.value)}
        />
        <button disabled={salvando}>Incluir</button>
      </form>
      {erro && <p role="alert">{erro}</p>}
      {!erro && !bairros && <p>Carregando bairros...</p>}
      {bairros?.length === 0 && (
        <p>Nenhum bairro na lista. Inclua pelo menos um para receber pedidos.</p>
      )}
      <ul className="lista">
        {bairros?.map((bairro) => (
          <li key={bairro.id}>
            <strong>{bairro.nome}</strong>
            <button
              type="button"
              className="secundario"
              aria-label={`Excluir ${bairro.nome}`}
              disabled={salvando}
              onClick={() => excluir(bairro)}
            >
              Excluir
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

import { useState, type FormEvent } from 'react'
import { useAuth } from '../auth/contexto'
import { enviarFoto, type Categoria, type DadosProduto, type Produto } from '../services/api'
import { CATEGORIAS } from '../services/categorias'
import Campo from './Campo'
import CampoFoto, { type Foto } from './CampoFoto'

type Props = {
  produto: Produto | null
  aoSalvar: (dados: DadosProduto) => Promise<void>
  aoCancelar: () => void
}

export default function FormularioProduto({ produto, aoSalvar, aoCancelar }: Props) {
  const token = useAuth().sessao?.token ?? ''
  const [foto, setFoto] = useState<Foto>({ url: produto?.fotoUrl ?? null, arquivo: null })
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const form = new FormData(evento.currentTarget)
    const texto = (campo: string) => String(form.get(campo)).trim()
    setErro('')
    setSalvando(true)
    try {
      let fotoUrl = foto.url
      if (foto.arquivo) {
        fotoUrl = await enviarFoto(token, foto.arquivo)
        // Se o produto não for salvo, a nova tentativa reaproveita a foto enviada.
        setFoto({ url: fotoUrl, arquivo: null })
      }
      await aoSalvar({
        nome: texto('nome'),
        descricao: texto('descricao'),
        categoria: texto('categoria') as Categoria,
        preco: Number(texto('preco')),
        qtdEstoque: Number(texto('qtdEstoque')),
        fotoUrl,
      })
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Algo deu errado. Tente novamente.')
      setSalvando(false)
    }
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <h2>{produto ? 'Editar produto' : 'Novo produto'}</h2>
      <Campo rotulo="Nome" name="nome" maxLength={100} defaultValue={produto?.nome} autoFocus />
      <label className="campo">
        Descrição
        <textarea
          name="descricao"
          rows={3}
          maxLength={1000}
          defaultValue={produto?.descricao}
          required
        />
      </label>
      <label className="campo">
        Categoria
        <select name="categoria" defaultValue={produto?.categoria ?? ''} required>
          <option value="" disabled>
            Escolha
          </option>
          {CATEGORIAS.map(({ valor, nome }) => (
            <option key={valor} value={valor}>
              {nome}
            </option>
          ))}
        </select>
      </label>
      <Campo
        rotulo="Preço (R$)"
        name="preco"
        type="number"
        min="0.01"
        step="0.01"
        defaultValue={produto?.preco}
      />
      <Campo
        rotulo="Quantidade em estoque"
        name="qtdEstoque"
        type="number"
        min="0"
        step="1"
        defaultValue={produto?.qtdEstoque}
      />
      <CampoFoto
        rotulo="Foto (opcional)"
        foto={foto}
        aoMudar={setFoto}
        opcoes={{ lado: 800, quadrada: true, tipo: 'image/jpeg' }}
      />
      {erro && <p role="alert">{erro}</p>}
      <div className="acoes">
        <button disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
        <button type="button" className="secundario" onClick={aoCancelar} disabled={salvando}>
          Cancelar
        </button>
      </div>
    </form>
  )
}

import { useState, type ChangeEvent } from 'react'
import { urlDaFoto } from '../services/api'
import { prepararImagem } from '../services/imagem'

export type Foto = { url: string | null; arquivo: Blob | null; previa?: string }

type Props = {
  rotulo: string
  foto: Foto
  aoMudar: (foto: Foto) => void
  padrao?: string
  opcoes: Parameters<typeof prepararImagem>[1]
}

export default function CampoFoto({ rotulo, foto, aoMudar, padrao, opcoes }: Props) {
  const [erro, setErro] = useState('')

  async function escolher(evento: ChangeEvent<HTMLInputElement>) {
    const campo = evento.target
    const arquivo = campo.files?.[0]
    if (!arquivo) return
    setErro('')
    try {
      const pronta = await prepararImagem(arquivo, opcoes)
      aoMudar({ url: null, arquivo: pronta, previa: URL.createObjectURL(pronta) })
    } catch (falha) {
      setErro((falha as Error).message)
    } finally {
      campo.value = ''
    }
  }

  const imagem = foto.previa ?? (foto.url ? urlDaFoto(foto.url) : padrao)
  return (
    <div className="campo">
      <label className="campo">
        {rotulo}
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={escolher} />
      </label>
      {erro && <p role="alert">{erro}</p>}
      {imagem && <img className="previa" src={imagem} alt={`Prévia: ${rotulo}`} />}
      {(foto.url || foto.arquivo) && (
        <button
          type="button"
          className="secundario"
          onClick={() => aoMudar({ url: null, arquivo: null })}
        >
          Remover foto
        </button>
      )}
    </div>
  )
}

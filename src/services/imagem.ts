type Opcoes = { lado: number; quadrada?: boolean; tipo: 'image/jpeg' | 'image/webp' }

// Reduz a imagem no navegador antes do envio, para a loja abrir rápido.
export async function prepararImagem(arquivo: File, { lado, quadrada, tipo }: Opcoes) {
  let imagem: ImageBitmap
  try {
    imagem = await createImageBitmap(arquivo)
  } catch {
    throw new Error('Não foi possível abrir a foto. Use uma imagem JPG, PNG ou WebP.')
  }
  const { width, height } = imagem
  const corte = quadrada ? Math.min(width, height) : 0
  const largura = corte || width
  const altura = corte || height
  const escala = Math.min(1, lado / Math.max(largura, altura))

  const tela = document.createElement('canvas')
  tela.width = Math.round(largura * escala)
  tela.height = Math.round(altura * escala)
  const contexto = tela.getContext('2d')!
  if (tipo === 'image/jpeg') {
    contexto.fillStyle = '#fff'
    contexto.fillRect(0, 0, tela.width, tela.height)
  }
  contexto.imageSmoothingQuality = 'high'
  contexto.drawImage(
    imagem,
    (width - largura) / 2,
    (height - altura) / 2,
    largura,
    altura,
    0,
    0,
    tela.width,
    tela.height,
  )
  imagem.close()

  const resultado = await new Promise<Blob | null>((pronto) => tela.toBlob(pronto, tipo, 0.85))
  if (!resultado) throw new Error('Não foi possível preparar a foto. Tente outra imagem.')
  return resultado
}

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333'

export type Categoria = 'DOCES' | 'CASTANHAS' | 'BEBIDAS'

export type Produto = {
  id: number
  nome: string
  descricao: string
  categoria: Categoria
  preco: string
  qtdEstoque: number
  fotoUrl: string | null
}

export type DadosProduto = Omit<Produto, 'id' | 'preco'> & { preco: number }

export type Bairro = { id: number; nome: string }

export type Situacao = 'PENDENTE' | 'EM_PRODUCAO' | 'ENTREGUE'

export type Pedido = {
  id: number
  dataPedido: string
  status: Situacao
  pagoEm: string | null
  valorTotal: string
  enderecoEntrega: string
  bairroEntrega: string | null
  itens: { id: number; quantidade: number; precoUnitario: string; produto: { nome: string } }[]
}

export type PedidoDoCliente = Pedido & { podePagar: boolean }

export type Pagamento =
  | { pago: true; valorTotal: string }
  | { pago: false; valorTotal: string; qrCode: string; copiaECola: string }

export type PedidoDaLoja = Pedido & { cliente: { nome: string; telefone: string } }

export type Relatorio = {
  totalVendido: string
  totalPago: string
  pedidos: number
  porSituacao: Record<Situacao, number>
  maisVendidos: { produtoId: number; nome: string; quantidade: number }[]
}

export type NovoPedido = {
  enderecoEntrega: string
  bairroId: number
  itens: { produtoId: number; quantidade: number }[]
}

export type Sessao = {
  token: string
  usuario: { id: number; nome: string; perfil: 'CLIENTE' | 'ARTESAO' }
}

export type Cadastro = {
  nome: string
  cpf: string
  email: string
  telefone: string
  endereco: string
  senha: string
}

export type Perfil = Omit<Cadastro, 'cpf' | 'senha'>

export class ErroApi extends Error {
  status: number

  constructor(status: number, mensagem: string) {
    super(mensagem)
    this.status = status
  }
}

type Opcoes = { metodo?: string; corpo?: unknown; token?: string }

async function requisitar<T>(rota: string, opcoes: Opcoes = {}) {
  const headers: Record<string, string> = {}
  if (opcoes.corpo) headers['Content-Type'] = 'application/json'
  if (opcoes.token) headers.Authorization = `Bearer ${opcoes.token}`

  let resposta: Response
  try {
    resposta = await fetch(`${API_URL}${rota}`, {
      method: opcoes.metodo ?? (opcoes.corpo ? 'POST' : 'GET'),
      headers,
      body: opcoes.corpo ? JSON.stringify(opcoes.corpo) : undefined,
    })
  } catch {
    throw new ErroApi(0, 'Sem conexão com o servidor. Tente novamente.')
  }

  const dados = await resposta.json().catch(() => null)
  if (!resposta.ok) {
    throw new ErroApi(resposta.status, dados?.erro ?? 'Algo deu errado. Tente novamente.')
  }
  return dados as T
}

export const listarProdutos = () => requisitar<Produto[]>('/produtos')
export const criarProduto = (token: string, corpo: DadosProduto) =>
  requisitar<Produto>('/produtos', { token, corpo })
export const editarProduto = (token: string, id: number, corpo: DadosProduto) =>
  requisitar<Produto>(`/produtos/${id}`, { metodo: 'PUT', token, corpo })
export const excluirProduto = (token: string, id: number) =>
  requisitar<null>(`/produtos/${id}`, { metodo: 'DELETE', token })
export const listarBairros = () => requisitar<Bairro[]>('/bairros')
export const criarBairro = (token: string, nome: string) =>
  requisitar<Bairro>('/bairros', { token, corpo: { nome } })
export const excluirBairro = (token: string, id: number) =>
  requisitar<null>(`/bairros/${id}`, { metodo: 'DELETE', token })
export const criarPedido = (token: string, corpo: NovoPedido) =>
  requisitar<PedidoDoCliente>('/pedidos', { token, corpo })
export const listarPedidos = (token: string) =>
  requisitar<PedidoDoCliente[]>('/pedidos', { token })
export const gerarPagamento = (token: string, id: number) =>
  requisitar<Pagamento>(`/pedidos/${id}/pagamento`, { metodo: 'POST', token })
export const consultarPagamento = (token: string, id: number) =>
  requisitar<{ pago: boolean }>(`/pedidos/${id}/pagamento`, { token })
export const listarPedidosDaLoja = (token: string) =>
  requisitar<PedidoDaLoja[]>('/painel/pedidos', { token })
export const alterarSituacao = (token: string, id: number, status: Situacao) =>
  requisitar<unknown>(`/painel/pedidos/${id}`, { metodo: 'PATCH', token, corpo: { status } })
export const buscarRelatorio = (token: string) =>
  requisitar<Relatorio>('/painel/relatorio', { token })
export const cadastrar = (corpo: Cadastro) => requisitar<Sessao>('/clientes', { corpo })
export const entrar = (corpo: { email: string; senha: string }) =>
  requisitar<Sessao>('/login', { corpo })
export const buscarPerfil = (token: string) => requisitar<Perfil>('/perfil', { token })

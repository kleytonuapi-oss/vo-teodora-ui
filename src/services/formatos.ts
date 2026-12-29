const real = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const dataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

export const formatarPreco = (valor: string | number) => real.format(Number(valor))
export const formatarData = (valor: string) => dataHora.format(new Date(valor))

export const SITUACOES = {
  PENDENTE: 'Pendente',
  EM_PRODUCAO: 'Em produção',
  ENTREGUE: 'Entregue',
} as const

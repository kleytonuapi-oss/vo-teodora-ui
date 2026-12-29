const real = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const dataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

export const formatarPreco = (valor: string | number) => real.format(Number(valor))
export const formatarTelefone = (valor: string) =>
  valor.replace(/^(\d{2})(\d{4,5})(\d{4})$/, '($1) $2 $3')
export const formatarData = (valor: string) => dataHora.format(new Date(valor))

// Data no formato AAAA-MM-DD, no horário do Piauí.
export const diaDeHoje = (diasAtras = 0) =>
  new Date(Date.now() - diasAtras * 86_400_000).toLocaleDateString('sv-SE', {
    timeZone: 'America/Fortaleza',
  })

export const SITUACOES = {
  PENDENTE: 'Pendente',
  EM_PRODUCAO: 'Em produção',
  ENTREGUE: 'Entregue',
} as const

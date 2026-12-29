import type { InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & { rotulo: string; name: string }

export default function Campo({ rotulo, ...input }: Props) {
  return (
    <label className="campo">
      {rotulo}
      <input required {...input} />
    </label>
  )
}

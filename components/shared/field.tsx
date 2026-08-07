import type { ComponentType, InputHTMLAttributes, ReactNode } from 'react'
import type { LucideProps } from 'lucide-react'

type FieldProps = {
  label: string
  icon: ComponentType<LucideProps>
  trailing?: ReactNode
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'className'>

export function Field({ label, icon: Icon, trailing, id, ...inputProps }: FieldProps) {
  const inputId = id ?? inputProps.name

  return (
    <label className="block" htmlFor={inputId}>
      <span className="mb-1.5 block text-sm font-medium text-foreground">{label}</span>
      <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/25">
        <Icon className="size-5 shrink-0 text-muted-foreground" />
        <input
          id={inputId}
          className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60"
          {...inputProps}
        />
        {trailing}
      </div>
    </label>
  )
}

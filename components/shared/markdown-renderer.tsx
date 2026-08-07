'use client'

import type { Components } from 'react-markdown'
import type { ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/lib/utils'

const CALLOUT_TYPES = {
  observation: {
    label: 'Observação',
    className: 'border-border bg-muted/60 text-foreground',
  },
  alert: {
    label: 'Alerta',
    className: 'border-destructive/40 bg-destructive/5 text-foreground',
  },
  tip: {
    label: 'Dica',
    className: 'border-primary/30 bg-accent text-foreground',
  },
  attention: {
    label: 'Atenção',
    className: 'border-amber-500/40 bg-amber-500/5 text-foreground',
  },
  example: {
    label: 'Exemplo',
    className: 'border-chart-2/40 bg-muted/50 text-foreground',
  },
} as const

type CalloutKind = keyof typeof CALLOUT_TYPES

/**
 * Converte blocos :::tipo Título\n...\n::: em blockquotes legíveis pelo renderer.
 */
export function preprocessOfficialMarkdown(source: string): string {
  return source.replace(
    /:::(\w+)(?:[ \t]+([^\n]+))?\n([\s\S]*?):::/g,
    (_match, rawType: string, title: string | undefined, body: string) => {
      const type = rawType.toLowerCase() as CalloutKind
      const meta = CALLOUT_TYPES[type]
      const heading = title?.trim() || meta?.label || rawType
      const lines = body
        .trim()
        .split('\n')
        .map((line) => `> ${line}`)
        .join('\n')
      return `> **[${type}] ${heading}**\n>\n${lines}`
    },
  )
}

function parseCalloutMarker(text: string): { kind: CalloutKind; title: string } | null {
  const match = text.match(/^\[(\w+)\]\s*(.*)$/)
  if (!match) return null
  const kind = match[1].toLowerCase() as CalloutKind
  if (!(kind in CALLOUT_TYPES)) return null
  return { kind, title: match[2]?.trim() || CALLOUT_TYPES[kind].label }
}

function extractText(children: ReactNode): string {
  if (typeof children === 'string') return children
  if (typeof children === 'number') return String(children)
  if (Array.isArray(children)) return children.map(extractText).join('')
  if (children && typeof children === 'object' && 'props' in children) {
    return extractText(
      (children as { props?: { children?: ReactNode } }).props?.children,
    )
  }
  return ''
}

const components: Components = {
  h1: ({ children }) => (
    <h1 className="mb-3 mt-5 text-xl font-semibold tracking-tight text-foreground first:mt-0">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-2 mt-4 text-lg font-semibold text-foreground first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-2 mt-3 text-base font-semibold text-foreground">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="mb-3 text-sm leading-relaxed text-muted-foreground last:mb-0">
      {children}
    </p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  ul: ({ children }) => (
    <ul className="mb-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-3 list-decimal space-y-1.5 pl-5 text-sm text-muted-foreground">
      {children}
    </ol>
  ),
  li: ({ children, ...props }) => {
    const checked = (props as { checked?: boolean | null }).checked
    if (typeof checked === 'boolean') {
      return (
        <li className="list-none pl-0 text-sm text-muted-foreground">
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={checked}
              readOnly
              className="mt-1 size-3.5 accent-primary"
            />
            <span>{children}</span>
          </label>
        </li>
      )
    }
    return <li className="leading-relaxed">{children}</li>
  },
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-medium text-primary underline-offset-2 hover:underline"
    >
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className="mb-3 overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[20rem] border-collapse text-left text-xs">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-muted/70">{children}</thead>,
  th: ({ children }) => (
    <th className="border-b border-border px-3 py-2 font-semibold text-foreground">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-border px-3 py-2 text-muted-foreground">{children}</td>
  ),
  blockquote: ({ children }) => {
    const nodes = Array.isArray(children) ? children : [children]
    const firstText = extractText(nodes[0]).trim()
    const marker = parseCalloutMarker(
      firstText.replace(/^\*\*/, '').replace(/\*\*$/, ''),
    )
    if (marker) {
      const meta = CALLOUT_TYPES[marker.kind]
      const rest = nodes.slice(1)
      return (
        <aside
          className={cn(
            'mb-3 rounded-xl border px-3.5 py-3 text-sm leading-relaxed',
            meta.className,
          )}
        >
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-foreground">
            {marker.title}
          </p>
          <div className="[&>p]:mb-2 [&>p:last-child]:mb-0 [&>p]:text-sm">{rest}</div>
        </aside>
      )
    }
    return (
      <blockquote className="mb-3 border-l-2 border-primary/40 pl-3 text-sm italic text-muted-foreground">
        {children}
      </blockquote>
    )
  },
  code: ({ children, className }) => {
    const isBlock = Boolean(className)
    if (isBlock) {
      return (
        <code className="block overflow-x-auto rounded-xl bg-muted p-3 text-xs text-foreground">
          {children}
        </code>
      )
    }
    return (
      <code className="rounded bg-muted px-1 py-0.5 text-[0.8rem] text-foreground">
        {children}
      </code>
    )
  },
  hr: () => <hr className="my-4 border-border" />,
}

export function MarkdownRenderer({
  content,
  className,
}: {
  content: string
  className?: string
}) {
  const prepared = preprocessOfficialMarkdown(content)

  return (
    <div className={cn('official-markdown', className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {prepared}
      </ReactMarkdown>
    </div>
  )
}

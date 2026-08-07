'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { OfficialMindMap } from '@/types/official-content'

type Props = {
  map: OfficialMindMap
  dark?: boolean
  className?: string
  onNodeClick?: (nodeId: string) => void
  onRendered?: (container: HTMLElement) => void
}

/**
 * Renderiza mapas por tipo: Mermaid, imagem, SVG inline, PDF.
 * Mantém suporte completo a image_url existente.
 */
export function MindMapRenderer({
  map,
  dark = false,
  className,
  onNodeClick,
  onRendered,
}: Props) {
  const reactId = useId().replace(/:/g, '')
  const containerRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(map.type === 'mermaid')

  useEffect(() => {
    if (map.type !== 'mermaid' || !map.content) {
      setLoading(false)
      return
    }

    let cancelled = false
    const el = containerRef.current
    if (!el) return

    setLoading(true)
    setError(null)

    ;(async () => {
      try {
        const mermaid = (await import('mermaid')).default
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: dark ? 'dark' : 'default',
          flowchart: { htmlLabels: true, curve: 'basis' },
        })
        const id = `mm-${reactId}-${Date.now()}`
        const { svg } = await mermaid.render(id, map.content!)
        if (cancelled || !containerRef.current) return
        containerRef.current.innerHTML = svg
        wireNodeClicks(containerRef.current, onNodeClick)
        onRendered?.(containerRef.current)
        setLoading(false)
      } catch (e) {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'Falha ao renderizar Mermaid')
        setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [map.content, map.type, dark, reactId, onNodeClick, onRendered])

  if (map.type === 'image' || (!map.type && map.imageUrl)) {
    const src = map.imageUrl ?? map.content
    if (!src) {
      return (
        <p className="px-3 py-6 text-center text-xs text-muted-foreground">
          Imagem indisponível
        </p>
      )
    }
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={map.title}
        className={className ?? 'h-auto w-full object-contain bg-background'}
        onLoad={(e) => onRendered?.(e.currentTarget.parentElement ?? e.currentTarget)}
      />
    )
  }

  if (map.type === 'svg' && map.content) {
    return (
      <div
        ref={(node) => {
          containerRef.current = node
          if (node) onRendered?.(node)
        }}
        className={className ?? 'w-full overflow-auto bg-background p-2'}
        dangerouslySetInnerHTML={{ __html: map.content }}
      />
    )
  }

  if (map.type === 'pdf' && map.content) {
    return (
      <div className={className ?? 'flex flex-col gap-2 p-3'}>
        <iframe
          title={map.title}
          src={map.content}
          className="h-[420px] w-full rounded-lg border border-border bg-background"
        />
        <a
          href={map.content}
          target="_blank"
          rel="noreferrer"
          className="text-center text-xs font-medium text-primary underline-offset-2 hover:underline"
        >
          Abrir PDF
        </a>
      </div>
    )
  }

  if (map.type === 'ai_pending') {
    return (
      <p className="px-3 py-6 text-center text-xs text-muted-foreground">
        Mapa gerado por IA em preparação (ainda não publicado).
      </p>
    )
  }

  return (
    <div className={className ?? 'relative min-h-[200px] w-full bg-background'}>
      {loading ? (
        <p className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
          Carregando mapa…
        </p>
      ) : null}
      {error ? (
        <p className="px-3 py-6 text-center text-xs text-destructive">{error}</p>
      ) : null}
      <div ref={containerRef} className="flex w-full justify-center overflow-auto p-2 [&_svg]:max-w-full" />
    </div>
  )
}

function wireNodeClicks(
  container: HTMLElement,
  onNodeClick?: (nodeId: string) => void,
) {
  if (!onNodeClick) return
  const nodes = container.querySelectorAll('.node, .nodeLabel, g.nodes > g')
  nodes.forEach((node) => {
    const el = node as HTMLElement
    const id =
      el.id?.replace(/^flowchart-/, '').replace(/-\d+$/, '') ||
      el.getAttribute('data-id') ||
      ''
    // Mermaid g.node id format: flowchart-n0-123
    const match = /flowchart-([^-]+)/.exec(el.id || '')
    const nodeId = match?.[1] ?? id
    if (!nodeId || nodeId === 'root') return
    el.style.cursor = 'pointer'
    el.onclick = (ev) => {
      ev.stopPropagation()
      onNodeClick(nodeId)
    }
  })
}

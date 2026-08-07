'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { useToast } from '@/components/shared'
import { MindMapRenderer } from '@/modules/mindmaps/components/mind-map-renderer'
import { MindMapToolbar } from '@/modules/mindmaps/components/mind-map-toolbar'
import {
  downloadSvg,
  exportElementToPdf,
  exportElementToPng,
  extractSvgFromContainer,
} from '@/modules/mindmaps/lib/export-mindmap'
import type { OfficialMindMap } from '@/types/official-content'
import type { MindMapNodeOverlay } from '@/types/mindmap'
import {
  NODE_STATUS_DOT,
  examStarsLabel,
  starsString,
} from '@/modules/mindmaps/lib/node-status'

type Props = {
  map: OfficialMindMap
  overlays?: MindMapNodeOverlay[]
  showConcursoStars?: boolean
  pathLabels?: string[]
  onNodeClick?: (nodeId: string) => void
  className?: string
  compact?: boolean
}

export function MindMapViewer({
  map,
  overlays = [],
  showConcursoStars = false,
  pathLabels = [],
  onNodeClick,
  className,
  compact = false,
}: Props) {
  const { toast } = useToast()
  const shellRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLElement | null>(null)

  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dark, setDark] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [search, setSearch] = useState('')
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(
    null,
  )

  const onRendered = useCallback((el: HTMLElement) => {
    contentRef.current = el
  }, [])

  useEffect(() => {
    if (!search.trim() || !contentRef.current) return
    const q = search.trim().toLowerCase()
    const texts = contentRef.current.querySelectorAll('text, .nodeLabel, span')
    let found: Element | null = null
    texts.forEach((t) => {
      if (found) return
      if ((t.textContent ?? '').toLowerCase().includes(q)) found = t
    })
    if (found && canvasRef.current) {
      ;(found as HTMLElement).scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'center',
      })
    }
  }, [search])

  function onPointerDown(e: ReactPointerEvent) {
    if (e.button !== 0) return
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y }
  }

  function onPointerMove(e: ReactPointerEvent) {
    if (!drag.current) return
    setOffset({
      x: drag.current.ox + (e.clientX - drag.current.x),
      y: drag.current.oy + (e.clientY - drag.current.y),
    })
  }

  function onPointerUp() {
    drag.current = null
  }

  async function handleExportPng() {
    const el = canvasRef.current
    if (!el) return
    try {
      await exportElementToPng(el, map.title || 'mapa-mental')
      toast('PNG exportado', 'success')
    } catch {
      toast('Falha ao exportar PNG', 'error')
    }
  }

  async function handleExportPdf() {
    const el = canvasRef.current
    if (!el) return
    try {
      await exportElementToPdf(el, map.title || 'mapa-mental')
      toast('PDF exportado', 'success')
    } catch {
      toast('Falha ao exportar PDF', 'error')
    }
  }

  function handleDownloadSvg() {
    const el = contentRef.current ?? canvasRef.current
    if (!el) return
    const svg = extractSvgFromContainer(el)
    if (!svg) {
      toast('SVG não disponível neste tipo de mapa', 'default')
      return
    }
    downloadSvg(map.title || 'mapa-mental', svg)
    toast('SVG baixado', 'success')
  }

  function toggleFullscreen() {
    const shell = shellRef.current
    if (!shell) return
    if (!document.fullscreenElement) {
      void shell.requestFullscreen?.().then(() => setFullscreen(true))
    } else {
      void document.exitFullscreen?.().then(() => setFullscreen(false))
    }
  }

  useEffect(() => {
    function onFs() {
      setFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const matchedOverlay = search.trim()
    ? overlays.find((o) =>
        o.label.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : null

  return (
    <div
      ref={shellRef}
      className={
        className ??
        `flex flex-col overflow-hidden rounded-xl border border-border bg-card ${
          fullscreen ? 'fixed inset-0 z-50 rounded-none' : ''
        }`
      }
    >
      {!compact ? (
        <MindMapToolbar
          search={search}
          onSearchChange={setSearch}
          dark={dark}
          onToggleDark={() => setDark((d) => !d)}
          fullscreen={fullscreen}
          onToggleFullscreen={toggleFullscreen}
          onZoomIn={() => setScale((s) => Math.min(2.5, s + 0.15))}
          onZoomOut={() => setScale((s) => Math.max(0.4, s - 0.15))}
          onResetView={() => {
            setScale(1)
            setOffset({ x: 0, y: 0 })
          }}
          onCenter={() => setOffset({ x: 0, y: 0 })}
          onExportPng={() => void handleExportPng()}
          onExportPdf={() => void handleExportPdf()}
          onDownloadSvg={handleDownloadSvg}
          canDownloadSvg={map.type === 'mermaid' || map.type === 'svg'}
        />
      ) : null}

      {pathLabels.length > 0 ? (
        <div className="border-b border-border bg-accent/40 px-3 py-2 text-[11px] text-foreground animate-in fade-in duration-300">
          <span className="font-semibold">Percurso: </span>
          {pathLabels.map((label, i) => (
            <span key={`${label}-${i}`}>
              {i === 0 ? 'Você está aqui → ' : i === 1 ? 'Depois estudar → ' : 'Depois → '}
              <span className="font-medium text-primary">{label}</span>
              {i < pathLabels.length - 1 ? ' · ' : ''}
            </span>
          ))}
        </div>
      ) : null}

      <div
        className={`relative flex-1 overflow-hidden ${dark ? 'bg-zinc-900' : 'bg-background'}`}
        style={{ minHeight: compact ? 180 : 320 }}
      >
        <div
          className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div
            ref={canvasRef}
            className="flex h-full w-full items-center justify-center transition-transform duration-200 ease-out"
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
              transformOrigin: 'center center',
            }}
          >
            <MindMapRenderer
              map={map}
              dark={dark}
              onNodeClick={onNodeClick}
              onRendered={onRendered}
            />
          </div>
        </div>

        {/* MiniMapa */}
        {!compact ? (
          <div className="pointer-events-none absolute bottom-3 right-3 h-20 w-28 overflow-hidden rounded-lg border border-border bg-card/90 shadow-sm">
            <div className="flex h-full scale-[0.18] items-center justify-center origin-top-left">
              <MindMapRenderer map={map} dark={dark} />
            </div>
          </div>
        ) : null}
      </div>

      {showConcursoStars && overlays.length > 0 ? (
        <ul className="flex flex-wrap gap-2 border-t border-border px-3 py-2">
          {overlays
            .filter((o) => !o.hidden)
            .map((o) => (
              <li
                key={o.nodeId}
                className="rounded-full bg-muted px-2.5 py-1 text-[10px] text-muted-foreground"
              >
                {starsString(o.examStars)} {o.label} · {examStarsLabel(o.examStars)}
              </li>
            ))}
        </ul>
      ) : null}

      {matchedOverlay ? (
        <p className="border-t border-border px-3 py-1.5 text-[11px] text-muted-foreground">
          {NODE_STATUS_DOT[matchedOverlay.visualStatus]} {matchedOverlay.label} ·{' '}
          domínio {Math.round(matchedOverlay.masteryPercent)}%
        </p>
      ) : null}
    </div>
  )
}

'use client'

import {
  Crosshair,
  Download,
  Maximize2,
  Minimize2,
  Moon,
  Search,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'

type Props = {
  search: string
  onSearchChange: (value: string) => void
  dark: boolean
  onToggleDark: () => void
  fullscreen: boolean
  onToggleFullscreen: () => void
  onZoomIn: () => void
  onZoomOut: () => void
  onResetView: () => void
  onCenter: () => void
  onExportPng: () => void
  onExportPdf: () => void
  onDownloadSvg: () => void
  canDownloadSvg?: boolean
}

export function MindMapToolbar({
  search,
  onSearchChange,
  dark,
  onToggleDark,
  fullscreen,
  onToggleFullscreen,
  onZoomIn,
  onZoomOut,
  onResetView,
  onCenter,
  onExportPng,
  onExportPdf,
  onDownloadSvg,
  canDownloadSvg = true,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 border-b border-border bg-muted/40 px-2 py-1.5">
      <div className="relative min-w-[140px] flex-1">
        <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar no mapa…"
          className="h-8 w-full rounded-lg border border-border bg-background pl-7 pr-2 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      <ToolBtn label="Zoom +" onClick={onZoomIn}>
        <ZoomIn className="size-3.5" />
      </ToolBtn>
      <ToolBtn label="Zoom −" onClick={onZoomOut}>
        <ZoomOut className="size-3.5" />
      </ToolBtn>
      <ToolBtn label="Centralizar" onClick={onCenter}>
        <Crosshair className="size-3.5" />
      </ToolBtn>
      <ToolBtn label="Resetar" onClick={onResetView}>
        <span className="text-[10px] font-semibold">1:1</span>
      </ToolBtn>
      <ToolBtn
        label={fullscreen ? 'Sair tela cheia' : 'Tela cheia'}
        onClick={onToggleFullscreen}
      >
        {fullscreen ? (
          <Minimize2 className="size-3.5" />
        ) : (
          <Maximize2 className="size-3.5" />
        )}
      </ToolBtn>
      <ToolBtn label={dark ? 'Modo claro' : 'Modo escuro'} onClick={onToggleDark}>
        {dark ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
      </ToolBtn>
      <ToolBtn label="Exportar PNG" onClick={onExportPng}>
        <Download className="size-3.5" />
        <span className="text-[10px]">PNG</span>
      </ToolBtn>
      <ToolBtn label="Exportar PDF" onClick={onExportPdf}>
        <Download className="size-3.5" />
        <span className="text-[10px]">PDF</span>
      </ToolBtn>
      {canDownloadSvg ? (
        <ToolBtn label="Download SVG" onClick={onDownloadSvg}>
          <Download className="size-3.5" />
          <span className="text-[10px]">SVG</span>
        </ToolBtn>
      ) : null}
    </div>
  )
}

function ToolBtn({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-card px-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {children}
    </button>
  )
}

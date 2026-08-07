'use client'

import dynamic from 'next/dynamic'
import type { OfficialMindMap, OfficialVideo } from '@/types/official-content'
import { Card } from '@/components/shared'
import { EmptyStepHint, StepShell } from './step-shell'
import { cn } from '@/lib/utils'

const MindMapViewer = dynamic(
  () =>
    import('@/modules/mindmaps/components/mind-map-viewer').then((m) => m.MindMapViewer),
  {
    ssr: false,
    loading: () => (
      <Card className="flex min-h-[280px] items-center justify-center">
        <p className="text-sm text-muted-foreground">Carregando mapa mental...</p>
      </Card>
    ),
  },
)

export function MindMapStep({
  maps,
  onNodeClick,
}: {
  maps: OfficialMindMap[]
  onNodeClick?: (nodeId: string) => void
}) {
  const map = maps[0]
  if (!map) {
    return (
      <StepShell title="Mapa Mental">
        <EmptyStepHint message="Nenhum mapa mental publicado." />
      </StepShell>
    )
  }

  return (
    <StepShell
      title="Mapa Mental"
      subtitle="Explore o panorama. Toque em um nó para aprofundar."
    >
      <div className="min-h-[320px] flex-1 overflow-hidden rounded-2xl border border-border">
        <MindMapViewer map={map} onNodeClick={onNodeClick} compact />
      </div>
    </StepShell>
  )
}

export function VideosStep({
  videos,
  watchedIds,
  favoritedIds,
  onMarkWatched,
  onToggleFavorite,
}: {
  videos: OfficialVideo[]
  watchedIds: string[]
  favoritedIds: string[]
  onMarkWatched: (id: string) => void
  onToggleFavorite: (id: string) => void
}) {
  if (videos.length === 0) {
    return (
      <StepShell title="Vídeos">
        <EmptyStepHint message="Nenhum vídeo publicado." />
      </StepShell>
    )
  }

  const watched = new Set(watchedIds)
  const favorited = new Set(favoritedIds)

  return (
    <StepShell
      title="Vídeos"
      subtitle="Assista se quiser — você pode continuar o estudo sem assistir."
    >
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
        {videos.map((video) => {
          const isWatched = watched.has(video.id)
          const isFav = favorited.has(video.id)
          return (
            <Card key={video.id} className="flex flex-col gap-3">
              <div>
                <p className="text-sm font-semibold text-foreground">{video.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {video.provider}
                  {video.durationMinutes ? ` · ${video.durationMinutes} min` : ''}
                </p>
              </div>
              <a
                href={video.url}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-medium text-primary underline-offset-2 hover:underline"
              >
                Abrir vídeo
              </a>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onMarkWatched(video.id)}
                  className={cn(
                    'flex-1 rounded-xl py-2 text-xs font-semibold transition',
                    isWatched
                      ? 'bg-chart-5/15 text-chart-5'
                      : 'bg-muted text-foreground',
                  )}
                >
                  {isWatched ? 'Assistido' : 'Marcar como assistido'}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(video.id)}
                  className={cn(
                    'flex-1 rounded-xl py-2 text-xs font-semibold transition',
                    isFav ? 'bg-primary/10 text-primary' : 'bg-muted text-foreground',
                  )}
                >
                  {isFav ? 'Nos favoritos' : 'Favoritar'}
                </button>
              </div>
            </Card>
          )
        })}
      </div>
    </StepShell>
  )
}

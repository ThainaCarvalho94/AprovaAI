'use client'

import { Sparkles, Send, Plus, Mic } from 'lucide-react'
import { AI_SUGGESTIONS } from '@/constants'
import { ScreenHeader, HeaderIconButton } from '@/components/layout'
import { aiService } from '@/services'
import { cn } from '@/lib/utils'

export function AiChatScreen() {
  const messages = aiService.getMessages()

  return (
    <div className="flex flex-1 flex-col overflow-hidden pt-1">
      <ScreenHeader
        title="Tutor IA"
        subtitle="Online • responde em segundos"
        action={<HeaderIconButton icon={Plus} label="Nova conversa" />}
      />

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-3">
        {messages.map((m, i) => (
          <div
            key={i}
            className={cn('flex items-end gap-2', m.from === 'user' ? 'justify-end' : 'justify-start')}
          >
            {m.from === 'ai' && (
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Sparkles className="size-4" />
              </span>
            )}
            <div
              className={cn(
                'max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                m.from === 'user'
                  ? 'rounded-br-md bg-primary text-primary-foreground'
                  : 'rounded-bl-md border border-border bg-card text-foreground',
              )}
            >
              {m.text}
            </div>
          </div>
        ))}

        <div className="flex items-end gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Sparkles className="size-4" />
          </span>
          <div className="flex gap-1 rounded-2xl rounded-bl-md border border-border bg-card px-4 py-3.5">
            <span className="size-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.2s]" />
            <span className="size-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.1s]" />
            <span className="size-2 animate-bounce rounded-full bg-muted-foreground" />
          </div>
        </div>
      </div>

      {/* Suggestions */}
      <div className="flex gap-2 overflow-x-auto px-5 pb-2">
        {AI_SUGGESTIONS.map((s) => (
          <button
            key={s}
            className="whitespace-nowrap rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-foreground"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Composer */}
      <div className="border-t border-border bg-card px-4 py-3">
        <div className="flex items-center gap-2 rounded-2xl bg-muted px-3 py-2">
          <input
            placeholder="Pergunte ao tutor IA..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button aria-label="Áudio" className="text-muted-foreground">
            <Mic className="size-5" />
          </button>
          <button
            aria-label="Enviar"
            className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground"
          >
            <Send className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

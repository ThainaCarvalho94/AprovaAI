import {
  Bell,
  Moon,
  Volume2,
  Globe,
  CalendarClock,
  Download,
  User,
  Lock,
} from 'lucide-react'
import type { SettingsGroup } from '@/types'

export const settingsService = {
  getGroups(): SettingsGroup[] {
    return [
      {
        title: 'Conta',
        rows: [
          { label: 'Editar perfil', icon: User },
          { label: 'Senha e segurança', icon: Lock },
          { label: 'Idioma', icon: Globe, value: 'Português' },
        ],
      },
      {
        title: 'Preferências',
        rows: [
          {
            label: 'Notificações push',
            desc: 'Lembretes e revisões',
            icon: Bell,
            toggle: true,
            on: true,
          },
          {
            label: 'Lembrete diário',
            desc: 'Todos os dias às 18:00',
            icon: CalendarClock,
            toggle: true,
            on: true,
          },
          { label: 'Sons e feedback', icon: Volume2, toggle: true, on: false },
          { label: 'Tema escuro', icon: Moon, toggle: true, on: false },
        ],
      },
      {
        title: 'Dados',
        rows: [
          {
            label: 'Download offline',
            desc: 'Baixar matérias para estudar sem internet',
            icon: Download,
            toggle: true,
            on: false,
          },
        ],
      },
    ]
  },
}

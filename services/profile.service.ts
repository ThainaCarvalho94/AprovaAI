import {
  Settings,
  BarChart3,
  Target,
  Award,
  Bell,
  HelpCircle,
  Shield,
  Trophy,
} from 'lucide-react'
import type { ProfileMenuItem } from '@/types'

export const profileService = {
  getUser() {
    return {
      initials: 'MR',
      name: 'Marina Rocha',
      email: 'marina.rocha@email.com',
      focus: 'Analista TRT',
    }
  },

  getMiniStats() {
    return {
      studied: '27,5h',
      streak: '12',
      accuracy: '82%',
    }
  },

  getMenu(): ProfileMenuItem[] {
    return [
      { label: 'Meus Concursos', icon: Trophy, screen: 'my-contests' },
      { label: 'Estatísticas', icon: BarChart3, screen: 'stats' },
      { label: 'Metas e objetivos', icon: Target },
      { label: 'Conquistas', icon: Award },
      { label: 'Notificações', icon: Bell },
      { label: 'Privacidade e segurança', icon: Shield },
      { label: 'Ajuda e suporte', icon: HelpCircle },
      { label: 'Configurações', icon: Settings, screen: 'settings' },
    ]
  },
}

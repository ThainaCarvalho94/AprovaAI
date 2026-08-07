import type {
  ContestCategory,
  ContestStatus,
  EducationLevel,
  ExperienceLevel,
  StudyHoursOption,
} from '@/types/contest'

export const CONTEST_CATEGORIES: {
  key: ContestCategory
  label: string
}[] = [
  { key: 'tribunais', label: 'Tribunais' },
  { key: 'fiscal', label: 'Fiscal' },
  { key: 'policial', label: 'Policial' },
  { key: 'bancario', label: 'Bancário' },
  { key: 'controle', label: 'Controle' },
  { key: 'administrativo', label: 'Administrativo' },
  { key: 'militar', label: 'Militar' },
  { key: 'saude', label: 'Saúde' },
  { key: 'educacao', label: 'Educação' },
  { key: 'empresas_publicas', label: 'Empresas Públicas' },
  { key: 'prefeituras', label: 'Prefeituras' },
  { key: 'universidades', label: 'Universidades' },
]

export const CONTEST_STATUS_LABELS: Record<ContestStatus, string> = {
  previsto: 'Previsto',
  edital_publicado: 'Edital publicado',
  inscricoes_abertas: 'Inscrições abertas',
  inscricoes_encerradas: 'Inscrições encerradas',
  provas: 'Provas',
  resultado: 'Resultado',
  arquivado: 'Arquivado',
}

export const EDUCATION_LEVEL_LABELS: Record<EducationLevel, string> = {
  fundamental: 'Fundamental',
  medio: 'Médio',
  tecnico: 'Técnico',
  superior: 'Superior',
}

export const EXPERIENCE_LEVEL_OPTIONS: {
  value: ExperienceLevel
  label: string
}[] = [
  { value: 'nunca_estudei', label: 'Nunca estudei' },
  { value: 'iniciante', label: 'Iniciante' },
  { value: 'intermediario', label: 'Intermediário' },
  { value: 'avancado', label: 'Avançado' },
]

export const STUDY_HOURS_OPTIONS: {
  value: StudyHoursOption
  label: string
}[] = [
  { value: '30min', label: '30 minutos' },
  { value: '1h', label: '1 hora' },
  { value: '2h', label: '2 horas' },
  { value: '3h', label: '3 horas' },
  { value: '4h', label: '4 horas' },
  { value: '4h_plus', label: 'Mais de 4 horas' },
]

export const DAYS_PER_WEEK_OPTIONS = [1, 2, 3, 4, 5, 6, 7] as const

export const BRAZIL_STATES = [
  { code: 'AC', name: 'Acre' },
  { code: 'AL', name: 'Alagoas' },
  { code: 'AP', name: 'Amapá' },
  { code: 'AM', name: 'Amazonas' },
  { code: 'BA', name: 'Bahia' },
  { code: 'CE', name: 'Ceará' },
  { code: 'DF', name: 'Distrito Federal' },
  { code: 'ES', name: 'Espírito Santo' },
  { code: 'GO', name: 'Goiás' },
  { code: 'MA', name: 'Maranhão' },
  { code: 'MT', name: 'Mato Grosso' },
  { code: 'MS', name: 'Mato Grosso do Sul' },
  { code: 'MG', name: 'Minas Gerais' },
  { code: 'PA', name: 'Pará' },
  { code: 'PB', name: 'Paraíba' },
  { code: 'PR', name: 'Paraná' },
  { code: 'PE', name: 'Pernambuco' },
  { code: 'PI', name: 'Piauí' },
  { code: 'RJ', name: 'Rio de Janeiro' },
  { code: 'RN', name: 'Rio Grande do Norte' },
  { code: 'RS', name: 'Rio Grande do Sul' },
  { code: 'RO', name: 'Rondônia' },
  { code: 'RR', name: 'Roraima' },
  { code: 'SC', name: 'Santa Catarina' },
  { code: 'SP', name: 'São Paulo' },
  { code: 'SE', name: 'Sergipe' },
  { code: 'TO', name: 'Tocantins' },
] as const

export const QUESTION_DIFFICULTY_OPTIONS = [
  { value: 'easy' as const, label: 'Fácil' },
  { value: 'medium' as const, label: 'Média' },
  { value: 'hard' as const, label: 'Difícil' },
]

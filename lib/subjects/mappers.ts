import type { SubjectDifficulty, TopicStudyStatus } from '@/types'
import {
  TOPIC_STATUS_LABELS,
  SUBTOPIC_STATUS_LABELS,
} from '@/constants/subjects'
import type { ContestProgressStatus } from '@/types/knowledge'

export function toDifficulty(value: string | null | undefined): SubjectDifficulty {
  if (value === 'easy' || value === 'hard') return value
  return 'medium'
}

export function resolveTopicStatus(percent: number): TopicStudyStatus {
  if (percent >= 100) return 'completed'
  if (percent >= 40) return 'in_progress'
  if (percent > 0) return 'started'
  return 'not_started'
}

export function topicStatusLabel(status: TopicStudyStatus): string {
  return TOPIC_STATUS_LABELS[status] ?? TOPIC_STATUS_LABELS.not_started
}

export function progressStatusLabel(status: ContestProgressStatus): string {
  return SUBTOPIC_STATUS_LABELS[status] ?? SUBTOPIC_STATUS_LABELS.not_started
}

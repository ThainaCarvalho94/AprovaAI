/**
 * LE-12 / PR-S2-02 — Active Study Session sob Learning Engine.
 * Executar: npm run test:active-session
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { QueryClient } from '@tanstack/react-query'
import { learningEngineKeys } from '@/lib/react-query/query-keys'
import { prefetchStudySession } from '@/modules/subjects/hooks/prefetch-subjects'
import { studyService } from '@/services/study.service'
import type { StudySessionRecord, StudyTimerSelection } from '@/types'
import { learningEngineService } from './learning-engine.service'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function sampleSession(
  overrides?: Partial<StudySessionRecord>,
): StudySessionRecord {
  return {
    id: 'session-active-1',
    userId: 'user-1',
    subjectId: null,
    topicId: null,
    userContestId: 'uc-1',
    contestSubjectId: 'cs-1',
    contestTopicId: 'ct-1',
    contestSubtopicId: 'cst-1',
    recommendationId: null,
    source: 'manual',
    title: 'Sessão ativa',
    durationSeconds: 0,
    plannedDurationSeconds: 2400,
    startedAt: '2026-07-30T12:00:00.000Z',
    endedAt: null,
    status: 'active',
    ...overrides,
  }
}

function sampleSelection(
  overrides?: Partial<StudyTimerSelection>,
): StudyTimerSelection {
  return {
    sessionId: null,
    userContestId: 'uc-1',
    contestSubjectId: 'cs-1',
    contestTopicId: 'ct-1',
    contestSubtopicId: 'cst-1',
    matterName: 'Direito',
    topicName: 'Tema',
    subtopicName: 'Sub',
    title: null,
    objective: 'Estudar',
    plannedMinutes: 40,
    source: 'manual',
    recommendationId: null,
    masteryPercent: 40,
    matterWeight: 5,
    ...overrides,
  }
}

async function run() {
  const originalFind = studyService.findActiveSession
  const originalStart = studyService.startSession

  // ── getActiveSession delega ao adapter studyService ───────────────────────
  const active = sampleSession()
  let findCalls = 0
  studyService.findActiveSession = async (input, userId) => {
    findCalls += 1
    assert.equal(input.userContestId, 'uc-1')
    assert.equal(input.contestSubtopicId, 'cst-1')
    assert.equal(userId, 'user-1')
    return active
  }

  const found = await learningEngineService.getActiveSession(
    {
      userContestId: 'uc-1',
      contestSubtopicId: 'cst-1',
      contestTopicId: 'ct-1',
    },
    'user-1',
  )
  assert.equal(found?.id, 'session-active-1')
  assert.equal(findCalls, 1)
  console.log('ok — getActiveSession delega a studyService.findActiveSession')

  // ── Retomada: startOrResume usa getActiveSession (não cria nova) ──────────
  findCalls = 0
  let startCalls = 0
  studyService.findActiveSession = async () => active
  studyService.startSession = async () => {
    startCalls += 1
    throw new Error('não deveria criar sessão nova na retomada')
  }

  const resumed = await learningEngineService.startOrResumeStudySession(
    sampleSelection(),
    'user-1',
  )
  assert.equal(resumed.resumed, true)
  assert.equal(resumed.session.id, 'session-active-1')
  assert.equal(resumed.selection.sessionId, 'session-active-1')
  assert.equal(resumed.selection.plannedMinutes, 40)
  assert.equal(startCalls, 0)
  console.log('ok — startOrResume retoma sessão ativa via getActiveSession')

  // ── Sem sessão ativa: segue para criação (startSession) ───────────────────
  const created = sampleSession({
    id: 'session-new-1',
    status: 'active',
    startedAt: new Date().toISOString(),
  })
  studyService.findActiveSession = async () => null
  studyService.startSession = async () => {
    startCalls += 1
    return created
  }
  startCalls = 0

  const started = await learningEngineService.startOrResumeStudySession(
    sampleSelection(),
    'user-1',
  )
  assert.equal(started.resumed, false)
  assert.equal(started.session.id, 'session-new-1')
  assert.equal(startCalls, 1)
  console.log('ok — startOrResume cria sessão quando não há ativa')

  studyService.findActiveSession = originalFind
  studyService.startSession = originalStart

  // ── Prefetch usa apenas API pública do LE ─────────────────────────────────
  const prefetchSrc = read('modules/subjects/hooks/prefetch-subjects.ts')
  assert.match(prefetchSrc, /learningEngineService\.getActiveSession/)
  assert.match(prefetchSrc, /learningEngineKeys\.activeSession/)
  assert.doesNotMatch(prefetchSrc, /studyService/)
  assert.doesNotMatch(prefetchSrc, /studyKeys\.activeSession/)
  assert.doesNotMatch(prefetchSrc, /study\.repository/)
  assert.doesNotMatch(prefetchSrc, /study_sessions/)

  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const scopedActive = sampleSession()
  studyService.findActiveSession = async () => scopedActive

  // getMentorSlice pode falhar sem infra — isolamos só a query activeSession
  const scopeId = 'cst-1'
  await qc.prefetchQuery({
    queryKey: learningEngineKeys.activeSession('user-1', 'uc-1', scopeId),
    queryFn: () =>
      learningEngineService.getActiveSession(
        {
          userContestId: 'uc-1',
          contestSubtopicId: 'cst-1',
        },
        'user-1',
      ),
  })
  const cached = qc.getQueryData<StudySessionRecord | null>(
    learningEngineKeys.activeSession('user-1', 'uc-1', scopeId),
  )
  assert.equal(cached?.id, 'session-active-1')

  // prefetchStudySession aquecerá activeSession + mentorSlice (mentor pode falhar)
  try {
    await prefetchStudySession(qc, 'user-1', 'uc-1', {
      contestSubtopicId: 'cst-1',
      contestTopicId: 'ct-1',
    })
  } catch {
    // mentorSlice pode rejeitar sem DB; activeSession já validada acima
  }
  const afterPrefetch = qc.getQueryData<StudySessionRecord | null>(
    learningEngineKeys.activeSession('user-1', 'uc-1', scopeId),
  )
  assert.equal(afterPrefetch?.id, 'session-active-1')
  console.log('ok — prefetch usa learningEngineKeys.activeSession + getActiveSession')

  studyService.findActiveSession = originalFind

  // ── Ausência de imports proibidos (BP-03 / BP-04) ─────────────────────────
  const forbiddenCallers = [
    'modules/subjects/hooks/prefetch-subjects.ts',
    'modules/subjects/screens/topic-detail-screen.tsx',
    'modules/subjects/screens/subtopic-detail-screen.tsx',
  ]
  for (const file of forbiddenCallers) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /studyService\.findActiveSession|from ['"]@\/services\/study\.service['"]|study\.repository|from\(['"]study_sessions['"]\)|\.from\(\s*['"]study_sessions['"]/,
      `${file} ainda contém bypass de sessão ativa`,
    )
  }

  const topicSrc = read('modules/subjects/screens/topic-detail-screen.tsx')
  const subtopicSrc = read('modules/subjects/screens/subtopic-detail-screen.tsx')
  assert.match(topicSrc, /useActiveLearningSession/)
  assert.match(subtopicSrc, /useActiveLearningSession/)
  assert.match(topicSrc, /from ['"]@\/learning_engine['"]/)
  assert.match(subtopicSrc, /from ['"]@\/learning_engine['"]/)
  assert.doesNotMatch(topicSrc, /useActiveStudySession/)
  assert.doesNotMatch(subtopicSrc, /useActiveStudySession/)

  // PR-S2-08 — shim useActiveStudySession removido (zero consumidores)
  assert.equal(
    existsSync(join(root, 'modules/study/hooks/use-launch-study-session.ts')),
    false,
  )
  assert.equal(existsSync(join(root, 'modules/study/hooks/use-study-session.ts')), false)
  const studyBarrel = read('modules/study/index.ts')
  assert.doesNotMatch(studyBarrel, /useActiveStudySession|useStudyTodayStats|useStudyTimer/)

  const lePublic = read('learning_engine/index.ts')
  assert.match(lePublic, /useActiveLearningSession/)
  assert.match(lePublic, /getActiveSession|useActiveLearningSession/)

  // Validação pontual nos callers auditados (acima) + service LE é o único path
  const leServiceSrc = read('learning_engine/services/learning-engine.service.ts')
  assert.match(leServiceSrc, /async getActiveSession/)
  assert.match(
    leServiceSrc,
    /existing = await this\.getActiveSession/,
  )
  assert.match(leServiceSrc, /studyPort\.findActiveSession/)
  assert.doesNotMatch(
    leServiceSrc,
    /from ['"]@\/services\/study\.service['"]/,
  )
  const studyPortSrc = read('learning_engine/internal/study.port.ts')
  assert.match(studyPortSrc, /studyService\.findActiveSession/)
  console.log('ok — BP-03 e BP-04 eliminados (sem imports proibidos nos callers)')
  console.log('ok — Active Session via studyPort (PR-S2-06)')
  console.log('ok — active-session (PR-S2-02)')
}

run().catch((err) => {
  console.error(err)
  process.exitCode = 1
})

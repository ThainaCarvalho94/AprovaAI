/**
 * LE-03 — Pipeline oficial de atualização do Learning Engine.
 * Executar: npm run test:learning-pipeline
 *
 * Garante que Questão, Flashcard e Sessão produzem o mesmo pipeline
 * (com a única variação: transição de missão na sessão).
 */
import assert from 'node:assert/strict'
import {
  LEARNING_STATE_PIPELINE_STEPS,
  coreLearningStatePipelineSteps,
  planLearningStatePipeline,
} from '../utils/update-learning-state'

type ModuleSource = 'question' | 'flashcard' | 'session'

/**
 * Simula o que cada módulo solicita ao chamar updateLearningState().
 * Espelha learningEngineService.submitQuestionAttempt / reviewFlashcard / completeStudySession.
 */
function pipelineForModule(source: ModuleSource) {
  if (source === 'session') {
    return planLearningStatePipeline({ completeMission: true })
  }
  // Questão e Flashcard: mesmo contrato, sem transição de missão
  return planLearningStatePipeline({ completeMission: false })
}

function run() {
  // Contrato canônico
  assert.deepEqual(
    [...LEARNING_STATE_PIPELINE_STEPS],
    [
      'mission_transition',
      'invalidate_snapshot',
      'load_snapshot',
      'contest_progress',
      'preparation_index',
      'learning_metrics',
      'daily_mission',
      'mission_card',
    ],
  )

  const questionPipeline = pipelineForModule('question')
  const flashcardPipeline = pipelineForModule('flashcard')
  const sessionPipeline = pipelineForModule('session')

  // Questão e Flashcard: pipeline idêntico
  assert.deepEqual(
    questionPipeline,
    flashcardPipeline,
    'Questão e Flashcard devem produzir o mesmo pipeline',
  )

  // Núcleo compartilhado entre os três módulos
  const core = coreLearningStatePipelineSteps()
  assert.deepEqual(questionPipeline, core)
  assert.deepEqual(flashcardPipeline, core)

  assert.deepEqual(
    sessionPipeline.filter((s) => s !== 'mission_transition'),
    core,
    'Sessão deve compartilhar o mesmo núcleo do pipeline',
  )

  // Sessão apenas adiciona a transição de missão no início
  assert.equal(sessionPipeline[0], 'mission_transition')
  assert.deepEqual(sessionPipeline.slice(1), core)

  // Nenhum módulo deve inventar passos extras
  for (const step of [...questionPipeline, ...flashcardPipeline, ...sessionPipeline]) {
    assert.ok(
      (LEARNING_STATE_PIPELINE_STEPS as readonly string[]).includes(step),
      `passo fora do contrato: ${step}`,
    )
  }

  // planLearningStatePipeline é determinístico
  assert.deepEqual(
    planLearningStatePipeline({ completeMission: false }),
    planLearningStatePipeline({ completeMission: false }),
  )
  assert.deepEqual(
    planLearningStatePipeline({ completeMission: true }),
    planLearningStatePipeline({ completeMission: true }),
  )

  console.log('LE-03 update-learning-state: todos os testes passaram.')
  console.log('  question  →', questionPipeline.join(' → '))
  console.log('  flashcard →', flashcardPipeline.join(' → '))
  console.log('  session   →', sessionPipeline.join(' → '))
}

run()

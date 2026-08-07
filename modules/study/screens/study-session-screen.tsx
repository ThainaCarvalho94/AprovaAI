'use client'

import { BookOpen, Target } from 'lucide-react'
import { ScreenHeader } from '@/components/layout'
import { Card, ConfirmDialog } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'
import {
  ChecklistStep,
  CoachStep,
  ComparisonsStep,
  ExamplesStep,
  FlashcardsStep,
  GuidedSessionHeader,
  GuidedStepRail,
  IntroStep,
  JurisprudenceStep,
  LawStep,
  ManualPhase,
  MicroAchievementToast,
  MindMapStep,
  MissionPhase,
  MistakesStep,
  ObjectivesStep,
  QuestionsStep,
  SessionNotesSheet,
  StepNavigator,
  SummaryContentStep,
  TheoryStep,
  VideosStep,
} from '@/modules/study/components'
import { useSessionSlice } from '@/learning_engine'
import type { GuidedStudyStepId } from '@/types'

/**
 * LE-06 — Sessão de Estudos: useSessionSlice() (Mentor Slice + runtime).
 * Nenhuma composição de ViewModel nesta tela.
 */
export function StudySessionScreen() {
  const session = useSessionSlice()
  const {
    data: slice,
    contestId,
    contestName,
    busy,
    errorMessage,
    showReasons,
    notesOpen,
    exitOpen,
    achievement,
    isLoading,
    manual,
    actions,
  } = session

  const nav = slice.navigationState
  const selection = slice.selection
  const currentStepId = nav.currentStepId
  const bundle = slice.officialContent

  if (!contestId) {
    return (
      <div className="flex flex-1 flex-col overflow-y-auto pt-1">
        <ScreenHeader title="Sessão de estudos" subtitle="Concurso ativo necessário" />
        <div className="px-5 pb-6">
          <Card className="p-4">
            <EmptyState
              icon={Target}
              title="Nenhum concurso ativo"
              description="Ative um concurso para o mentor montar sua Missão do Dia automaticamente."
            />
          </Card>
        </div>
      </div>
    )
  }

  if (
    nav.phase === 'guided' &&
    (!nav.guidedHydrated || !selection || !currentStepId)
  ) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5">
        <p className="text-sm font-medium text-foreground">Abrindo Estudo Guiado...</p>
        <p className="text-xs text-muted-foreground">
          {nav.isGuidedActive
            ? 'Cronômetro iniciando com a missão'
            : 'Criando ou retomando a sessão'}
        </p>
      </div>
    )
  }

  if (nav.phase === 'guided' && selection && currentStepId) {
    return (
      <div className="relative flex flex-1 flex-col overflow-y-auto pt-1">
        <div className="px-5 pb-6">
          <GuidedSessionHeader
            selection={selection}
            status={slice.timerStatus}
            elapsedSeconds={slice.elapsedTime}
            remainingSeconds={slice.remainingTime}
            progressPercent={slice.completionProgress.stepPercent}
            stepLabel={slice.currentStep?.label ?? ''}
            stepIndex={slice.completionProgress.stepIndex}
            onPause={actions.pause}
            onResume={actions.resume}
            onNotes={actions.openNotes}
            onExit={actions.openExit}
          />

          <div className="mt-3">
            <GuidedStepRail steps={nav.steps} onSelect={actions.goToStep} />
          </div>

          {nav.missingOfficialLink ? (
            <Card className="mt-4 p-4">
              <EmptyState
                icon={BookOpen}
                title="Subassunto sem Base Oficial"
                description="Este subassunto ainda não está vinculado à Base Oficial. A prática (questões e flashcards) continua disponível."
              />
            </Card>
          ) : null}

          <div className="mt-4">
            {currentStepId === 'intro' ? (
              <IntroStep selection={selection} bundle={bundle} />
            ) : null}
            {currentStepId === 'objectives' ? (
              <ObjectivesStep objectives={slice.objectives} />
            ) : null}
            {currentStepId === 'theory' ? (
              <TheoryStep theory={bundle?.theory ?? null} />
            ) : null}
            {currentStepId === 'examples' ? (
              <ExamplesStep examples={bundle?.examples ?? []} />
            ) : null}
            {currentStepId === 'comparisons' ? (
              <ComparisonsStep tips={bundle?.tips ?? []} />
            ) : null}
            {currentStepId === 'mistakes' ? (
              <MistakesStep mistakes={bundle?.mistakes ?? []} />
            ) : null}
            {currentStepId === 'summary_content' ? (
              <SummaryContentStep summary={bundle?.summary ?? null} />
            ) : null}
            {currentStepId === 'law' ? <LawStep laws={bundle?.laws ?? []} /> : null}
            {currentStepId === 'jurisprudence' ? (
              <JurisprudenceStep jurisprudence={bundle?.jurisprudence ?? []} />
            ) : null}
            {currentStepId === 'mindmap' ? (
              <MindMapStep
                maps={slice.mindMap}
                onNodeClick={() => {
                  if (nav.steps.some((s) => s.id === 'theory' && s.available)) {
                    actions.goToStep('theory')
                  }
                }}
              />
            ) : null}
            {currentStepId === 'videos' ? (
              <VideosStep
                videos={slice.videos}
                watchedIds={slice.videosWatchedIds}
                favoritedIds={slice.videosFavoritedIds}
                onMarkWatched={(id) => {
                  if (slice.videosWatchedIds.includes(id)) return
                  actions.patchMetrics({
                    videosWatched: [...slice.videosWatchedIds, id],
                  })
                }}
                onToggleFavorite={(id) => {
                  const fav = new Set(slice.videosFavoritedIds)
                  if (fav.has(id)) fav.delete(id)
                  else fav.add(id)
                  actions.patchMetrics({ videosFavorited: [...fav] })
                }}
              />
            ) : null}
            {currentStepId === 'questions' ? (
              <QuestionsStep
                limit={8}
                userContestId={selection.userContestId}
                contestTopicId={selection.contestTopicId}
                contestSubtopicId={selection.contestSubtopicId}
                onStats={({ correct, wrong, answered }) => {
                  actions.patchMetrics({
                    questionsCorrect: correct,
                    questionsWrong: wrong,
                    questionsAnswered: answered,
                  })
                }}
                onFinished={() => actions.completeStep('questions')}
              />
            ) : null}
            {currentStepId === 'flashcards' ? (
              <FlashcardsStep
                userContestId={selection.userContestId}
                contestTopicId={selection.contestTopicId}
                contestSubtopicId={selection.contestSubtopicId}
                onReviewed={(count) =>
                  actions.patchMetrics({ flashcardsReviewed: count })
                }
                onFinished={() => actions.completeStep('flashcards')}
              />
            ) : null}
            {currentStepId === 'checklist' ? (
              <ChecklistStep
                checklist={slice.checklist}
                onToggle={(id) => actions.toggleChecklistItem(id)}
                onFinish={() => void actions.finish()}
                busy={busy}
              />
            ) : null}
            {currentStepId === 'coach' ? (
              slice.sessionSummary ? (
                <CoachStep
                  summary={slice.sessionSummary}
                  blocksCompleted={slice.completionProgress.stepsDone}
                  blocksTotal={slice.completionProgress.stepsTotal}
                  questionsAnswered={slice.questionsSummary.answered}
                  questionsAccuracy={slice.questionsSummary.accuracyPercent}
                  busy={busy}
                  onNextMission={() => void actions.nextMission()}
                  onHome={actions.exit}
                />
              ) : (
                <Card className="p-4">
                  <p className="text-sm text-muted-foreground">
                    Finalize a checklist para ver o Coach.
                  </p>
                </Card>
              )
            ) : null}
          </div>

          {!nav.hideNavigator ? (
            <StepNavigator
              canGoBack={nav.canGoBack}
              busy={busy}
              onBack={actions.goBack}
              onContinue={() => actions.completeStep()}
              onComplete={() => actions.completeStep()}
            />
          ) : null}

          {errorMessage ? (
            <p className="mt-4 text-sm text-destructive" role="alert">
              {errorMessage}
            </p>
          ) : null}
        </div>

        <MicroAchievementToast
          icon={achievement?.icon ?? ''}
          label={achievement?.label ?? ''}
          visible={Boolean(achievement)}
        />

        <SessionNotesSheet
          open={notesOpen}
          onClose={actions.closeNotes}
          selection={selection}
          stepId={currentStepId as GuidedStudyStepId}
          value={slice.currentNote}
          onChange={actions.setNote}
        />

        <ConfirmDialog
          open={exitOpen}
          title="Sair da sessão?"
          description="O progresso local será descartado. Se a sessão permanecer ativa no servidor, você pode retomá-la ao iniciar a mesma missão."
          confirmLabel="Sair"
          cancelLabel="Continuar estudando"
          destructive
          onConfirm={actions.exit}
          onCancel={actions.closeExit}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-y-auto pt-1">
      <ScreenHeader
        title="Sessão de estudos"
        subtitle={
          nav.phase === 'manual'
            ? 'Escolha manual do concurso ativo'
            : contestName
              ? `${contestName} · Missão do Dia`
              : 'Mentor Inteligente'
        }
      />

      <div className="px-5 pb-6">
        {nav.phase === 'mission' ? (
          <MissionPhase
            loading={isLoading}
            mission={slice.missionCard}
            showReasons={showReasons}
            onToggleReasons={actions.toggleReasons}
            onStart={() => void actions.startFromMission()}
            onOpenManual={() => actions.setPhase('manual')}
            busy={busy}
          />
        ) : null}

        {nav.phase === 'manual' ? (
          <ManualPhase
            matters={slice.manualMatterOptions}
            mattersLoading={isLoading}
            matterId={manual.matterId}
            topicId={manual.topicId}
            subtopicId={manual.subtopicId}
            topics={manual.topics}
            topicsLoading={manual.topicsLoading}
            subtopics={manual.subtopics}
            subtopicsLoading={manual.subtopicsLoading}
            selection={manual.selection}
            onMatterChange={manual.setMatterId}
            onTopicChange={manual.setTopicId}
            onSubtopicChange={manual.setSubtopicId}
            onBack={() => actions.setPhase('mission')}
            onStart={() => void actions.startFromManual()}
            busy={busy}
          />
        ) : null}

        {errorMessage ? (
          <p className="mt-4 text-sm text-destructive" role="alert">
            {errorMessage}
          </p>
        ) : null}
      </div>
    </div>
  )
}

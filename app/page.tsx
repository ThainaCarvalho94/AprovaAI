'use client'

import { useEffect } from 'react'
import { PhoneFrame, StatusBar, BottomNav } from '@/components/layout'
import { ToastProvider } from '@/components/shared'
import { useScreenNavigation } from '@/hooks'
import { QueryProvider } from '@/lib/react-query'
import { AUTH_SCREENS, FULLSCREEN_SCREENS } from '@/constants'
import {
  AuthProvider,
  useAuth,
  SplashScreen,
  LoginScreen,
  SignupScreen,
} from '@/modules/auth'
import { OnboardingScreen } from '@/modules/onboarding'
import { DashboardScreen } from '@/modules/dashboard'
import { SubjectsScreen } from '@/modules/subjects'
import { StudySessionScreen, StudyLaunchProvider } from '@/modules/study'
import { QuestionsScreen } from '@/modules/questions'
import { FlashcardsScreen } from '@/modules/flashcards'
import { AiChatScreen } from '@/modules/ai'
import { StatisticsScreen } from '@/modules/statistics'
import { ProfileScreen } from '@/modules/profile'
import { SettingsScreen } from '@/modules/settings'
import {
  ActiveContestProvider,
  ContestNavProvider,
  MyContestsScreen,
  ContestCatalogScreen,
  ContestDetailScreen,
  ContestConfigScreen,
  useOnboardingStatus,
} from '@/modules/contests'

function AppShell() {
  const { screen, go, isAuth } = useScreenNavigation()
  const { isAuthenticated, isLoading } = useAuth()
  const onboardingQuery = useOnboardingStatus()

  const onboardingDone = Boolean(onboardingQuery.data?.onboardingCompletedAt)
  const onboardingReady = !isAuthenticated || !onboardingQuery.isLoading

  useEffect(() => {
    if (isLoading || !onboardingReady) return

    if (isAuthenticated && (screen === 'splash' || screen === 'login' || screen === 'signup')) {
      go(onboardingDone ? 'dashboard' : 'onboarding')
      return
    }

    if (isAuthenticated && !onboardingDone && screen !== 'onboarding') {
      go('onboarding')
      return
    }

    if (isAuthenticated && onboardingDone && screen === 'onboarding') {
      go('dashboard')
      return
    }

    if (!isAuthenticated && !AUTH_SCREENS.includes(screen)) {
      go('login')
    }
  }, [
    isAuthenticated,
    isLoading,
    screen,
    go,
    onboardingDone,
    onboardingReady,
  ])

  const hideBottomNav = isAuth || FULLSCREEN_SCREENS.includes(screen)

  // Bloqueia só com sessão ativa aguardando status de onboarding (splash fica clicável no boot).
  if (isAuthenticated && onboardingQuery.isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted p-4 py-8">
        <PhoneFrame>
          <div className="flex flex-1 flex-col bg-primary">
            <StatusBar tone="inverted" />
            <div className="flex flex-1 items-center justify-center">
              <div
                className="size-8 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground"
                aria-label="Carregando"
              />
            </div>
          </div>
        </PhoneFrame>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted p-4 py-8">
      <PhoneFrame>
        {screen === 'splash' ? (
          <div className="flex min-h-0 flex-1 flex-col bg-primary">
            <StatusBar tone="inverted" />
            <SplashScreen onStart={() => go('login')} />
          </div>
        ) : (
          <>
            <StatusBar />
            <div className="relative flex flex-1 flex-col overflow-hidden">
              <ToastProvider>
                {screen === 'login' && (
                  <LoginScreen
                    onLogin={() => go(onboardingDone ? 'dashboard' : 'onboarding')}
                    onSignup={() => go('signup')}
                  />
                )}
                {screen === 'signup' && (
                  <SignupScreen
                    onSignup={() => go('onboarding')}
                    onLogin={() => go('login')}
                  />
                )}
                {screen === 'onboarding' && (
                  <OnboardingScreen onComplete={() => go('dashboard')} />
                )}
                {screen === 'dashboard' && <DashboardScreen onNavigate={go} />}
                {screen === 'subjects' && (
                  <SubjectsScreen onBack={() => go('dashboard')} onNavigate={go} />
                )}
                {screen === 'study' && <StudySessionScreen />}
                {screen === 'questions' && <QuestionsScreen />}
                {screen === 'flashcards' && <FlashcardsScreen onBack={() => go('dashboard')} />}
                {screen === 'ai' && <AiChatScreen />}
                {screen === 'stats' && <StatisticsScreen onBack={() => go('profile')} />}
                {screen === 'profile' && <ProfileScreen onNavigate={go} />}
                {screen === 'settings' && <SettingsScreen onBack={() => go('profile')} />}
                {screen === 'my-contests' && <MyContestsScreen onNavigate={go} />}
                {screen === 'contest-catalog' && <ContestCatalogScreen onNavigate={go} />}
                {screen === 'contest-detail' && <ContestDetailScreen onNavigate={go} />}
                {screen === 'contest-config' && <ContestConfigScreen onNavigate={go} />}
              </ToastProvider>
            </div>
            {!hideBottomNav && <BottomNav active={screen} onNavigate={go} />}
          </>
        )}
      </PhoneFrame>
    </main>
  )
}

export default function Page() {
  return (
    <QueryProvider>
      <AuthProvider>
        <ActiveContestProvider>
          <ContestNavProvider>
            <StudyLaunchProvider>
              <AppShell />
            </StudyLaunchProvider>
          </ContestNavProvider>
        </ActiveContestProvider>
      </AuthProvider>
    </QueryProvider>
  )
}

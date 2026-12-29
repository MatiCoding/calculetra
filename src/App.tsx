import { Outlet, Route, Routes, useLocation, useNavigate } from 'react-router'
import { useEffect, useCallback, useState } from 'react'
import { useUploadLocalResults } from './results/useUploadLocalResults'
import { getDateKey } from './domain/shared/date'
import { useDailyScreen } from './results/useDailyScreen'
import { useTranslation } from './i18n/context/useTranslation'

import Header from './components/Header/Header'
import NumbersGame from './components/NumbersGame/NumbersGame'
import Footer from './components/Footer/Footer'
import AuthPage from './components/AuthPage/AuthPage'
import NotFound from './components/NotFound/NotFound'
import RequireAuth from './components/RequireAuth/RequireAuth'
import AccountPage from './components/AccountPage/AccountPage'
import ForgotPasswordForm from './components/ForgotPasswordForm/ForgotPasswordForm'
import ResetPasswordPage from './components/ResetPasswordPage/ResetPasswordPage'
import NoticeDialog from './components/NoticeDialog/NoticeDialog'
import OAuthReturnNotice from './components/OAuthReturnNotice/OAuthReturnNotice'
import PrivacyPage from './components/PrivacyPage/PrivacyPage'
import HomePage from './components/HomePage/HomePage'
import BackToGames from './components/BackToGames/BackToGames'
import LettersGame from './components/LettersGame/LettersGame'
import SavedResult from './components/SavedResult/SavedResult'
import GameCover from './components/GameCover/GameCover'
import StatsPage from './components/StatsPage/StatsPage'
import RankingLink from './components/RankingLink/RankingLink'

// A game plays its entrance only when it comes from the home page, which says so in the navigation state.
function useIntro(): boolean {
  const location = useLocation()
  const navigate = useNavigate()
  // Read once, when the page opens: the game may appear a moment later (after today's result is loaded), when the state below has already been forgotten.
  const [intro] = useState(() => location.state?.intro === true)

  // Forget the state, so reloading the page does not play the entrance again.
  useEffect(() => {
    if (intro) navigate(location.pathname, { replace: true })
  }, [intro, navigate, location.pathname])

  return intro
}

// Starts the exit of the game. When it ends, the page goes home and tells the home page which game it comes from, like the home page does with {intro: true}
function useExit(game: string){
  const navigate = useNavigate()
  const [leaving, setLeaving] = useState(false)
  const start = useCallback(() => setLeaving(true), [])
  const leave = useCallback(() => navigate('/', {state: {from: game}}), [navigate, game])
  return { leaving, start, leave}
}

// The day of the page, fixed when it opens, like the challenge of the game.
function useToday(): string {
  const [today] = useState(() => getDateKey(new Date()))
  return today
}

// The stats count today as the day the page opens, like the games.
function StatsRoute() {
  return <StatsPage today={useToday()} />
}

function CifrasPage() {
  const exit = useExit('Cifras')
  const intro = useIntro()
  const daily = useDailyScreen('cifras', useToday())

  // Only the game has the exit animation, so the other screens go home with a plain link.
  if (daily.screen !== 'game') {
    return (
      <>
        <BackToGames game="Cifras" />
        {intro && <GameCover game="cifras" fading={daily.screen === 'saved'} />}        
        {daily.screen === 'saved' && daily.result !== null && (
          <>
            <SavedResult game="cifras" result={daily.result} onPlayAgain={daily.playAgain} />
            <RankingLink />
          </>
        )}
      </>
    )
  }

  return (
    <>
      <BackToGames game="Cifras" onLeave={exit.start} />
      <NumbersGame intro={intro && daily.result === null} leaving={exit.leaving} onLeft={exit.leave} onFinish={daily.save} saved={daily.result} afterResult={<RankingLink />}/>
    </>
  )
}

// Letras in Spanish: the first game of the day is saved and goes to the ranking.
function DailyLetras() {
  const exit = useExit('Letras')
  const intro = useIntro()
  const daily = useDailyScreen('letras', useToday())

  if (daily.screen !== 'game') {
    return (
      <>
        <BackToGames game="Letras" />
        {intro && <GameCover game="letras" fading={daily.screen === 'saved'} />}
        {daily.screen === 'saved' && daily.result !== null && (
          <>
            <SavedResult game="letras" result={daily.result} onPlayAgain={daily.playAgain} />
            <RankingLink />
          </>
        )}
      </>
    )
  }

  return (
    <>
      <BackToGames game="Letras" onLeave={exit.start} />
      <LettersGame intro={intro && daily.result === null} leaving={exit.leaving} onLeft={exit.leave} onFinish={daily.save} saved={daily.result} afterResult={<RankingLink />}/>
    </>
  )
}

// Letras in the other languages: other letters and other words, so it is only for practice.
function PracticeLetras() {
  const exit = useExit('Letras')
  const intro = useIntro()

  return (
    <>
      <BackToGames game="Letras" onLeave={exit.start} />
      <LettersGame onlyPractice intro={intro} leaving={exit.leaving} onLeft={exit.leave} />
    </>
  )
}

function LetrasPage() {
  const { language } = useTranslation()
  // The key opens another game when the language changes.
  return language === 'es' ? <DailyLetras /> : <PracticeLetras key={language} />
}

function WithHeader() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  )
}

function App() {

  // Today's results played without an account go up when a session starts.
  useUploadLocalResults()

  return (
    <>
      <Routes>
        <Route element={<WithHeader />}>
          <Route
            path="/"
            element={
              <>
                <OAuthReturnNotice />
                <NoticeDialog />
                <HomePage />
              </>
            }
          />
          <Route path="/cifras" element={<main><CifrasPage /></main>} />
          <Route path="/letras" element={<main><LetrasPage /></main>} />
          <Route path="/account" element={<main><RequireAuth><AccountPage /></RequireAuth></main>} />
          <Route path="/stats" element={<main><StatsRoute /></main>} />          
          <Route path="/forgot-password" element={<main><ForgotPasswordForm /></main>} />
          <Route path="/reset-password" element={<main><ResetPasswordPage /></main>} />
          <Route path="/privacy" element={<PrivacyPage />} />
        </Route>

        <Route path="/signup" element={<AuthPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}

export default App
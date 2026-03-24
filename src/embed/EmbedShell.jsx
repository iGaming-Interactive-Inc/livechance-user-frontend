import { useEffect } from 'react'
import { Route, Switch } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setShowSideNav } from '../redux-store/redux-slices/settings'
import { setEmbedMode, setEmbedSession, setEmbedThemeConfig, setGuestMode, setGuestWalletBalance, setGuestWalletCurrency } from './redux/embed.slice'
import { parseEmbedParams } from './utils/EmbedContext'
import { applyEmbedTheme, resetEmbedTheme } from './utils/themeProvider'
import { initializeEmbedAuth, initializeGuestMode } from './utils/embedAuth'
import PostMessageBridge from './utils/postMessageBridge'
import { getWalletAdapter } from './utils/walletAdapter'
import EmbedLobbyPage from './pages/EmbedLobbyPage'
import EmbedPlayerPage from './pages/EmbedPlayerPage'
import EmbedGoLivePage from './pages/EmbedGoLivePage'
import EmbedHostPage from './pages/EmbedHostPage'
import EmbedPlayerByMeetingPage from './pages/EmbedPlayerByMeetingPage'
import './EmbedShell.scss'

const EmbedShell = () => {
  const dispatch = useDispatch()

  useEffect(() => {
    const params = parseEmbedParams()

    // Set embed mode in Redux
    dispatch(setEmbedMode(true))
    dispatch(setShowSideNav(false))
    dispatch(setEmbedThemeConfig({
      primaryColor: params.primaryColor,
      accentColor: params.accentColor,
      backgroundColor: params.backgroundColor
    }))

    // Initialize auth from URL token
    const hasAuth = initializeEmbedAuth(params)

    // Initialize guest mode if no auth token but guestUsername provided
    if (!hasAuth && params.guestUsername) {
      const guestData = initializeGuestMode(params)
      if (guestData) {
        dispatch(setGuestMode(guestData))
      }
    }

    // Apply theme colors
    applyEmbedTheme(params)

    // Start PostMessage bridge
    const bridge = PostMessageBridge.getInstance()
    const sessionId = bridge.start(
      params.parentOrigin !== '*' ? [params.parentOrigin] : ['*']
    )

    dispatch(setEmbedSession({
      sessionId,
      parentOrigin: params.parentOrigin
    }))

    // Listen for wallet bridge messages from parent
    const unsubBalance = bridge.on('SET_BALANCE', (payload) => {
      dispatch(setGuestWalletBalance(payload.balance))
      if (payload.currency) dispatch(setGuestWalletCurrency(payload.currency))
    })

    // Initialize wallet adapter
    const walletAdapter = getWalletAdapter()
    walletAdapter.initialize()

    return () => {
      unsubBalance()
      bridge.stop()
      resetEmbedTheme()
    }
  }, [dispatch])

  return (
    <div className='embed-shell'>
      <div className='embed-content'>
        <Switch>
          <Route exact path='/embed/streams' component={EmbedLobbyPage} />
          <Route exact path='/embed/go-live' component={EmbedGoLivePage} />
          <Route exact path='/embed/host/:meetingId' component={EmbedHostPage} />
          <Route exact path='/embed/play-stream/:meetingId' component={EmbedPlayerByMeetingPage} />
          <Route exact path='/embed/play/:username' component={EmbedPlayerPage} />
          <Route render={() => <EmbedLobbyPage />} />
        </Switch>
      </div>
    </div>
  )
}

export default EmbedShell

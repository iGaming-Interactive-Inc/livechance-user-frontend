import { useEffect, useState, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { getStreamByUsername } from '../../pages/AHOriginalsGames/AtomicRouletteGame/redux/thunk/atomicRouletteGame'
import { setActiveGameId, setStreamProfile } from '../../pages/AHOriginalsGames/AtomicRouletteGame/redux/slices/atomicRouletteGame.slice'
import { setCasinoGame } from '../../pages/AHOriginalsGames/AtomicRouletteGame/redux/slices/betBehind.slice'
import PlayersGamePage from '../../pages/AHOriginalsGames/AtomicRouletteGame/pages/PlayersGamePage'
import { getWalletAdapter } from '../utils/walletAdapter'
import useEmbedNavigationGuard from '../hooks/useEmbedNavigationGuard'

const MAX_RETRIES = 3
const RETRY_DELAY = 2000

const EmbedPlayerPage = () => {
  const { username } = useParams()
  const dispatch = useDispatch()
  const [profileData, setProfileData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reduxReady, setReduxReady] = useState(false)
  const retriesRef = useRef(0)

  const selectedWallet = useSelector((state) => state.wallet?.selectedWallet)
  const prevBalanceRef = useRef(null)

  useEmbedNavigationGuard()

  // Fetch stream data by username (follows UserProfilePage pattern)
  useEffect(() => {
    if (!username) return

    retriesRef.current = 0

    const fetchStream = () => {
      setLoading(true)
      setReduxReady(false)
      dispatch(getStreamByUsername(username))
        .unwrap()
        .then((data) => {
          if (!data?.user?.isLive && retriesRef.current < MAX_RETRIES) {
            retriesRef.current += 1
            setTimeout(fetchStream, RETRY_DELAY)
            return
          }

          setProfileData(data)

          if (data?.user?.isLive && data?.stream) {
            dispatch(setActiveGameId(data.stream.activeGameId))
            dispatch(setStreamProfile(data))
            if (data.stream.activeCasinoGameCode) {
              dispatch(setCasinoGame({
                gameCode: data.stream.activeCasinoGameCode,
                provider: data.stream.activeCasinoProvider || 'tequity'
              }))
            }
            setReduxReady(true)
          }

          setLoading(false)
        })
        .catch((err) => {
          setError(err)
          setLoading(false)
        })
    }

    fetchStream()
  }, [username, dispatch])

  // Notify parent of balance changes via wallet adapter
  useEffect(() => {
    const balance = selectedWallet?.amount
    if (balance !== undefined && balance !== prevBalanceRef.current) {
      prevBalanceRef.current = balance
      const walletAdapter = getWalletAdapter()
      walletAdapter.notifyBalanceUpdate(balance)
    }
  }, [selectedWallet?.amount])

  if (loading) {
    return (
      <div className='embed-shell' style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div className='user-profile-page__spinner' />
      </div>
    )
  }

  if (error || !profileData) {
    return (
      <div className='embed-shell' style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#fff' }}>
        <p>Stream not found</p>
      </div>
    )
  }

  if (profileData?.user?.isLive && profileData?.stream && reduxReady) {
    return <PlayersGamePage meetingId={profileData.stream.meetingId} />
  }

  return (
    <div className='embed-shell' style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#fff' }}>
      <p>This streamer is currently offline</p>
    </div>
  )
}

export default EmbedPlayerPage

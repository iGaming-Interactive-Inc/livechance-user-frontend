import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { getStreamByUsername } from '../AHOriginalsGames/AtomicRouletteGame/redux/thunk/atomicRouletteGame'
import { setActiveGameId, setStreamProfile } from '../AHOriginalsGames/AtomicRouletteGame/redux/slices/atomicRouletteGame.slice'
import StreamerGamePage from '../AHOriginalsGames/AtomicRouletteGame/pages/StreamerGamePage'
import PlayersGamePage from '../AHOriginalsGames/AtomicRouletteGame/pages/PlayersGamePage'
import './UserProfilePage.scss'

const UserProfilePage = () => {
  const { username } = useParams()
  const dispatch = useDispatch()
  const { user: currentUser } = useSelector((state) => state.user)
  const [profileData, setProfileData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reduxReady, setReduxReady] = useState(false)

  useEffect(() => {
    if (!username) return

    setLoading(true)
    setReduxReady(false)
    dispatch(getStreamByUsername(username))
      .unwrap()
      .then((data) => {
        setProfileData(data)

        if (data?.user?.isLive && data?.stream) {
          dispatch(setActiveGameId(data.stream.activeGameId))
          dispatch(setStreamProfile(data))
          setReduxReady(true)
        }

        setLoading(false)
      })
      .catch((err) => {
        setError(err)
        setLoading(false)
      })
  }, [username, dispatch])

  if (loading) {
    return (
      <section className='user-profile-page'>
        <div className='user-profile-page__loading'>
          <div className='user-profile-page__spinner' />
        </div>
      </section>
    )
  }

  if (error || !profileData) {
    return (
      <section className='user-profile-page'>
        <div className='user-profile-page__card'>
          <div className='user-profile-page__avatar'>
            <img src='/assets/images/stock-images/livechance-fallback.png' alt='User not found' />
          </div>
          <h2 className='user-profile-page__username'>User not found</h2>
          <p className='user-profile-page__status user-profile-page__status--offline'>
            This user does not exist
          </p>
        </div>
      </section>
    )
  }

  // If live and Redux is ready, render game page inline
  if (profileData?.user?.isLive && profileData?.stream && reduxReady) {
    const isHost = currentUser?.id === profileData.user.id
    if (isHost) {
      return <StreamerGamePage />
    }
    return <PlayersGamePage />
  }

  // If not live, show offline profile card
  return (
    <section className='user-profile-page'>
      <div className='user-profile-page__card'>
        <div className='user-profile-page__avatar'>
          <img
            src={profileData.user.profileImageUrl || '/assets/images/stock-images/livechance-fallback.png'}
            alt={profileData.user.userName}
          />
        </div>
        <h2 className='user-profile-page__username'>
          {profileData.user.userName}
        </h2>
        <p className='user-profile-page__status user-profile-page__status--offline'>
          Currently offline
        </p>
      </div>
    </section>
  )
}

export default UserProfilePage

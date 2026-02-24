import { useEffect, useState } from 'react'
import { useParams, useHistory } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { getStreamByUsername } from '../AHOriginalsGames/AtomicRouletteGame/redux/thunk/atomicRouletteGame'
import { setActiveGameId, setStreamProfile } from '../AHOriginalsGames/AtomicRouletteGame/redux/slices/atomicRouletteGame.slice'
import { ROUTE_PATHS } from '../../utils/constants'
import './UserProfilePage.scss'

const UserProfilePage = () => {
  const { username } = useParams()
  const history = useHistory()
  const dispatch = useDispatch()
  const { user: currentUser } = useSelector((state) => state.user)
  const [profileData, setProfileData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!username) return

    setLoading(true)
    dispatch(getStreamByUsername(username))
      .unwrap()
      .then((data) => {
        setProfileData(data)
        setLoading(false)

        if (data?.user?.isLive && data?.stream) {
          // Set activeGameId in Redux so game pages know the state
          // Wait for both dispatches to settle before navigating
          Promise.all([
            dispatch(setActiveGameId(data.stream.activeGameId)),
            dispatch(setStreamProfile(data))
          ]).then(() => {
            const isHost = currentUser?.id === data.user.id
            const streamId = data.stream.meetingId
            const hostId = data.user.id

            if (isHost) {
              history.replace(
                ROUTE_PATHS.HOST_LOBBY_GAME
                  .replace(':hostId', hostId)
                  .replace(':streamId', streamId)
              )
            } else {
              history.replace(
                ROUTE_PATHS.PLAYER_LOBBY_GAME
                  .replace(':hostId', hostId)
                  .replace(':streamId', streamId)
              )
            }
          })
        }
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

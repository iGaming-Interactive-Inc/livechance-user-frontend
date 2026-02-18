import { useEffect, useState } from 'react'
import { ChipsIcon, ChipWithGlowIcon, LiveCashWithGlowIcon, NoteIcon } from '../../icons'
import './lobbywin.scss'
import { useDispatch, useSelector } from 'react-redux'
// import { getLeaderboardData } from '../../redux-store/redux/thunk/Games/crashGame'
import { getLeaderboardByGame } from '../../redux-store/redux/thunk/game'
import useLeaderboardSocketNameSpace from '../../socket-resources/hooks/useLeaderboardNamespace'
import { updateLeaderboard } from '../../redux-store/redux-slices/games'

// const players = Array(12).fill({
//   name: 'Rohit',
//   amount: 50,
//   img: '/assets/images/glow-roulette.svg'
// })

const LobbyWin = ({ gameId }) => {
  const [activeTab, setActiveTab] = useState('Wins')
  const dispatch = useDispatch()
  // Getting currency type to fetch data accordingly
  const [currencyType, setActiveCurrencyType] = useState(1)
  const { listenLeaderboardUpdate } = useLeaderboardSocketNameSpace({ gameId })

  useEffect(() => {
    dispatch(getLeaderboardByGame({ gameId: gameId }))
    const interval = setInterval(() => {
      dispatch(getLeaderboardByGame({ gameId: gameId }))
    }, 60000)
    return () => clearInterval(interval)
  }, [dispatch])

  useEffect(() => {
    const unsubscribe = listenLeaderboardUpdate((updatedLeaderboardData) => {
      dispatch(updateLeaderboard(updatedLeaderboardData))
    })
    return () => unsubscribe && unsubscribe()
  }, [listenLeaderboardUpdate, dispatch])

  const leaderBoardDataByGame = useSelector(state => state.games.gameLeaderboard || {})

  const currentUserId = useSelector(state => state.user?.user?.id)

  const players =
    currencyType === 1
      ? leaderBoardDataByGame.currency1 || []
      : leaderBoardDataByGame.currency2 || []

  const filteredPlayers =
    activeTab === 'Me' && currentUserId
      ? players.filter((p) => p.userId === currentUserId)
      : players

  return (
    <>
      <section className='lobby-wins-wrapper'>
        <div className='d-flex justify-content-between align-items-center'>
          <h3 className='mb-3'>
            <img
              src='/assets/images/live-wins.svg'
              alt='live-wins'
              className='me-2'
            />
            Lobby Wins
          </h3>

          {/* Currency tab */}
          <div className='currency-tab'>
            <ul className='d-flex justify-content-center list-unstyled'>
              <li
                className={currencyType === 2 ? 'active' : ''}
                onClick={() => setActiveCurrencyType(2)}
              >
                <span className='icon-bg'>
                  <ChipsIcon />
                </span>
              </li>
              <li
                className={currencyType === 1 ? 'active' : ''}
                onClick={() => setActiveCurrencyType(1)}
              >
                <span className='icon-bg2'>
                  <NoteIcon />
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Tabs (Me / Wins) */}
        <div className='d-flex justify-content-center gap-3 tabs-container'>
          {['Me', 'Wins'].map((tab) => (
            <button
              key={tab}
              className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Leaderboard Data */}
        <div className='data-list'>
          {filteredPlayers.length > 0
            ? (
              <ul className='list-unstyled m-0'>
                {filteredPlayers.map((player, index) => (
                  <li
                    key={player.id || index}
                    className='d-flex justify-content-between align-items-center'
                  >
                    {/* Username */}
                    <p className='m-0'>{player.userName}</p>

                    {/* Winning amount + currency icon */}
                    <p className='m-0 d-flex align-items-center'>
                      {currencyType === 1
                        ? (
                          <LiveCashWithGlowIcon
                            style={{
                              width: '1.5rem',
                              minWidth: '1.5rem',
                              height: '1.5rem',
                              minHeight: '1.5rem'
                            }}
                          />
                          )
                        : (
                          <ChipWithGlowIcon
                            style={{
                              width: '1.5rem',
                              minWidth: '1.5rem',
                              height: '1.5rem',
                              minHeight: '1.5rem'
                            }}
                          />
                          )}
                      {player.winningAmount}
                    </p>
                  </li>
                ))}
              </ul>
              )
            : (
              <p className='text-center mt-3'>
                {activeTab === 'Me'
                  ? 'No recent wins yet '
                  : 'No leaderboard data available.'}
              </p>
              )}
        </div>
      </section>
    </>
  )
}

export default LobbyWin

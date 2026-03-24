import { useEffect, useState, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { ZegoExpressEngine } from 'zego-express-engine-webrtc'
import StreamCard from '../../pages/AHOriginalsGames/AtomicRouletteGame/pages/LobbyListingForStreams/components/StreamCard/StreamCard'
import { CommonInput } from '../../components/CustomInput'
import CustomSelect from '../../components/CustomSelect'
import { getAtomicRouletteLobbyListing, fetchZegoCloudToken } from '../../pages/AHOriginalsGames/AtomicRouletteGame/redux/thunk/atomicRouletteGame'
import { fetchGuestZegoToken } from '../redux/embed.thunks'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { DEFAULT_SORTING_FILTERS } from '../../pages/AHOriginalsGames/AtomicRouletteGame/utils/constants'
import useEmbedNavigationGuard from '../hooks/useEmbedNavigationGuard'

const EmbedLobbyPage = () => {
  const history = useHistory()
  const dispatch = useDispatch()
  const { atomicRouletteRunningRounds } = useSelector((state) => state.atomicRouletteGame)

  const [sortBy, setSortBy] = useState('atoz')
  const [search, setSearch] = useState('')

  useEmbedNavigationGuard()

  const handleSortChange = (value) => {
    setSortBy(value)
  }

  const handleSearchChange = (e) => {
    const value = e?.target?.value || ''
    setSearch(value)
  }

  const specials = useMemo(() => atomicRouletteRunningRounds?.data?.liveChanceSpecial || [], [atomicRouletteRunningRounds])
  const lobby = useMemo(() => atomicRouletteRunningRounds?.data?.lobbyListing || [], [atomicRouletteRunningRounds])

  const applyFilterAndSort = (list) => {
    let result = [...list]

    if (search) {
      const lowerSearch = search.toLowerCase()
      result = result.filter(item =>
        item.name?.toLowerCase().includes(lowerSearch) ||
        (item.user?.userName || '').toLowerCase().includes(lowerSearch)
      )
    }

    const sortValue = sortBy?.value || sortBy
    switch (sortValue) {
      case 'atoz':
        result.sort((a, b) => (a.name || '').localeCompare(b.name || ''))
        break
      case 'ztoa':
        result.sort((a, b) => (b.name || '').localeCompare(a.name || ''))
        break
      case 'gtox': {
        const rank = { G: 1, R: 2, '\u221E': 3, X: 3 }
        result.sort((a, b) => (rank[a.rating?.ratings] || 0) - (rank[b.rating?.ratings] || 0))
        break
      }
      case 'xtoz': {
        const rank = { G: 1, R: 2, '\u221E': 3, X: 3 }
        result.sort((a, b) => (rank[b.rating?.ratings] || 0) - (rank[a.rating?.ratings] || 0))
        break
      }
      case 'most-popular':
        result.sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0))
        break
      default:
        break
    }
    return result
  }

  const filteredSpecials = useMemo(() => applyFilterAndSort(specials), [specials, search, sortBy])
  const filteredLobby = useMemo(() => applyFilterAndSort(lobby), [lobby, search, sortBy])

  // Navigate to embed player page instead of /@username
  const handleStreamClick = (item) => {
    const username = item?.user?.userName
    if (username) {
      history.push(`/embed/play/${username}`)
    } else {
      history.push(`/embed/play-stream/${item.meetingId}`)
    }
  }

  // Fetch lobby listing on mount and on interval
  useEffect(() => {
    const fetchLobby = () => {
      dispatch(getAtomicRouletteLobbyListing({}))
    }
    fetchLobby()
    const intervalId = setInterval(fetchLobby, 10000)
    return () => clearInterval(intervalId)
  }, [dispatch])

  const { isGuestMode, guestId } = useSelector(state => state?.embed)

  useEffect(() => {
    if (isGuestMode && guestId) {
      dispatch(fetchGuestZegoToken({ guestId }))
    } else if (getAuthToken()) {
      dispatch(fetchZegoCloudToken())
    }
  }, [dispatch, isGuestMode, guestId])

  // Initialize Zego Engine
  useEffect(() => {
    const appID = Number(process.env.REACT_APP_ZEGO_CLOUD_APP_ID)
    const server = process.env.REACT_APP_ZEGO_CLOUD_SERVER_URL
    if (appID && server && !window.zg) {
      window.zg = new ZegoExpressEngine(appID, server)
      window.zg.setLogConfig({ logLevel: 'disable' })
    }
  }, [])

  return (
    <section className='lobby-section'>
      <div className='roulette-wrapper'>
        <div className='d-flex justify-content-between align-items-center pt-4 pb-4'>
          <div>
            <h2 className='live-now p-0 m-0'>Live now</h2>
          </div>
          <button
            onClick={() => history.push('/embed/go-live')}
            style={{
              background: '#e14664',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 20px',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            Go Live
          </button>
        </div>

        <div className='filter-section'>
          <div className='position-relative search-input'>
            <CommonInput
              label='Search'
              name='text'
              searchIcon
              type='search'
              placeholder='Search lobbies'
              className='m-0'
              value={search}
              onChange={handleSearchChange}
            />
          </div>

          <div className='d-flex dropdowns gap-3'>
            <div className='sort'>
              <label className='mb-2'>Sort by</label>
              <CustomSelect
                options={DEFAULT_SORTING_FILTERS}
                placeholder='Most popular'
                value={sortBy}
                onChange={handleSortChange}
              />
            </div>
          </div>
        </div>

        {filteredSpecials && filteredSpecials.length > 0 && (
          <>
            <div>
              <h2 className='live-chance-heading'>
                <img src='/assets/images/lobby-icon-2.svg' alt='LiveChance specials' />
                LiveChance specials
              </h2>
            </div>
            <div className='d-grid card-parent'>
              {filteredSpecials.map((item, index) => (
                <StreamCard
                  key={index}
                  item={item}
                  onClick={() => handleStreamClick(item)}
                />
              ))}
            </div>
          </>
        )}

        <div>
          <h2 className='live-chance-heading'>
            <img src='/assets/images/lobby-list.svg' alt='Lobby list' />
            Lobby list
          </h2>
        </div>

        <div className='d-grid card-parent'>
          {filteredLobby && filteredLobby.map((item, index) => (
            <StreamCard
              key={index}
              item={item}
              onClick={() => handleStreamClick(item)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default EmbedLobbyPage

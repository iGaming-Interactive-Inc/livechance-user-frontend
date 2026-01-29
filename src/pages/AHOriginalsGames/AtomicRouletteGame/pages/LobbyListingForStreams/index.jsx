import { useEffect, useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { ZegoExpressEngine } from 'zego-express-engine-webrtc'
import './lobby.scss'
import StreamCard from './components/StreamCard/StreamCard'

import { CommonButton } from '../../../../../components/CustomButton'
import { CommonInput } from '../../../../../components/CustomInput'
import CustomSelect from '../../../../../components/CustomSelect'
import TimeSpin from '../../common-components/CustomTimeSpin'
import { fetchZegoCloudToken } from '../../redux/thunk/atomicRouletteGame'
import { DEFAULT_SORTING_FILTERS } from '../../utils/constants'
import { removeMp4Setting } from '../../utils/sessionStorage'

const LobbyListingForStreams = () => {
  const history = useHistory()
  const dispatch = useDispatch()
  const { t } = useTranslation('atomicRoulette')
  const { atomicRouletteRunningRounds } = useSelector((state) => state.atomicRouletteGame)

  const [sortBy, setSortBy] = useState('atoz')
  // const [ratingFilter, setRatingFilter] = useState('all')
  const [search, setSearch] = useState('')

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

    // 1. Search Filter
    if (search) {
      const lowerSearch = search.toLowerCase()
      result = result.filter(item =>
        item.name?.toLowerCase().includes(lowerSearch) ||
        (item.user?.userName || '').toLowerCase().includes(lowerSearch)
      )
    }

    // 2. Sorting
    const sortValue = sortBy?.value || sortBy
    switch (sortValue) {
      case 'atoz':
        result.sort((a, b) => (a.name || '').localeCompare(b.name || ''))
        break
      case 'ztoa':
        result.sort((a, b) => (b.name || '').localeCompare(a.name || ''))
        break
      case 'gtox': {
        const rank = { G: 1, R: 2, '∞': 3, X: 3 }
        result.sort((a, b) => (rank[a.rating?.ratings] || 0) - (rank[b.rating?.ratings] || 0))
        break
      }
      case 'xtoz': {
        const rank = { G: 1, R: 2, '∞': 3, X: 3 }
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

  // Fetch the initial lobby listing when the component mounts

  useEffect(() => {
    removeMp4Setting()
  }
  , [])

  useEffect(() => {
    dispatch(fetchZegoCloudToken())
  }
  , [])

  // Initialize Zego Engine
  useEffect(() => {
    const appID = Number(process.env.REACT_APP_ZEGO_CLOUD_APP_ID)
    const server = process.env.REACT_APP_ZEGO_CLOUD_SERVER_URL
    if (appID && server && !window.zg) {
      window.zg = new ZegoExpressEngine(appID, server)
      // Setting Log Config to disable logs from zego cloud
      window.zg.setLogConfig({ logLevel: 'disable' })
    }
  }, [])

  return (
    <section className='lobby-section'>
      <div className='roulette-wrapper'>
        <div className='d-flex justify-content-between align-content-self pt-4 pb-4'>
          <div>
            <div class='d-flex game-heading gap-2 pt-0 pb-2'>
              <p class='p-0 m-0'>{t('Atomic Roulette')}</p>
            </div>

            <h2 className='live-now p-0 m-0 '>
              {t('Live now')}
            </h2>
          </div>

          <div>
            <TimeSpin />
          </div>
        </div>

        <div className='filter-section'>
          <div className='position-relative search-input'>
            <CommonInput
              label='Search'
              name='text'
              searchIcon
              type='search'
              placeholder='Search lobbies'
              // required
              className='m-0'
              value={search}
              onChange={handleSearchChange}
            />
            {/* <input type='text' /> */}
          </div>

          <div className='d-flex dropdowns gap-3'>
            <div className='sort'>
              <label className='mb-2'>
                {t('Sort by')}
              </label>
              <CustomSelect
                options={DEFAULT_SORTING_FILTERS}
                placeholder={t('Most popular')}
                value={sortBy}
                onChange={handleSortChange}
              />
            </div>

            {/* <div className='rating-filter'> */}
            {/*  <label className='d-flex justify-content-between align-items-center mb-2'> */}
            {/*    <span> */}
            {/*      {t('Rating Filter')} */}
            {/*    </span> */}
            {/*    <span> */}
            {/*      <img src='/assets/images/info-icon.svg' alt='info-icon' /> */}
            {/*    </span> */}
            {/*  </label> */}
            {/*  <CustomSelect */}
            {/*    options={STREAM_RATINGS} */}
            {/*    placeholder='Show all' */}
            {/*    value={ratingFilter} */}
            {/*    onChange={handleRatingFilterChange} */}
            {/*  /> */}
            {/* </div> */}
          </div>
        </div>

        {filteredSpecials && filteredSpecials.length > 0 &&
          (
            <>
              <div>
                <h2 className='live-chance-heading'>
                  <img src='/assets/images/lobby-icon-2.svg' alt='LiveChance specials' />
                  {t('LiveChance specials')}
                </h2>
              </div>
              <div className=' d-grid card-parent'>
                {filteredSpecials.map((item, index) => (
                  <StreamCard
                    key={index}
                    item={item}
                    onClick={() => history.push(`/casino/game/atomic-roulette/join-stream/${item?.userId}/${item?.meetingId}`, item)}
                  />
                ))}
              </div>
            </>
          )}
        <div>
          <h2 className='live-chance-heading'>
            <img src='/assets/images/lobby-list.svg' alt='Lobby list' />
            {t('Lobby list')}
          </h2>
        </div>

        <div className='d-grid card-parent'>
          {filteredLobby && filteredLobby.map((item, index) => (
            <StreamCard
              key={index}
              item={item}
              onClick={() => history.push(`/casino/game/atomic-roulette/join-stream/${item?.userId}/${item?.meetingId}`, item)}
            />
          ))}
        </div>
        {/* Load more button when there are more streams */}
        {filteredLobby && filteredLobby?.length > 10 && (
          <div className='text-center w-100'>
            <CommonButton
              type='submit'
              label='Load More'
              variant='outline'
              className='w-25 mx-auto mt-3 mb-3'
            />
          </div>)}
      </div>
    </section>
  )
}

export default LobbyListingForStreams

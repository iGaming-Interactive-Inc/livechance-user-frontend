import moment from 'moment'
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { CloseXIcon } from '../../icons'
import { setShowNotification, setShowSideBetList } from '../../redux-store/redux-slices/settings'
import { getAnnouncements } from '../../redux-store/redux/thunk/announcement.thunk'
import { getCustomGameHighRollerTransactions, getCustomGameTransactions, getMyCustomGameTransactions } from '../../redux-store/redux/thunk/game'
import { HighlightedBetsTabs } from '../HighlightedBetsSection/constant'
import './bets.scss'
import BetsTable from './BetsTable'

const PAGE_SIZE = 20

const SideBetHistory = () => {
  const dispatch = useDispatch()
  const { t } = useTranslation('home')
  const { user: auth } = useSelector((state) => state.user)
  const { showSideBetList, showNotification } = useSelector(state => state?.settings)

  const [betsToShow, setBetsToShow] = useState(null)
  const [selectedTab, setSelectedTab] = useState('')
  // Per-tab hasMore tracking so tabs don't interfere with each other
  const [hasMoreMap, setHasMoreMap] = useState({ myBets: true, allBets: true, highRoller: true })
  // Local loading flag for pagination (avoids relying on shared Redux loading state)
  const [loadingMore, setLoadingMore] = useState(false)
  const { customGameTransactions, myCustomGameTransactions, customGameHighRollerTransactions, loading: betLoading } = useSelector(state => state.games)

  const { announcements } = useSelector(state => state.announcement)

  const topRef = useRef(null)
  // Ref to prevent duplicate in-flight fetches for the same offset
  const fetchingRef = useRef(false)

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: 'instant' })
  }

  useEffect(() => {
    scrollToTop()
  }, [announcements])

  useEffect(() => {
    if (!selectedTab) setSelectedTab(HighlightedBetsTabs[1].id)
  }, [selectedTab])

  useEffect(() => {
    if (!auth) setSelectedTab(HighlightedBetsTabs[1].id)
    else setSelectedTab(HighlightedBetsTabs[0].id)
  }, [auth?.id])

  useEffect(() => {
    if (auth && selectedTab === 'myBets') {
      if (!myCustomGameTransactions?.bets) dispatch(getMyCustomGameTransactions({ limit: PAGE_SIZE, offset: 0 }))
    }
  }, [auth?.id, selectedTab, myCustomGameTransactions?.count])

  useEffect(() => {
    if (showSideBetList) {
      if (selectedTab === 'allBets') dispatch(getCustomGameTransactions({ limit: PAGE_SIZE, offset: 0 }))
      else if (selectedTab === 'highRoller') dispatch(getCustomGameHighRollerTransactions({ limit: PAGE_SIZE, offset: 0 }))
    } else if (showNotification) {
      dispatch(
        getAnnouncements({
          startDate: moment().subtract(7, 'd').format(),
          endDate: moment().format(),
          limit: 50
        })
      )
    }
  }, [showSideBetList, selectedTab, showNotification])

  useEffect(() => {
    switch (selectedTab) {
      case 'myBets': {
        setBetsToShow(myCustomGameTransactions)
        break
      }
      case 'allBets': {
        setBetsToShow(customGameTransactions)
        break
      }
      case 'highRoller': {
        setBetsToShow(customGameHighRollerTransactions)
        break
      }
      default: setBetsToShow({ count: 0, bets: [] })
    }
  }, [selectedTab, customGameTransactions, myCustomGameTransactions, customGameHighRollerTransactions])

  const handleLoadMore = useCallback(() => {
    const hasMore = hasMoreMap[selectedTab]
    if (loadingMore || !hasMore) return
    // Prevent duplicate in-flight fetches
    if (fetchingRef.current) return
    fetchingRef.current = true

    const currentBets = betsToShow?.bets || []
    const offset = currentBets.length

    setLoadingMore(true)

    const dispatchMap = {
      myBets: getMyCustomGameTransactions,
      allBets: getCustomGameTransactions,
      highRoller: getCustomGameHighRollerTransactions
    }
    const thunk = dispatchMap[selectedTab]
    if (!thunk) {
      setLoadingMore(false)
      fetchingRef.current = false
      return
    }

    dispatch(thunk({ limit: PAGE_SIZE, offset }))
      .then((res) => {
        if (!res?.payload?.bets?.length || res.payload.bets.length < PAGE_SIZE) {
          setHasMoreMap(prev => ({ ...prev, [selectedTab]: false }))
        }
      })
      .finally(() => {
        setLoadingMore(false)
        fetchingRef.current = false
      })
  }, [selectedTab, betsToShow, loadingMore, hasMoreMap])

  const handleSideBetListClose = useCallback(() => {
    dispatch(setShowSideBetList(false))
    dispatch(setShowNotification(false))
  }, [showSideBetList, showNotification])

  return (
    <section className={`bets-section ${(showSideBetList || showNotification) ? 'open-bets' : ''}`}>
      <div className='card'>
        <div className='card-header'>
          <div className='btn-box'>
            {/* <LanguageSwitcher /> */}
            {/* <button type='button' className='btn text-btn desktop-btn'>
              <RedirectIcon />
            </button> */}
            <div>
              Betting History
            </div>
            <button type='button' className='btn text-btn desktop-btn p-0 bet-close-btn' onClick={handleSideBetListClose}>
              <CloseXIcon />
            </button>
          </div>
        </div>
        <div className='card-body'>
          <ul className='nav nav-pills mb-3' id='pills-tab' role='tablist'>
            {
              HighlightedBetsTabs?.map((tab) => (
                <li key={tab.id} className={`nav-item ${!auth && (tab.id === HighlightedBetsTabs[0].id) ? 'disabled' : ''}`} role='presentation'>
                  <button
                    className={`nav-link ${selectedTab === tab.id ? 'active' : ''
                      } ${!auth && (tab.id === HighlightedBetsTabs[0].id) ? 'disabled' : ''}`}
                    id='pills-my-bets-tab'
                    data-bs-toggle='pill'
                    data-bs-target='#pills-my-bets'
                    type='button'
                    role='tab'
                    aria-controls='pills-my-bets'
                    aria-selected='true'
                    onClick={(e) => {
                      setSelectedTab(tab.id)
                    }}
                  >
                    {t(tab.name)}
                  </button>
                </li>
              ))
            }
          </ul>

          <div className='tab-content' id='pills-tabContent'>
            {HighlightedBetsTabs.map(tab => (
              <BetsTable
                key={tab.id}
                selectedTab={selectedTab}
                currentTab={tab.id}
                betsToShow={betsToShow?.bets || []}
                initialLoading={betLoading && !(betsToShow?.bets?.length)}
                loadingMore={loadingMore}
                onLoadMore={handleLoadMore}
                hasMore={hasMoreMap[tab.id]}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default memo(SideBetHistory)

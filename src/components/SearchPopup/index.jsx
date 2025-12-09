import React, { useCallback, useEffect, useMemo, useState } from 'react'
// import { v4 as uuidv4 } from 'uuid'
import { useDispatch, useSelector } from 'react-redux'
import { setShowSearchPopup } from '../../redux-store/redux-slices/settings'
import CommonPopup from '../CommonPopup'
import { getAllCasinoPageGames } from '../../redux-store/redux/thunk/Games/casinoGame'
import { isEmpty } from 'lodash'
import { useHistory } from 'react-router-dom'
import ProvidersSearchBar from '../ProvidersSearchBar'
import ContentNotFound from '../ContentNotFound'
import AllGamesCard from '../GamesCard'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { setSelectedCasinoGame } from '../../redux-store/redux-slices/Games/casinoGame'
import Loader from '../Loader'
import { LOADER, ROUTE_PATHS, gameDefaultDetails } from '../../utils/constants'
import { PopupFilter } from '../PopupFilter'
import { getAllFavoriteGames, getRecentlyPlayedGames } from '../../redux-store/redux/thunk/game'

const SearchPopup = ({ providerId }) => {
  const dispatch = useDispatch()
  const history = useHistory()
  const isLoggedIn = getAuthToken()
  const [items, setItems] = useState()
  const [provider, setProvider] = useState('')
  const [gameName, setGameName] = useState('')
  const [selectFilter, setSelectFilter] = useState('allGames')
  const handleFilterSelection = (id) => {
    setSelectFilter(id)
  }

  const { casinoPageGamesList, casinoGamePageLoading } =
    useSelector((state) => state.casinoGame)
  const { favoriteGames, recentlyPlayedGames } =
    useSelector((state) => state.games || {})

  useEffect(() => {
    setItems(casinoPageGamesList)
  }, [casinoPageGamesList])

  const limit = 35

  const modalCloseHandler = () => {
    dispatch(setShowSearchPopup(false))
  }

  useEffect(() => {
    // For Blackjack/Roulette/Baccarat tabs, pass fixed name to API;
    // For Slots/Game Shows, pass gameCategory as 'slots' / 'live_dealers'
    const fixedCategoryName = ['blackjack', 'roulette', 'baccarat'].includes(selectFilter)
      ? selectFilter
      : null
    const fixedGameCategory = selectFilter === 'slots'
      ? 'slots'
      : (selectFilter === 'gameShows' ? 'live_dealers' : null)

    const params = {
      limit,
      offset: 0,
      providerId
    }

    if (fixedGameCategory) {
      params.gameCategory = fixedGameCategory
    } else {
      params.name = fixedCategoryName || (!isEmpty(gameName) ? gameName : null)
    }

    dispatch(getAllCasinoPageGames(params))
  }, [gameName, providerId, selectFilter])

  // Fetch Favorites and Recents in parallel once when popup opens
  useEffect(() => {
    dispatch(getAllFavoriteGames({ offset: 0, limit: 20 }))
    dispatch(getRecentlyPlayedGames({ offset: 0, limit: 20 }))
  }, [dispatch])

  const fetchMore = () => {
    const fixedCategoryName = ['blackjack', 'roulette', 'baccarat'].includes(selectFilter)
      ? selectFilter
      : null
    const fixedGameCategory = selectFilter === 'slots'
      ? 'slots'
      : (selectFilter === 'gameShows' ? 'live_dealers' : null)

    const params = {
      limit,
      offset: items?.rows?.length,
      providerId
    }

    if (fixedGameCategory) {
      params.gameCategory = fixedGameCategory
    } else {
      params.name = fixedCategoryName || (!isEmpty(gameName) ? gameName : null)
    }

    dispatch(getAllCasinoPageGames(params))
  }

  const goToPlayGamePage = useCallback(
    async (gameData) => {
      const { gameCode, hasDemo, id } = gameData
      if (isLoggedIn || (!isLoggedIn && hasDemo)) {
        dispatch(setSelectedCasinoGame(gameData))
        modalCloseHandler()
        history.push(`/casino/play-game/${id}/${gameCode}`)
      } else {
        dispatch(setShowSearchPopup(false))
      }
    },
    [isLoggedIn]
  )

  const goToPlayGamePageRecent = useCallback(
    async (gameData) => {
      const { gameCode, gameId } = gameData
      if (isLoggedIn) {
        dispatch(setSelectedCasinoGame(gameData))
        modalCloseHandler()
        history.push(`/casino/play-game/${gameId}/${gameCode}`)
      } else {
        dispatch(setShowSearchPopup(false))
      }
    },
    [isLoggedIn]
  )

  const customGamesPage = useMemo(() => ({
    crash: { path: ROUTE_PATHS.CRASH_GAME, imgUrl: '/assets/images/stock-images/CrashGame.png' },
    blackjack: { path: ROUTE_PATHS.BLACKJACK_GAME, imgUrl: '/assets/images/stock-images/BlackjackGame.png' },
    roulette: { path: ROUTE_PATHS.ROULETTE, imgUrl: '/assets/images/stock-images/RouletteGame.png' },
    dice: { path: ROUTE_PATHS.DICE_GAME, imgUrl: '/assets/images/stock-images/DiceGame.png' },
    atomicRoulette: { path: ROUTE_PATHS.ATOMIC_ROULETTE, imgUrl: '/assets/images/stock-images/atomic-roulette.png' }
  }), [])

  const normalizeGameName = (name = '') => name.replace('-game', '').toLowerCase()

  const favoriteGamesToShow = useMemo(() => {
    if (!favoriteGames) return []
    const custom = favoriteGames?.customGames?.rows || []
    const casino = favoriteGames?.casinoGames?.rows || []
    return [...custom, ...casino]
  }, [favoriteGames])

  // For Blackjack/Roulette tabs, append the originals custom game at the first position
  const itemsToRender = useMemo(() => {
    if (!items) return items
    if (selectFilter === 'blackjack' || selectFilter === 'roulette') {
      const isBlackjack = selectFilter === 'blackjack'
      const details = isBlackjack ? gameDefaultDetails[2] : gameDefaultDetails[3]
      const meta = customGamesPage[selectFilter]
      const customItem = (details && meta)
        ? { id: `custom-${selectFilter}`, image: details?.nameUrl, path: meta.path, hasDemo: true }
        : null
      return customItem ? { ...items, rows: [customItem, ...(items?.rows || [])] } : items
    }
    return items
  }, [items, selectFilter, customGamesPage])

  const recentGamesToShow = useMemo(() => {
    if (!recentlyPlayedGames?.rows?.length) return []
    // Deduplicate by gameId like RecentlyPlayed page
    const uniqueIds = [...new Set(recentlyPlayedGames.rows.map((it) => it.gameId))]
    return uniqueIds.map((id) => recentlyPlayedGames.rows.find((it) => it.gameId === id))
  }, [recentlyPlayedGames])

  return (
    <CommonPopup
      modalCloseHandler={modalCloseHandler}
      id='search_modal'
      modalBodyClasses='p-0'
      modalDialogClass='search-dilog'
      modalContentClass='search-modal'
    >
      <main className='main-section search-container'>
        <section className='custom-wrapper'>
          <div className='d-flex'>
            <div className='all-game'>
              <div className='search-modal-right-section text-white'>
                <div className='d-flex align-items-center justify-content-between mb-4'>

                  <h2 className='search-modal-heading mb-0'>Search games</h2>
                  <button
                    type='button'
                    className='esc-btn d-flex align-items-center border-0 bg-transparent'
                    style={{ opacity: '1' }}
                    onClick={modalCloseHandler}
                  >
                    <span>ESC</span>
                    <img src='/assets/images/close.svg' alt='icon close' />

                  </button>
                </div>
                <ProvidersSearchBar
                  setName={setGameName}
                  setProvider={setProvider}
                  provider={provider}
                />
                <PopupFilter
                  selectFilter={selectFilter}
                  setSelectFilter={setSelectFilter}
                  handleFilterSelection={handleFilterSelection}
                />

                <div className='showing-result-wrapper'>
                  <h4 className='modal-heading'>
                    {selectFilter === 'favorites'
                      ? 'Showing favorite games'
                      : selectFilter === 'recents'
                        ? 'Showing recent games'
                        : 'Showing all games'}
                  </h4>
                </div>
                <section className='global-casino-section pb-0'>
                  {(selectFilter !== 'favorites' && selectFilter !== 'recents') && (
                    <>
                      {casinoGamePageLoading
                        ? (
                          <div className='d-flex justify-content-center align-items-center'>
                            <div className='spinner-border text-light' role='status'>
                              <span className='sr-only'>Loading...</span>
                            </div>
                          </div>
                          )
                        : itemsToRender?.rows?.length === 0
                          ? (
                            <ContentNotFound message='No Result Found!!!' />
                            )
                          : (
                            <div className='card-group'>
                              {itemsToRender?.rows?.map((row) => {
                                const isCustom = !!row?.path
                                const key = row?.id
                                const onRedirect = isCustom
                                  ? (it) => { if (it?.path) { modalCloseHandler(); history.push(it.path) } }
                                  : goToPlayGamePage
                                return (
                                  <AllGamesCard
                                    key={key}
                                    game={isCustom ? undefined : row}
                                    item={row}
                                    onGamePlayRedirect={onRedirect}
                                    cardClasses='casino-card'
                                    isLoggedIn={isLoggedIn}
                                  />
                                )
                              })}
                            </div>
                            )}
                      {casinoPageGamesList?.count !== 0 && (
                        <button
                          className='btn secondary-btn-color load-more-btn d-flex mx-auto mt-3 '
                          disabled={
                            casinoPageGamesList?.rows?.length >=
                            casinoPageGamesList?.count
                          }
                          onClick={() => {
                            if (
                              casinoPageGamesList?.rows?.length <
                              casinoPageGamesList?.count
                            ) {
                              fetchMore()
                            }
                          }}
                        >
                          {casinoGamePageLoading
                            ? (
                              <div style={{ width: '60px' }}>
                                <Loader component={LOADER.TABLE_CELL} />
                              </div>
                              )
                            : (
                                'Load More'
                              )}
                        </button>
                      )}
                    </>
                  )}

                  {selectFilter === 'favorites' && (
                    <>
                      {favoriteGamesToShow?.length === 0 && (
                        <ContentNotFound message='No Result Found!!!' />
                      )}
                      {favoriteGamesToShow?.length > 0 && (
                        <div className='card-group'>
                          {favoriteGamesToShow.map((game) => {
                            if (game?.Game) {
                              const key = `custom-${game?.Game?.name}`
                              const norm = normalizeGameName(game?.Game?.name)
                              const img = customGamesPage[norm]?.imgUrl
                              const path = customGamesPage[norm]?.path
                              const item = { id: key, image: img, path, hasDemo: true }
                              return (
                                <AllGamesCard
                                  key={key}
                                  item={item}
                                  onGamePlayRedirect={(it) => { if (it?.path) { modalCloseHandler(); history.push(it.path) } }}
                                  cardClasses='casino-card'
                                  isLoggedIn={isLoggedIn}
                                />
                              )
                            }
                            // Casino game
                            const casinoGame = game?.CasinoGame
                            return (
                              <AllGamesCard
                                key={casinoGame?.id}
                                game={casinoGame}
                                item={casinoGame}
                                onGamePlayRedirect={goToPlayGamePage}
                                cardClasses='casino-card'
                                isLoggedIn={isLoggedIn}
                              />
                            )
                          })}
                        </div>
                      )}
                    </>
                  )}

                  {selectFilter === 'recents' && (
                    <>
                      {recentGamesToShow?.length === 0 && (
                        <ContentNotFound message='No Result Found!!!' />
                      )}
                      {recentGamesToShow?.length > 0 && (
                        <div className='card-group'>
                          {recentGamesToShow.map((game) => {
                            if (game?.type === 'custom') {
                              const key = `recent-custom-${game?.gameId}`
                              const img = customGamesPage[game?.gameName]?.imgUrl
                              const path = customGamesPage[game?.gameName]?.path
                              const item = { id: key, image: img, path, hasDemo: true }
                              return (
                                <AllGamesCard
                                  key={key}
                                  item={item}
                                  onGamePlayRedirect={(it) => { if (it?.path) { modalCloseHandler(); history.push(it.path) } }}
                                  cardClasses='casino-card'
                                  isLoggedIn={isLoggedIn}
                                />
                              )
                            }
                            // Casino
                            return (
                              <AllGamesCard
                                key={`recent-casino-${game?.gameId}`}
                                item={game}
                                onGamePlayRedirect={goToPlayGamePageRecent}
                                cardClasses='casino-card'
                                isLoggedIn={isLoggedIn}
                              />
                            )
                          })}
                        </div>
                      )}
                    </>
                  )}
                </section>
              </div>
            </div>
          </div>
        </section>
      </main>
    </CommonPopup>
  )
}

export default React.memo(SearchPopup)

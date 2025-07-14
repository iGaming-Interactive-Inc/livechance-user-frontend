import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { addFavoriteGame, getAllFavoriteGames, getAllGames, removeFavoriteGame } from '../../redux-store/redux/thunk/game'

export const useAllGames = ({ navRef, tab, gameName, providerName, gameCategory = '' }) => {
  const dispatch = useDispatch()
  const history = useHistory()
  const isLoggedIn = getAuthToken()
  const [provider, setProvider] = useState(providerName || '')
  const [items, setItems] = useState(null)

  const { loading, favouriteGames, viewAllGames } = useSelector(state => state.games)
  const { user } = useSelector(state => state?.user)

  const limit = 24
  const isFavorite = gameCategory === 'favourite'

  const gameCategoryImgList = ['Baccarat', 'Bingo', 'BlackJack', 'Casino Games',
    'game-controller-round-795-svgrepo-com', 'Instant Win', 'Keno', 'Live', 'Roulette', 'Scratch', 'Shooting', 'Slot', 'Table Games', 'Video Poker', 'Virtual games', 'War']

  useEffect(() => {
    if (isLoggedIn && isFavorite) {
      window.scrollTo({ top: navRef?.current?.offsetTop - 180 })
      dispatch(getAllFavoriteGames({ data: { limit, offset: 0, name: gameName, provider } }))
    }
  }, [gameName, gameCategory])

  useEffect(() => {
    isFavorite && setItems(favouriteGames)
  }, [favouriteGames])

  // favorites ends

  useEffect(() => {
    !isFavorite && viewAllGames && setItems(viewAllGames)
  }, [viewAllGames])

  useEffect(() => {
    if (!isFavorite) {
      if (tab !== 'lobby') {
        window.scrollTo({ top: navRef?.current?.offsetTop - 180 })
        if (gameCategory) {
          fetchNewData({ name: gameName, providerName: '', type: gameCategory })
        } else { // if user changes tab for provider
          fetchNewData({ name: gameName, providerName, type: '' })
        }
      }
    }
  }, [gameName, providerName, gameCategory, tab])

  const favoriteGameHandler = (e, game) => {
    e?.stopPropagation()
    if (game?.isFavorite || isFavorite) {
      dispatch(removeFavoriteGame({ game }))
    } else {
      dispatch(addFavoriteGame({ game }))
    }
  }

  const fetchMoreFavouriteGames = () => {
    dispatch(getAllFavoriteGames({ data: { limit, offset: items?.rows?.length, provider, type: gameCategory } }))
  }

  const onGamePlayRedirect = (game) => {
    const gameName = game.name.toLowerCase().replace(/\s+/g, '-')
    history.push(`/casino/play-game/${gameName}`, game)
  }

  const fetchMore = () => {
    dispatch(getAllGames({ data: { limit, offset: items?.rows?.length, type: gameCategory, provider, userId: user?.id } }))
  }

  const fetchNewData = ({ name, providerName, type }) => {
    setProvider(providerName)
    if (isFavorite) {
      dispatch(getAllFavoriteGames({ data: { limit, offset: 0, name, providerName, userId: user?.id } }))
    } else {
      dispatch(getAllGames({ data: { limit, offset: 0, name, providerName, type, userId: user?.id } }))
    }
  }

  return {
    items,
    loading,
    isFavorite,
    isLoggedIn,
    gameCategoryImgList,
    fetchMore,
    favoriteGameHandler,
    fetchMoreFavouriteGames,
    onGamePlayRedirect
  }
}

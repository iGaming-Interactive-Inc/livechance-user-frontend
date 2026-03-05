import { createAsyncThunk } from '@reduxjs/toolkit'
import { setFavouriteGame } from '../../redux-slices/games'
import { getGamesListService, getCasinoProvidersService, getCasinoAllCategoriesService, getUsersCasinoTransactionsService, removeFavoriteGameService, addFavoriteGameService, getAllFavoriteGamesService, getCustomGameTransactionsService, getCasinoTransactionsService, getSportsBookTransactionsService, getCustomGameHighRollerTransactionsService, getMyCustomGameTransactionsService, addCustomFavouriteGameService, removeCustomFavouriteGameService, getRecentlyPlayedGamesService, getLeaderboardByGameService } from '../../../network/services/sportsBook.service'
import { launchTequityGameService } from '../../../network/services/originalGame.service'
import { getCustomGameDetailsService } from '../../../network/services/gamesetting'
import { setSelectedCasinoGame } from '../../redux-slices/Games/casinoGame'

export const getCasinoGamesList = createAsyncThunk(
  'fetch/casino-category-games',
  async ({ data }, thunkApi) => {
    try {
      const res = await getGamesListService({ ...data })
      const { categoryWiseGamesList } = thunkApi?.getState()?.games
      const updatedList = [...categoryWiseGamesList, { type: (data?.type), ...res }]
      return updatedList
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getAllGames = createAsyncThunk(
  'fetch/games-list',
  async ({ data }, thunkApi) => {
    try {
      let res = await getGamesListService({ ...data })
      if (data?.offset > 0) {
        const { viewAllGames } = thunkApi?.getState()?.games
        res = { count: res?.count, rows: [...viewAllGames?.rows, ...res?.rows] }
      }
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getCasinoProvidersList = createAsyncThunk(
  'fetch/providers-list',
  async (data, thunkApi) => {
    try {
      let res = await getCasinoProvidersService(data)
      if (data?.offset > 0) {
        const { providers } = thunkApi?.getState()?.games
        res = { count: res?.count, rows: [...providers?.rows, ...res?.rows] }
      }
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getCasinoAllCategories = createAsyncThunk(
  'fetch/all-categories-list',
  async (_, thunkApi) => {
    try {
      const res = await getCasinoAllCategoriesService()
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getUsersCasinoTransactions = createAsyncThunk(
  'fetch/users-casino-transactions',
  async (data, thunkApi) => {
    try {
      const res = await getUsersCasinoTransactionsService(data)
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getAllFavoriteGames = createAsyncThunk(
  'fetch/favourite-games-list',
  async ({ data }, thunkApi) => {
    try {
      let res = await getAllFavoriteGamesService(data)
      if (data?.offset > 0) {
        const { favoriteGames } = thunkApi?.getState()?.games
        res = { count: res?.count, rows: [...favoriteGames?.rows, ...res?.rows] }
      }
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const addFavouriteCustomGame = createAsyncThunk(
  'fetch/add-favourite-games',
  async ({ game: data }, thunkApi) => {
    try {
      const res = await addCustomFavouriteGameService(data)
      const { favoriteGames } = thunkApi?.getState()?.games
      const addFavGame = {
        ...favoriteGames,
        customGames: {
          count: favoriteGames?.customGames?.count + 1,
          rows: [
            {
              Game: {
                id: String(data.customGameId),
                name: data.name
              }
            },
            ...favoriteGames.customGames.rows
          ]
        }
      }
      thunkApi?.dispatch(setFavouriteGame(addFavGame))
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const removeFavouriteCustomGame = createAsyncThunk(
  'fetch/remove-favourite-game',
  async ({ game }, thunkApi) => {
    try {
      const res = await removeCustomFavouriteGameService({ customGameId: game?.customGameId })
      const { favoriteGames } = thunkApi?.getState()?.games
      const removeFavGame = {
        ...favoriteGames,
        customGames: {
          count: favoriteGames?.customGames?.count - 1,
          rows: favoriteGames?.customGames?.rows?.filter(ele => String(ele?.Game?.id || ele?.Game?.customGameId) !== String(game?.customGameId))
        }
      }
      thunkApi?.dispatch(setFavouriteGame(removeFavGame))
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const addFavoriteGame = createAsyncThunk(
  'fetch/add-favourite-games',
  async ({ game, gameData }, thunkApi) => {
    try {
      const res = await addFavoriteGameService({ gameId: game?.id })
      const { favoriteGames } = thunkApi?.getState()?.games
      const addFavGame = { ...favoriteGames, casinoGames: { count: favoriteGames?.casinoGames?.count + 1, rows: [{ CasinoGame: { ...gameData } }, ...favoriteGames.casinoGames.rows] } }
      thunkApi?.dispatch(setFavouriteGame(addFavGame))
      thunkApi?.dispatch(setSelectedCasinoGame({ ...gameData, isFavorite: true }))
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const removeFavoriteGame = createAsyncThunk(
  'fetch/remove-favourite-game',
  async ({ game, gameData }, thunkApi) => {
    try {
      const res = await removeFavoriteGameService({ gameId: game?.id })
      const { favoriteGames } = thunkApi?.getState()?.games
      const removeFavGame = { ...favoriteGames, casinoGames: { count: favoriteGames?.casinoGames?.count - 1, rows: favoriteGames?.casinoGames?.rows?.filter(ele => ele?.CasinoGame?.id !== game?.id) } }
      thunkApi?.dispatch(setFavouriteGame(removeFavGame))
      thunkApi?.dispatch(setSelectedCasinoGame({ ...gameData, isFavorite: false }))
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getCustomGameTransactions = createAsyncThunk(
  'fetch/custom-game-transactions',
  async (data, thunkApi) => {
    try {
      const res = await getCustomGameTransactionsService(data)
      // Infinite scroll: when offset > 0, append new bets to existing list instead of replacing
      if (data?.offset > 0) {
        const { customGameTransactions } = thunkApi?.getState()?.games
        return { bets: [...(customGameTransactions?.bets || []), ...(res?.bets || [])] }
      }
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getCustomGameHighRollerTransactions = createAsyncThunk(
  'fetch/custom-game-transactions-high-roller',
  async (data, thunkApi) => {
    try {
      const res = await getCustomGameHighRollerTransactionsService(data)
      // Infinite scroll: when offset > 0, append new high roller bets to existing list
      if (data?.offset > 0) {
        const { customGameHighRollerTransactions } = thunkApi?.getState()?.games
        return { bets: [...(customGameHighRollerTransactions?.bets || []), ...(res?.bets || [])] }
      }
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getMyCustomGameTransactions = createAsyncThunk(
  'fetch/my-custom-game-transactions',
  async (data, thunkApi) => {
    try {
      const res = await getMyCustomGameTransactionsService(data)
      // Infinite scroll: when offset > 0, append new user bets to existing list
      if (data?.offset > 0) {
        const { myCustomGameTransactions } = thunkApi?.getState()?.games
        return { bets: [...(myCustomGameTransactions?.bets || []), ...(res?.bets || [])] }
      }
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getCasinoTransactions = createAsyncThunk(
  'fetch/get-casino-transactions',
  async (data, thunkApi) => {
    try {
      const res = await getCasinoTransactionsService(data)
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getSportsBookTransactions = createAsyncThunk(
  'fetch/get-sports-book-transactions',
  async (data, thunkApi) => {
    try {
      const res = await getSportsBookTransactionsService(data)
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getCustomGameDetails = createAsyncThunk(
  'system/get-game-details',
  async (_, thunkApi) => {
    try {
      const res = await getCustomGameDetailsService()
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const getRecentlyPlayedGames = createAsyncThunk(
  'fetch/recent-played-games-list',
  async (params, thunkApi) => {
    try {
      const res = await getRecentlyPlayedGamesService(params)
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)
// Fething leaderboard from service layer of network according to game
export const getLeaderboardByGame = createAsyncThunk(
  'fetch/leaderboard-by-game',
  async (data, thunkApi) => {
    try {
      const res = await getLeaderboardByGameService(data)
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0].description)
    }
  }
)

export const launchTequityGame = createAsyncThunk(
  'game/tequity-launch',
  async (data, thunkApi) => {
    try {
      const res = await launchTequityGameService(data)
      return res
    } catch (error) {
      return thunkApi.rejectWithValue(error[0]?.description || 'Failed to launch Tequity game')
    }
  }
)

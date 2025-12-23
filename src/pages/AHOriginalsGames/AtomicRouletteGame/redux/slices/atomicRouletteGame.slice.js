import { createSlice } from '@reduxjs/toolkit'
import { getWinningBetTypes } from '../../game-helper'
import { DEFAULT_PAGE_CALLS } from '../../utils/constants'
import { checkIfUserLikedStream, getAtomicRouletteDefaultGameDetails, getAtomicRouletteDefaultGameDetailsForPlayer, getAtomicRouletteLastRoundsDetails, getAtomicRouletteLobbyListing, getLiveStreamingListing, getRoundTopWins, getUserTopBets, placedBetAtomicRouletteGame } from '../thunk/atomicRouletteGame'

const initialState = {
  placedBetData: null,
  betLock: true,
  betLoading: false,
  myRouletteBetsData: { count: 0, rows: [] },
  myRouletteBetsLoading: false,
  showWin: false,
  recentWinning: null,
  winTypesContent: null,
  netProfitLoss: 0,
  defaultSetting: null,
  liveStreamingListing: null,
  liveStreamingListingLoading: true,
  currentRouletteRound: [],
  recentRoundResults: [],
  atomicRouletteTopBets: null,
  atomicRouletteTopWins: null,
  atomicRouletteRunningRounds: [],
  likedStream: null,
  hostAllRoundDetails: null,
  defaultGameDetails: null,
  defaultPlayerGameDetails: null
}

const {
  actions: {
    setBetLockTrue,
    setBetLockFalse,
    setRouletteRoundEnd,
    appendMyBetsRoulette,
    resetNetProfitLoss,
    setDefaultSetting,
    setRecentWinnings,
    setCurrentRouletteRound,
    setAtomicRouletteRoundResults,
    resetRouletteRoundDetails,
    setLikedStream
  },
  reducer
} = createSlice({
  name: 'atomicRouletteGame',
  initialState,
  reducers: {
    setBetLockTrue: (state, action) => {
      return {
        ...state,
        betLock: true
      }
    },
    setBetLockFalse: (state, action) => {
      return {
        ...state,
        betLock: false
      }
    },
    setRouletteRoundEnd: (state, action) => {
      return {
        ...state,
        showWin: true,
        betLock: false,
        recentWinning: [state.placedBetData, ...state.recentWinning].slice(0, 4)
      }
    },
    appendMyBetsRoulette: (state, action) => {
      const { nextServerSeedHash, ...data } = state.placedBetData || { nextServerSeedHash: '', data: {} }
      if (nextServerSeedHash) {
        const myBetsDataRows = [data, ...state.myRouletteBetsData?.rows]
        if (myBetsDataRows.length > DEFAULT_PAGE_CALLS) {
          myBetsDataRows.pop()
        }
        return {
          ...state,
          myRouletteBetsData: {
            count: state.myRouletteBetsData?.count + 1,
            rows: myBetsDataRows
          }
        }
      }
      return state
    },
    resetNetProfitLoss: (state, action) => ({
      ...state,
      netProfitLoss: 0
    }),
    setDefaultSetting: (state, action) => ({
      ...state,
      defaultSetting: action.payload
    }),
    setRecentWinnings: (state, action) => {
      const recentWinning = [...state.recentWinning, action.payload]
      return {
        ...state,
        recentWinning: recentWinning
      }
    },
    setCurrentRouletteRound: (state, action) => {
      return {
        ...state,
        currentRouletteRound: action.payload
      }
    },
    setAtomicRouletteRoundResults: (state, action) => {
      return {
        ...state,
        recentRoundResults: [...state.recentRoundResults, action.payload]
      }
    },
    resetRouletteRoundDetails: (state, action) => {
      return {
        placedBetData: null,
        betLock: true,
        betLoading: false,
        myRouletteBetsData: { count: 0, rows: [] },
        myRouletteBetsLoading: false,
        showWin: false,
        recentWinning: null,
        winTypesContent: null,
        netProfitLoss: 0,
        defaultSetting: null,
        liveStreamingListing: null,
        liveStreamingListingLoading: true,
        currentRouletteRound: [],
        recentRoundResults: [],
        atomicRouletteTopBets: null,
        atomicRouletteTopWins: null,
        atomicRouletteRunningRounds: [],
        likedStream: null,
        hostAllRoundDetails: null
      }
    },
    setLikedStream: (state, action) => {
      return {
        ...state,
        likedStream: !state.likedStream
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(placedBetAtomicRouletteGame.pending, (state, action) => {
        return {
          ...state,
          showWin: false,
          betLoading: true,
          winTypesContent: null
        }
      })
      .addCase(placedBetAtomicRouletteGame.fulfilled, (state, action) => {
        const { winningNumber, betAmount, winningAmount } = action.payload || { winningNumber: 0 }

        const winTypesContent = getWinningBetTypes(winningNumber)
        const newNetGain = state.netProfitLoss + parseFloat(winningAmount) - parseFloat(betAmount)
        return {
          ...state,
          winTypesContent,
          placedBetData: action.payload,
          betLoading: false,
          netProfitLoss: newNetGain
        }
      })
      .addCase(placedBetAtomicRouletteGame.rejected, (state, action) => {
        return {
          ...state,
          betLock: false,
          betLoading: false
        }
      })
      // .addCase(getMyBetsRoulette.pending, (state, action) => {
      //   return {
      //     ...state,
      //     myRouletteBetsData: action.payload,
      //     myRouletteBetsLoading: true,
      //     betsLoading: true
      //   }
      // })
      // .addCase(getMyBetsRoulette.fulfilled, (state, action) => {
      //   return {
      //     ...state,
      //     myRouletteBetsData: action.payload,
      //     myRouletteBetsLoading: false,
      //     betsLoading: false
      //   }
      // })
      // .addCase(getMyBetsRoulette.rejected, (state, action) => {
      //   return {
      //     ...state,
      //     myRouletteBetsLoading: false,
      //     betsLoading: false
      //   }
      // })
      .addCase(getLiveStreamingListing.pending, (state, action) => {
        return {
          ...state,
          liveStreamingListingLoading: true
        }
      })
      .addCase(getLiveStreamingListing.fulfilled, (state, action) => {
        return {
          ...state,
          liveStreamingListingLoading: false,
          liveStreamingListing: action?.payload
        }
      })
      .addCase(getLiveStreamingListing.rejected, (state, action) => {
        return {
          ...state,
          liveStreamingListingLoading: true
        }
      })
      .addCase(getUserTopBets.fulfilled, (state, action) => {
        return {
          ...state,
          atomicRouletteTopBets: action?.payload
        }
      })
      .addCase(getRoundTopWins.fulfilled, (state, action) => {
        return {
          ...state,
          atomicRouletteTopWins: action?.payload
        }
      })
      .addCase(getAtomicRouletteLobbyListing.fulfilled, (state, action) => {
        // Inject a richer, uniquely varied dummy list of 20 streams after API call is fulfilled
        const now = new Date()
        const pad = (n) => (n < 10 ? `0${n}` : `${n}`)
        const toIso = (d) =>
          `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}.000Z`

        // Ratings catalog includes an NR edge case for safe-fallback testing
        const ratingsCatalog = [
          { id: '1', ratings: 'G', description: 'General audience' },
          { id: '2', ratings: 'PG-13', description: 'Parents strongly cautioned' },
          { id: '3', ratings: 'R', description: 'Restricted' },
          { id: '0', ratings: 'NR', description: 'Not rated' }
        ]

        // Diverse values for different UI states
        const names = [
          'Lobby A',
          'Mega Roulette – Night Shift',
          'Gala Royale: High Stakes',
          'The Quick Brown 🦊',
          'Café España – Madrugada',
          'QUANTUM ENTROPY ROOM',
          'lobby-with-super-super-long-title-that-should-wrap-or-ellipsis-properly-in-cards',
          'Zen & The Art of Roulette',
          'New Year Bash 2026',
          'Alpha.Beta/Gamma Lobby',
          'Roulette: Δelta Σigma',
          'München Glückspiel',
          'Rio Carnaval 💃',
          'Tokyo 夜 ロビー',
          'Lucky Sevens 7️⃣7️⃣7️⃣',
          'VIP-Only (Invite)',
          'Beginner Friendly',
          'Speed Run 30s',
          'No Talking, Just Spins',
          'Last Call Roulette'
        ]

        const descriptions = [
          '',
          'Fast-paced table with friendly vibes.',
          'Free entry. Tips appreciated. Long session expected with multiple rounds and special events throughout the stream to test scrolling and truncation.',
          'PG-13: Occasional strong language. Viewer discretion is advised.',
          'High-roller table. Min bet applies. Expect intense gameplay and longer dwell times.',
          'Family-friendly stream. Teaching basics and strategy hints.',
          'Short session, testing layout of short descriptions.',
          'Featuring side-bets and themed music. 🎵',
          'Multilingual banter: Bienvenue, Willkommen, Добро пожаловать!',
          'Edge case: symbols !@#$%^&*()[]{};:,.<>/?`~',
          'Expect surprise giveaways and quests.',
          'Dark theme preview. High contrast visuals.',
          'Chill stream, lofi beats to spin/study to.',
          'Rapid-fire spins with minimal downtime.',
          'Test very very very very very very very long paragraph to ensure text wrapping works as intended across multiple lines and viewports.',
          'Curated for newcomers: walkthroughs and Q&A.',
          'Tournament warm-up lobby.',
          'Private watch party. Limited seats.',
          'Studio set with multiple camera angles.',
          'Last spins before maintenance window.'
        ]

        const userNames = [
          'alice',
          'BOB',
          'charlie_delta',
          '🧲 QuantumHost',
          'Señor Spin',
          'Дмитрий',
          'maria luisa',
          'DEV.TEST',
          'the-long-username-that-should-still-fit',
          '夜空',
          'Zed',
          'π-player',
          'HOST_9000',
          'Riggi & Piros',
          null,
          'itsMikeDDD',
          'FranchinoCozZz',
          'Cœur Rouge',
          'N00B_MASTER',
          'Ωmega'
        ]

        const hostNames = [
          'Host A', 'Host B', 'Host C', null, 'Ana María', 'Jürgen', 'Lee', 'Aurora', 'Noah', 'Luna',
          'Ravi', null, 'Fatima', 'Kai', 'Sofia', 'Milan', 'Theo', null, 'Ava', 'Zara'
        ]

        const imagePool = [
          '/assets/images/atomic-roulette/sample-1.jpg',
          '/assets/images/atomic-roulette/sample-2.jpg',
          null,
          '/assets/images/atomic-roulette/sample-3.png',
          null,
          '/assets/images/atomic-roulette/sample-4.jpg',
          '/assets/images/atomic-roulette/sample-5.jpg',
          null,
          '/assets/images/atomic-roulette/sample-6.png',
          '/assets/images/atomic-roulette/non-existent.jpg', // broken path edge case
          null,
          '/assets/images/atomic-roulette/sample-7.jpg',
          null,
          '/assets/images/atomic-roulette/sample-8.png',
          null,
          '/assets/images/atomic-roulette/sample-9.jpg',
          null,
          '/assets/images/atomic-roulette/sample-10.jpg',
          null,
          '/assets/images/atomic-roulette/sample-11.png'
        ]

        const streamImageUrls = [
          null,
          'https://picsum.photos/seed/roulette-2/640/360',
          null,
          'https://picsum.photos/seed/roulette-4/640/360',
          null,
          null,
          'https://picsum.photos/seed/roulette-7/640/360',
          null,
          null,
          'https://picsum.photos/seed/roulette-10/640/360',
          null,
          null,
          'https://picsum.photos/seed/roulette-13/640/360',
          null,
          null,
          'https://picsum.photos/seed/roulette-16/640/360',
          null,
          null,
          'https://picsum.photos/seed/roulette-19/640/360',
          null
        ]

        const costs = [
          0, 1, 2, 5, 10, 25, 50, 99, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 75000, 100000, 123456
        ]
        const likes = [
          0, 3, 7, 12, 17, 25, 31, 42, 50, 73, 89, 101, 150, 250, 340, 499, 777, 1200, 3400, 9999
        ]

        const dummyLobby = Array.from({ length: 20 }).map((_, i) => {
          const idx = i + 1
          const id = `${100 + idx}`
          // Deterministic 6-digit meeting id
          const meetingIdNum = ((100000 + (idx * 12345)) % 900000) + 100000
          const meetingId = `${meetingIdNum}`
          const userId = `${200 + idx}`

          // Ratings distribution: ensure all present, include one NR (last item)
          const rating = i === 19
            ? ratingsCatalog[3] // NR
            : ratingsCatalog[i % 3] // cycle G/PG-13/R

          // Staggered start times (idx minutes ago)
          const start = new Date(now.getTime() - idx * 60 * 1000)
          const maybeUpdated = i % 4 === 0 ? new Date(start.getTime() + 15 * 60 * 1000) : null

          // Booleans & media
          const isPrivate = [3, 7, 11, 15, 19].includes(i)
          // const image = imagePool[i]
          const streamImageUrl = streamImageUrls[i]

          // Optional feedbacks example for one item
          const feedbacks = i === 5
            ? [{ id: 'fb1', isLike: true, description: 'Great energy!' }]
            : []

          return {
            id,
            meetingId,
            userId,
            defaultStreamUrl: null,
            isLiveStreamActive: true,
            name: names[i],
            startTime: toIso(start),
            endTime: null,
            description: descriptions[i],
            hostName: hostNames[i],
            costToEnter: costs[i],
            streamImageUrl,
            ratingId: rating.id,
            likeCount: likes[i],
            createdAt: toIso(start),
            updatedAt: maybeUpdated ? toIso(maybeUpdated) : null,
            rating: { ratings: rating.ratings, description: rating.description },
            feedbacks,
            isPrivate,
            // Optional fields referenced in UI (safe fallbacks exist)
            user: userNames[i] ? { userName: userNames[i] } : {},
            // image
          }
        })

        // Normalize payload to keep existing shape used across the app
        const incoming = action?.payload || {}
        const normalized = incoming?.data && typeof incoming.data === 'object'
          ? {
              ...incoming,
              data: {
                ...(incoming.data || {}),
                lobbyListing: dummyLobby,
                liveChanceSpecial: (incoming.data && incoming.data.liveChanceSpecial) || []
              }
            }
          : {
              data: {
                lobbyListing: dummyLobby,
                liveChanceSpecial: incoming?.liveChanceSpecial || []
              }
            }

        return {
          ...state,
          atomicRouletteRunningRounds: normalized
        }
      })
      .addCase(checkIfUserLikedStream.fulfilled, (state, action) => {
        return {
          ...state,
          likedStream: action?.payload?.data?.isLike
        }
      })
      .addCase(getAtomicRouletteLastRoundsDetails.fulfilled, (state, action) => {
        return {
          ...state,
          hostAllRoundDetails: action?.payload
        }
      })
      .addCase(getAtomicRouletteDefaultGameDetails.fulfilled, (state, action) => {
        return {
          ...state,
          defaultGameDetails: action?.payload?.AtomicRouletteBetSettings
        }
      })
      .addCase(getAtomicRouletteDefaultGameDetailsForPlayer.fulfilled, (state, action) => {
        return {
          ...state,
          defaultPlayerGameDetails: action?.payload
        }
      })
  }
})

export {
  appendMyBetsRoulette,
  resetNetProfitLoss, resetRouletteRoundDetails, setAtomicRouletteRoundResults, setBetLockFalse, setBetLockTrue, setCurrentRouletteRound, setDefaultSetting, setLikedStream, setRecentWinnings, setRouletteRoundEnd
}

export default reducer

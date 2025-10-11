import { ATOMIC_ROULETTE, BONUS, LIVE_CHAT, SYSTEM, WALLET } from '../namespaces/index'

export const WALLET_USER_WALLET_BALANCE = `${WALLET}/userWalletBalance`
export const BONUS_USER_BONUS_AMOUNT = `${BONUS}/userBonusAmount`
export const SYSTEM_GAME_SETTINGS_UPDATE = `${SYSTEM}/gameSettings`

// Atomic roulette constants
export const AR_ROUND_STARTED = `${ATOMIC_ROULETTE}/roundStarted`
export const AR_WAITING_TIMER = `${ATOMIC_ROULETTE}/waitingTimer`
export const AR_ROUND_RESULT = `${ATOMIC_ROULETTE}/roundResult`
export const AR_ROUND_STOPPED = `${ATOMIC_ROULETTE}/roundStopped`
export const AR_ROUND_PLACED_BETS = `${ATOMIC_ROULETTE}/placedBets`
export const AR_ROUND_HOST_PLACED_BETS = `${ATOMIC_ROULETTE}/hostPlacedBets`
export const AR_CURRENT_HOST_PLACED_BETS = `${ATOMIC_ROULETTE}/hostCurrentPlacedBets`
export const AR_CURRENT_HOST_STREAM_ENDED = `${ATOMIC_ROULETTE}/streamEnded`

// Live Chat constants
export const VIEW_LIVE_CHATS = `${LIVE_CHAT}/viewLiveChats`

// LEADERBOARD constants
export const LEADERBOARD_VIEW = `${SYSTEM}/leaderboardByGame`

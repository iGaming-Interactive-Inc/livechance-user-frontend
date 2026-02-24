import { ATOMIC_ROULETTE, LIVE_CHAT } from '../../../../../socket-resources/namespaces'

// Atomic roulette constants
export const AR_ROUND_STARTED = `${ATOMIC_ROULETTE}/roundStarted`
export const AR_WAITING_TIMER = `${ATOMIC_ROULETTE}/waitingTimer`
export const AR_ROUND_RESULT = `${ATOMIC_ROULETTE}/roundResult`
export const AR_ROUND_STOPPED = `${ATOMIC_ROULETTE}/roundStopped`
export const AR_ROUND_PLACED_BETS = `${ATOMIC_ROULETTE}/placedBets`
export const AR_ROUND_HOST_PLACED_BETS = `${ATOMIC_ROULETTE}/hostPlacedBets`
export const AR_CURRENT_HOST_PLACED_BETS = `${ATOMIC_ROULETTE}/hostCurrentPlacedBets`
export const AR_CURRENT_HOST_STREAM_ENDED = `${ATOMIC_ROULETTE}/streamEnded`
export const AR_HOST_CURRENT_PLACED_BETS = `${ATOMIC_ROULETTE}/hostCurrentPlacedBets`
export const AR_GAME_SELECTED = `${ATOMIC_ROULETTE}/gameSelected`
export const AR_GAME_DESELECTED = `${ATOMIC_ROULETTE}/gameDeselected`

// Live Chat constants
export const VIEW_LIVE_CHATS = `${LIVE_CHAT}/viewLiveChats`
export const SEND_LIVE_CHAT = `${LIVE_CHAT}/sendLiveChat`

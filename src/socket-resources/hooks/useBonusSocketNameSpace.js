import { BONUS_USER_BONUS_AMOUNT } from '../event-constants/common-events'
import { io } from 'socket.io-client'
// import customParser from 'socket.io-msgpack-parser'

const useBonusSocketNameSpace = () => {
  const listenUserBonus = (cb, authToken) => {
    const bonusSocketInstance = io(`${process.env.REACT_APP_BACKEND_URL_WS}/bonus`, {
    // parser: customParser,
      transport: ['websocket'],
      reconnectionAttempts: 2,
      auth: {
        authorization: `Bearer ${authToken}`
      }
    })
    if (cb) {
      bonusSocketInstance.on(BONUS_USER_BONUS_AMOUNT, cb)
    }
    return () => {
      bonusSocketInstance.off(BONUS_USER_BONUS_AMOUNT, cb)
    }
  }

  return listenUserBonus
}

export default useBonusSocketNameSpace

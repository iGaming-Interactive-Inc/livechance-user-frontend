import { useEffect } from 'react'
import { Manager } from 'socket.io-client'
import { BONUS } from '../namespaces'
import { BONUS_USER_BONUS_AMOUNT } from '../event-constants/common-events'

let wcSocketInstance

const useWcBonusSocketNameSpace = ({ authToken }) => {
  useEffect(() => {
    wcSocketInstance = new Manager(`${process.env.REACT_APP_BACKEND_URL_WS}`,
      {
        reconnectionDelayMax: 10000,
      }).socket(`${BONUS}`, {
        auth: {
          authorization: `Bearer ${authToken}`
        }
      })
  }, [authToken])

  const listenWcBonusSocket = (cb) => {
    if (cb) {
      wcSocketInstance?.on(BONUS_USER_BONUS_AMOUNT, cb)
    }
    return () => {
      wcSocketInstance.off(BONUS_USER_BONUS_AMOUNT, cb)
    }
  }

  return {
    listenWcBonusSocket,
  }
}

export default useWcBonusSocketNameSpace

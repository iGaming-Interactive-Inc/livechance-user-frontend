import { WALLET_USER_WALLET_BALANCE } from '../event-constants/common-events'
import { io } from 'socket.io-client'
// import customParser from 'socket.io-msgpack-parser'

const useWalletSocketNameSpace = () => {
  const listenUserWallet = (cb, authToken) => {
    const walletSocketInstance = io(`${process.env.REACT_APP_BACKEND_URL_WS}/wallet`, {
    // parser: customParser,
      transport: ['websocket'],
      reconnectionAttempts: 2,
      auth: {
        authorization: `Bearer ${authToken}`
      }
    })
    if (cb) {
      walletSocketInstance.on(WALLET_USER_WALLET_BALANCE, cb)
    }
    return () => {
      walletSocketInstance.off(WALLET_USER_WALLET_BALANCE, cb)
    }
  }

  return listenUserWallet
}

export default useWalletSocketNameSpace

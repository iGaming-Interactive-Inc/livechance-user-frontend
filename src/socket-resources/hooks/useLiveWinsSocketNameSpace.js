import { io } from 'socket.io-client'
// import { LIVE_WINS_MAIN_PAGE } from '../namespaces'

const useLiveWinsSocketNameSpace = () => {
  const listenLiveWinsMainPage = (cb) => {
    const liveWinsSocketInstance = io(`${process.env.REACT_APP_BACKEND_URL_WS}/live-wins`, {
      transport: ['websocket'],
      reconnectionAttempts: 2
    })
    if (cb) {
      liveWinsSocketInstance.on('/viewLiveWin', cb)
    }
    return () => {
      liveWinsSocketInstance.off('/viewLiveWin', cb)
    }
  }

  return listenLiveWinsMainPage
}

export default useLiveWinsSocketNameSpace

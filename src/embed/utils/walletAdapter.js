import PostMessageBridge from './postMessageBridge'

class IframeWalletAdapter {
  constructor () {
    this.bridge = null
    this.lastBalance = null
  }

  initialize () {
    this.bridge = PostMessageBridge.getInstance()
  }

  notifyBalanceUpdate (balance) {
    if (!this.bridge) return
    if (balance === this.lastBalance) return
    this.lastBalance = balance
    this.bridge.send('BALANCE_UPDATE', { balance })
  }

  notifySessionEnd (finalBalance) {
    if (!this.bridge) return
    this.bridge.send('SESSION_END', { finalBalance })
  }
}

let instance = null

export const getWalletAdapter = () => {
  if (!instance) {
    instance = new IframeWalletAdapter()
  }
  return instance
}

export default IframeWalletAdapter

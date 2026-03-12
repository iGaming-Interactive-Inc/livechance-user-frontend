const LC_PREFIX = 'LC:'
const VERSION = '1.0'

let instance = null

class PostMessageBridge {
  constructor () {
    this.handlers = new Map()
    this.allowedOrigins = []
    this.sessionId = null
    this._onMessage = this._onMessage.bind(this)
  }

  static getInstance () {
    if (!instance) {
      instance = new PostMessageBridge()
    }
    return instance
  }

  start (allowedOrigins = ['*'], sessionId = null) {
    this.allowedOrigins = allowedOrigins
    this.sessionId = sessionId || this._generateSessionId()
    window.addEventListener('message', this._onMessage)
    this.send('READY', { version: VERSION })
    return this.sessionId
  }

  stop () {
    window.removeEventListener('message', this._onMessage)
    this.handlers.clear()
    this.sessionId = null
  }

  on (type, handler) {
    if (!this.handlers.has(type)) {
      this.handlers.set(type, new Set())
    }
    this.handlers.get(type).add(handler)
    return () => this.handlers.get(type)?.delete(handler)
  }

  send (type, payload = {}) {
    if (window.self === window.top) return

    const message = {
      type: `${LC_PREFIX}${type}`,
      version: VERSION,
      sessionId: this.sessionId,
      timestamp: Date.now(),
      payload
    }

    const targetOrigin = this.allowedOrigins.includes('*')
      ? '*'
      : this.allowedOrigins[0] || '*'

    window.parent.postMessage(message, targetOrigin)
  }

  _onMessage (event) {
    if (!this._isAllowedOrigin(event.origin)) return

    const data = event.data
    if (!data?.type || !data.type.startsWith(LC_PREFIX)) return

    const type = data.type.replace(LC_PREFIX, '')

    if (type === 'PING') {
      this.send('PONG', { timestamp: Date.now() })
      return
    }

    const handlers = this.handlers.get(type)
    if (handlers) {
      handlers.forEach(handler => handler(data.payload, event))
    }
  }

  _isAllowedOrigin (origin) {
    if (this.allowedOrigins.includes('*')) return true
    return this.allowedOrigins.includes(origin)
  }

  _generateSessionId () {
    return `embed_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }
}

export default PostMessageBridge

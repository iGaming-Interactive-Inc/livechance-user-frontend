class LoginState {
  constructor () {
    this.user = {
      token: null,
      user: null
    }
  }

  saveSession (userInfo) {
    const { accessToken } = userInfo
    const token = accessToken || this.user.token
    this.user = {
      token
    }
    localStorage.setItem('user', JSON.stringify(this.user))
  }

  clearSession () {
    this.user = null
    sessionStorage.removeItem('user')
    localStorage.removeItem('user')
    sessionStorage.removeItem('bet_history')
    sessionStorage.removeItem('selectedWallet')
  }

  get userSession () {
    const user = JSON.parse(localStorage.getItem('user'))
    if (user) this.user = user
    else this.user = JSON.parse(sessionStorage.getItem('user'))
    return this.user
  }
}

export default new LoginState()

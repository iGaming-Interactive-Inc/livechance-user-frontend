export const debounce = (func, wait) => {
  let timeout
  return function () {
    const context = this
    const args = arguments
    const later = function () {
      timeout = null
      func.apply(context, args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

export const MAX_AUTO_BET_LIMIT_WITHOUT_INPUT = 50

export const gameName = 'dice'

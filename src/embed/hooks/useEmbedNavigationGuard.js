import { useEffect } from 'react'
import { useHistory } from 'react-router-dom'

const EMBED_REDIRECT_MAP = {
  '/': '/embed/streams',
  '/login': '/embed/streams',
  '/signUp': '/embed/streams',
  '/casino/game/atomic-roulette/lobby-streams-list': '/embed/streams',
  '/casino/game/atomic-roulette/start-stream': '/embed/go-live'
}

const useEmbedNavigationGuard = () => {
  const history = useHistory()

  useEffect(() => {
    const unlisten = history.listen((location) => {
      const path = location.pathname

      if (path.startsWith('/embed/')) return

      const redirect = EMBED_REDIRECT_MAP[path]
      if (redirect) {
        history.replace(redirect)
        return
      }

      // Catch /@username navigations from reused components
      if (path.startsWith('/@')) {
        const username = path.slice(2)
        history.replace(`/embed/play/${username}`)
        return
      }

      // Fallback: redirect any non-embed navigation back to embed lobby
      history.replace('/embed/streams')
    })

    return unlisten
  }, [history])
}

export default useEmbedNavigationGuard

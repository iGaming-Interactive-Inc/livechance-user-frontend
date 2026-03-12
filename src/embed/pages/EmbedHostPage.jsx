import { useParams } from 'react-router-dom'

import StreamerGamePage from '../../pages/AHOriginalsGames/AtomicRouletteGame/pages/StreamerGamePage'
import useEmbedNavigationGuard from '../hooks/useEmbedNavigationGuard'

const EmbedHostPage = () => {
  const { meetingId } = useParams()
  useEmbedNavigationGuard()
  return <StreamerGamePage meetingId={meetingId} />
}

export default EmbedHostPage

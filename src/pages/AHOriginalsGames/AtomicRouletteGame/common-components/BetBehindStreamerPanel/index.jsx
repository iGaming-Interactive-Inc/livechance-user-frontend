import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { betBehindDeselectGame } from '../../redux/thunk/betBehind'
import './BetBehindStreamerPanel.scss'

/**
 * Streamer-side panel for bet-behind casino games.
 * Renders the Tequity game iframe + viewer count + end game button.
 * Screen sharing is handled automatically by useLiveStreamingHook
 * when a casino game is active — no manual share button needed.
 *
 * @param {Object} props
 * @param {string} props.meetingId - The live stream meeting ID
 * @param {Object} props.iframeRef - React ref to attach to the game iframe (used for CropTarget)
 */
const BetBehindStreamerPanel = ({ meetingId, iframeRef }) => {
  const { t } = useTranslation('atomicRoulette')
  const dispatch = useDispatch()
  const { launchData, activeViewerCount, casinoGame, loading, error } = useSelector((state) => state.betBehind)

  const handleEndGame = () => {
    if (loading) return
    dispatch(betBehindDeselectGame({ meetingId }))
  }

  return (
    <div className='bet-behind-streamer-panel'>
      <div className='bet-behind-streamer-panel__header'>
        <div className='bet-behind-streamer-panel__info'>
          <span className='bet-behind-streamer-panel__game-name'>
            {casinoGame?.gameCode ? t(casinoGame.gameCode) : t('Casino Game')}
          </span>
          <span className='bet-behind-streamer-panel__viewers'>
            {activeViewerCount} {t('viewer(s) riding')}
          </span>
        </div>
        <div className='bet-behind-streamer-panel__controls'>
          {error && <span className='bet-behind-streamer-panel__error'>{t('Bets still in play — wait for round to settle')}</span>}
          <button
            className='bet-behind-streamer-panel__btn bet-behind-streamer-panel__btn--danger'
            onClick={handleEndGame}
            disabled={loading}
          >
            {loading ? t('Ending...') : t('End Game')}
          </button>
        </div>
      </div>

      <div className='bet-behind-streamer-panel__iframe-container'>
        {launchData?.launchUrl
          ? (
            <iframe
              ref={iframeRef}
              src={launchData.launchUrl}
              title={launchData.gameName || 'Casino Game'}
              className='bet-behind-streamer-panel__iframe'
              allow='autoplay; fullscreen'
              sandbox='allow-scripts allow-same-origin allow-popups allow-forms'
            />
            )
          : (
            <div className='bet-behind-streamer-panel__loading'>
              {t('Loading game...')}
            </div>
            )}
      </div>
    </div>
  )
}

export default BetBehindStreamerPanel

import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { betBehindDeselectGame } from '../../redux/thunk/betBehind'
import './BetBehindStreamerPanel.scss'

/**
 * Just the game iframe — rendered inside GameFrameContainer in Tequity mode.
 * Kept separate from controls so the crop target only captures game content.
 *
 * @param {Object} props
 * @param {Object} props.iframeRef - React ref for the iframe element
 */
export const BetBehindGameIframe = ({ iframeRef }) => {
  const { t } = useTranslation('atomicRoulette')
  const { launchData } = useSelector((state) => state.betBehind)

  return (
    <div className='bet-behind-streamer-panel__iframe-container bet-behind-streamer-panel__iframe-container--full'>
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
  )
}

/**
 * Streamer controls shown below the game frame in Tequity mode:
 * game name, viewer count, end game button.
 *
 * @param {Object} props
 * @param {string} props.meetingId
 */
export const BetBehindStreamerControls = ({ meetingId }) => {
  const { t } = useTranslation('atomicRoulette')
  const dispatch = useDispatch()
  const { activeViewerCount, casinoGame, loading, error } = useSelector((state) => state.betBehind)

  const handleEndGame = () => {
    if (loading) return
    dispatch(betBehindDeselectGame({ meetingId }))
  }

  return (
    <div className='bet-behind-streamer-controls'>
      <div className='bet-behind-streamer-controls__info'>
        <span className='bet-behind-streamer-controls__game-name'>
          {casinoGame?.gameCode ? t(casinoGame.gameCode) : t('Casino Game')}
        </span>
        <span className='bet-behind-streamer-controls__viewers'>
          {activeViewerCount} {t('viewer(s) riding')}
        </span>
      </div>
      <div className='bet-behind-streamer-controls__actions'>
        {error && <span className='bet-behind-streamer-controls__error'>{t('Bets still in play — wait for round to settle')}</span>}
        <button
          className='bet-behind-streamer-controls__btn bet-behind-streamer-controls__btn--danger'
          onClick={handleEndGame}
          disabled={loading}
        >
          {loading ? t('Ending...') : t('End Game')}
        </button>
      </div>
    </div>
  )
}

/**
 * Combined panel (original layout) — used in Atomic Roulette mode.
 * Renders header + iframe together as one unit (unchanged from old behavior).
 *
 * @param {Object} props
 * @param {string} props.meetingId
 * @param {Object} props.iframeRef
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

import { useRef, useState, useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { betBehindDeselectGame } from '../../redux/thunk/betBehind'
import './BetBehindStreamerPanel.scss'

const IFRAME_BASE_WIDTH = 1920
const IFRAME_BASE_HEIGHT = 1080

/**
 * Streamer-side panel for bet-behind casino games.
 * Renders the Tequity game iframe + viewer count + end game button.
 * Screen sharing is handled automatically by useLiveStreamingHook
 * when a casino game is active — no manual share button needed.
 *
 * The iframe is rendered at 1920×1080 and CSS-scaled down to fit the
 * container so the game provider always sees a full desktop viewport.
 *
 * @param {Object} props
 * @param {string} props.meetingId - The live stream meeting ID
 */
const BetBehindStreamerPanel = ({ meetingId }) => {
  const { t } = useTranslation('atomicRoulette')
  const dispatch = useDispatch()
  const { launchData, activeViewerCount, casinoGame, loading, error } = useSelector((state) => state.betBehind)
  const containerRef = useRef(null)
  const [scale, setScale] = useState(1)

  const updateScale = useCallback(() => {
    const width = containerRef.current?.clientWidth
    if (width) setScale(width / IFRAME_BASE_WIDTH)
  }, [])

  useEffect(() => {
    if (!containerRef.current) return
    updateScale()
    const observer = new ResizeObserver(updateScale)
    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [updateScale])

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

      <div ref={containerRef} className='bet-behind-streamer-panel__iframe-container'>
        {launchData?.launchUrl
          ? (
            <iframe
              src={launchData.launchUrl}
              title={launchData.gameName || 'Casino Game'}
              className='bet-behind-streamer-panel__iframe'
              allow='autoplay; fullscreen'
              sandbox='allow-scripts allow-same-origin allow-popups allow-forms'
              style={{
                width: `${IFRAME_BASE_WIDTH}px`,
                height: `${IFRAME_BASE_HEIGHT}px`,
                transformOrigin: '0 0',
                transform: `scale(${scale})`
              }}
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

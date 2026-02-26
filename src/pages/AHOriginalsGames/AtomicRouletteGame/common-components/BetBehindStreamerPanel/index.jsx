import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { betBehindDeselectGame } from '../../redux/thunk/betBehind'
import './BetBehindStreamerPanel.scss'

/**
 * Streamer-side panel for bet-behind casino games.
 * Renders the Tequity game iframe + screen share toggle + viewer count + end game button.
 *
 * @param {Object} props
 * @param {string} props.meetingId - The live stream meeting ID
 * @param {Function} props.startScreenShare - Starts Zego screen share
 * @param {Function} props.stopScreenShare - Stops Zego screen share
 */
const BetBehindStreamerPanel = ({ meetingId, startScreenShare, stopScreenShare }) => {
  const { t } = useTranslation('atomicRoulette')
  const dispatch = useDispatch()
  const { launchData, activeViewerCount, casinoGame } = useSelector((state) => state.betBehind)
  const [isSharing, setIsSharing] = useState(false)

  const handleToggleScreenShare = async () => {
    if (isSharing) {
      await stopScreenShare?.()
      setIsSharing(false)
    } else {
      await startScreenShare?.()
      setIsSharing(true)
    }
  }

  const handleEndGame = () => {
    if (isSharing) {
      stopScreenShare?.()
      setIsSharing(false)
    }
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
          <button
            className={`bet-behind-streamer-panel__btn ${isSharing ? 'bet-behind-streamer-panel__btn--active' : ''}`}
            onClick={handleToggleScreenShare}
          >
            {isSharing ? t('Stop Sharing') : t('Share Screen')}
          </button>
          <button
            className='bet-behind-streamer-panel__btn bet-behind-streamer-panel__btn--danger'
            onClick={handleEndGame}
          >
            {t('End Game')}
          </button>
        </div>
      </div>

      <div className='bet-behind-streamer-panel__iframe-container'>
        {launchData?.launchUrl
          ? (
            <iframe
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

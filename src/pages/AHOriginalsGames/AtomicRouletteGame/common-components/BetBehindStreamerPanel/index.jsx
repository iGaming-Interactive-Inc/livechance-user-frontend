import { useRef, useState, useEffect, useCallback } from 'react'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import './BetBehindStreamerPanel.scss'

const IFRAME_BASE_WIDTH = 1920
const IFRAME_BASE_HEIGHT = 1080

/**
 * Streamer-side panel for bet-behind casino games.
 * Renders only the Tequity game iframe (scaled 1920×1080 → container width).
 * Game info and controls live in the controls bar below.
 */
const BetBehindStreamerPanel = () => {
  const { t } = useTranslation('atomicRoulette')
  const { launchData } = useSelector((state) => state.betBehind)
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

  return (
    <div className='bet-behind-streamer-panel'>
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

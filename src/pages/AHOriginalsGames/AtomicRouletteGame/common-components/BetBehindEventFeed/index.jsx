import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import './BetBehindEventFeed.scss'

/**
 * Scrolling event feed overlay for bet-behind. Shows recent round events:
 * - "Streamer bet $X"
 * - "3.5x WIN!" / "LOSS"
 * - Personal results
 *
 * Overlays on top of the Zego screen share video.
 */
const BetBehindEventFeed = () => {
  const { t } = useTranslation('atomicRoulette')
  const { currentRound } = useSelector((state) => state.betBehind)
  const [events, setEvents] = useState([])

  useEffect(() => {
    if (!currentRound) return

    const newEvent = {
      id: Date.now(),
      timestamp: new Date()
    }

    if (currentRound.status === 'pending') {
      newEvent.type = 'bet'
      newEvent.text = `${t('Streamer bet')} $${parseFloat(currentRound.streamerBetAmount).toFixed(2)}`
    } else if (currentRound.status === 'resolved') {
      const mult = parseFloat(currentRound.multiplier || 0)
      newEvent.type = mult > 0 ? 'win' : 'loss'
      newEvent.text = mult > 0
        ? `${mult.toFixed(2)}x ${t('WIN')}!`
        : t('LOSS')
    }

    if (newEvent.text) {
      setEvents(prev => [newEvent, ...prev].slice(0, 5))
    }
  }, [currentRound?.roundId, currentRound?.status])

  if (events.length === 0) return null

  return (
    <div className='bet-behind-event-feed'>
      {events.map((event) => (
        <div
          key={event.id}
          className={`bet-behind-event-feed__item bet-behind-event-feed__item--${event.type}`}
        >
          <span className='bet-behind-event-feed__text'>{event.text}</span>
        </div>
      ))}
    </div>
  )
}

export default BetBehindEventFeed

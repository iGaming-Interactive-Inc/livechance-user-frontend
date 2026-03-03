import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import './BetBehindEventFeed.scss'

const BetBehindEventFeed = () => {
  const { currentRound } = useSelector((state) => state.betBehind)
  const [multipliers, setMultipliers] = useState([])

  useEffect(() => {
    if (!currentRound || currentRound.status !== 'resolved') return

    const mult = parseFloat(currentRound.multiplier || 0)
    const entry = {
      id: currentRound.roundId || Date.now(),
      value: mult,
      isWin: mult >= 1
    }

    setMultipliers(prev => {
      if (prev.length > 0 && prev[0].id === entry.id) return prev
      return [entry, ...prev].slice(0, 10)
    })
  }, [currentRound?.roundId, currentRound?.status])

  if (multipliers.length === 0) return null

  return (
    <div className='bet-behind-multipliers'>
      {multipliers.map((m, i) => (
        <span
          key={m.id}
          className={`bet-behind-multipliers__pill ${m.isWin ? 'bet-behind-multipliers__pill--win' : 'bet-behind-multipliers__pill--loss'} ${i === 0 ? 'bet-behind-multipliers__pill--latest' : ''}`}
        >
          {m.value.toFixed(2)}x
        </span>
      ))}
    </div>
  )
}

export default BetBehindEventFeed

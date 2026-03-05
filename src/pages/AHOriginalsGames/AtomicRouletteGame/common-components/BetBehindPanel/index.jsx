import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { betBehindOptIn, betBehindOptOut, betBehindUpdateBetAmount } from '../../redux/thunk/betBehind'
import { clearError } from '../../redux/slices/betBehind.slice'
import './BetBehindPanel.scss'

const playClick = () => {
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  const t = ctx.currentTime

  // Sharp attack noise burst
  const bufferSize = ctx.sampleRate * 0.03
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 10)
  }
  const noise = ctx.createBufferSource()
  noise.buffer = buffer

  // Bandpass to shape the click
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 4000
  filter.Q.value = 2

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.25, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.025)

  noise.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  noise.start(t)
  noise.stop(t + 0.03)
  setTimeout(() => ctx.close(), 80)
}

const ROUND_OPTIONS = [
  { label: '∞', value: null },
  { label: '5', value: 5 },
  { label: '10', value: 10 },
  { label: '25', value: 25 }
]

const BetBehindPanel = ({ meetingId, streamerId }) => {
  const { t } = useTranslation('atomicRoulette')
  const dispatch = useDispatch()
  const { isOptedIn, betAmount, currentRound, activeViewerCount, loading, error, session } = useSelector((state) => state.betBehind)
  const { selectedWallet, user } = useSelector((state) => state.user)
  const [inputAmount, setInputAmount] = useState(betAmount || 1)
  const [roundLimit, setRoundLimit] = useState(null) // null = infinite
  const isBelowMin = parseFloat(inputAmount) < 1 || !inputAmount

  const handleOptIn = () => {
    dispatch(clearError())
    dispatch(betBehindOptIn({
      streamerId,
      meetingId,
      betAmount: parseFloat(inputAmount),
      currencyId: selectedWallet?.currencyId,
      maxRounds: roundLimit
    }))
  }

  const handleOptOut = () => {
    dispatch(betBehindOptOut({ meetingId }))
  }

  const handleUpdateAmount = () => {
    if (isOptedIn && parseFloat(inputAmount) !== betAmount) {
      dispatch(betBehindUpdateBetAmount({
        meetingId,
        betAmount: parseFloat(inputAmount)
      }))
    }
  }

  const getRoundStatusText = () => {
    if (!currentRound) return t('Waiting for streamer to bet...')
    if (currentRound.status === 'pending') return t('Round in progress...')
    if (currentRound.status === 'resolved') {
      const mult = parseFloat(currentRound.multiplier || 0)
      if (mult >= 1) return `${mult.toFixed(2)}x WIN!`
      return t('LOSS')
    }
    return ''
  }

  const getPersonalResult = () => {
    if (!currentRound?.results) return null
    return currentRound.results?.find?.(r => String(r.userId) === String(user?.id))
  }

  const personalResult = getPersonalResult()

  return (
    <div className='bet-behind-panel'>
      <div className='bet-behind-panel__header'>
        <span className='bet-behind-panel__title'>{t('Bet Behind')}</span>
        <span className='bet-behind-panel__viewers'>
          {activeViewerCount} {t('riding')}
        </span>
      </div>

      <div className='bet-behind-panel__body'>
        <div className='bet-behind-panel__amount-row'>
          <label className='bet-behind-panel__label'>{t('Your Bet Amount')}</label>
          <div className='bet-behind-panel__amount-controls'>
            <div className='bet-behind-panel__input-group'>
              <input
                type='number'
                className={`bet-behind-panel__input ${isBelowMin ? 'bet-behind-panel__input--error' : ''}`}
                value={inputAmount}
                onChange={(e) => setInputAmount(e.target.value)}
                onBlur={handleUpdateAmount}
                min={1}
                step={0.01}
                disabled={loading}
              />
              <span className='bet-behind-panel__currency'>
                {selectedWallet?.currencyId === '1' ? 'SC' : 'GC'}
              </span>
            </div>
            <button
              className='bet-behind-panel__step-btn'
              onClick={() => {
                playClick()
                const next = Math.max(1, parseFloat(inputAmount || 0) - 1)
                setInputAmount(parseFloat(next.toFixed(2)))
              }}
              disabled={loading || parseFloat(inputAmount) <= 1}
              type='button'
            >
              −
            </button>
            <button
              className='bet-behind-panel__step-btn'
              onClick={() => {
                playClick()
                const next = parseFloat(inputAmount || 0) + 1
                setInputAmount(parseFloat(next.toFixed(2)))
              }}
              disabled={loading}
              type='button'
            >
              +
            </button>
          </div>
        </div>

        <div className='bet-behind-panel__rounds-row'>
          <label className='bet-behind-panel__label'>{t('Rounds')}</label>
          <div className='bet-behind-panel__rounds-options'>
            {ROUND_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                className={`bet-behind-panel__rounds-btn ${roundLimit === opt.value ? 'bet-behind-panel__rounds-btn--active' : ''}`}
                onClick={() => setRoundLimit(opt.value)}
                disabled={isOptedIn}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {isOptedIn && session?.maxRounds && (
            <span className='bet-behind-panel__rounds-remaining'>
              {Math.max(0, session.maxRounds - (session.roundsPlayed || 0))} {t('rounds left')}
            </span>
          )}
        </div>

        <button
          className={`bet-behind-panel__toggle ${isOptedIn ? 'bet-behind-panel__toggle--out' : 'bet-behind-panel__toggle--in'}`}
          onClick={isOptedIn ? handleOptOut : handleOptIn}
          disabled={loading || (!isOptedIn && isBelowMin)}
        >
          {loading ? t('...') : isOptedIn ? t("I'm Out") : t("I'm In")}
        </button>

        {error === 'insufficient_funds' && (
          <p className='bet-behind-panel__error'>{t('Insufficient funds — skipped this round')}</p>
        )}

        <div className='bet-behind-panel__status'>
          <span className={`bet-behind-panel__round-status ${currentRound?.status === 'resolved' && parseFloat(currentRound?.multiplier) >= 1 ? 'bet-behind-panel__round-status--win' : ''}`}>
            {getRoundStatusText()}
          </span>
          {personalResult && (
            <span className={`bet-behind-panel__personal ${personalResult.status === 'won' ? 'bet-behind-panel__personal--won' : 'bet-behind-panel__personal--lost'}`}>
              {personalResult.status === 'won'
                ? `+${parseFloat(personalResult.winAmount).toFixed(2)}`
                : `-${parseFloat(personalResult.betAmount).toFixed(2)}`}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default BetBehindPanel

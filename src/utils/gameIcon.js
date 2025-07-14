import { BlackJackIcon, CrashIcon, RouletteIcon, DiceIcon, AtomicRouletteIcon } from '../icons'

export const GameIconMapping = (game) => {
  if (game === 'blackjack') return <BlackJackIcon className='icon-blackjack' />
  else if (game === 'roulette') return <RouletteIcon className='icon-roulette' />
  else if (game === 'atomic_roulette') return <AtomicRouletteIcon className='icon-roulette' />
  else if (game === 'crash') return <CrashIcon className='icon-crash' />
  else if (game === 'dice') return <DiceIcon className='icon-dice' />
}

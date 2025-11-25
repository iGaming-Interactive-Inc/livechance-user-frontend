import { AtomicRouletteGameIcon, BlackjackGameIcon, CrashGameIcon, DiceGameIcon, RouletteGameIcon, SlotIcon } from '../icons'

export const GameIconMapping = (game) => {
  if (game === 'blackjack') return <BlackjackGameIcon className='icon-blackjack' />
  else if (game === 'roulette') return <RouletteGameIcon className='icon-roulette' />
  else if (game === 'atomicRoulette') return <AtomicRouletteGameIcon className='icon-atomic-roulette' />
  else if (game === 'crash') return <CrashGameIcon className='icon-crash' />
  else if (game === 'dice') return <DiceGameIcon className='icon-dice' />
  else return <SlotIcon className='icon-slot' />
}

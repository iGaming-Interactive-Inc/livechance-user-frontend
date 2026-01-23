import { AtomicRouletteGameIcon, BlackjackGameIcon, CrashGameIcon, DiceGameIcon, RouletteGameIcon, SlotIcon } from '../icons'

export const GameIconMapping = (game) => {
  const gameIdentifier = game?.toLowerCase()
  if (gameIdentifier === 'blackjack') return <BlackjackGameIcon className='icon-blackjack' />
  else if (gameIdentifier === 'roulette') return <RouletteGameIcon className='icon-roulette' />
  else if (gameIdentifier === 'atomicroulette') return <AtomicRouletteGameIcon className='icon-atomic-roulette' />
  else if (gameIdentifier === 'crash') return <CrashGameIcon className='icon-crash' />
  else if (gameIdentifier === 'dice') return <DiceGameIcon className='icon-dice' />
  else return <SlotIcon className='icon-slot' />
}

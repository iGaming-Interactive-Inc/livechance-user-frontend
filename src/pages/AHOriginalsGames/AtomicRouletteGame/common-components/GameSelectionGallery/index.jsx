import { useTranslation } from 'react-i18next'
import './GameSelectionGallery.scss'

const STREAM_GAMES = [
  {
    id: 5,
    name: 'Atomic Roulette',
    type: 'ah-original',
    image: '/assets/images/banner/AtomicRouletteGame.png',
    available: true
  },
  {
    gameCode: 'baccarat',
    name: 'Baccarat',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/BaccaratGame.png',
    available: true
  },
  {
    gameCode: 'blackjack',
    name: 'Blackjack',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/BlackjackGame.png',
    available: true
  },
  {
    gameCode: 'roulette',
    name: 'Roulette',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/RouletteGame.png',
    available: true
  },
  {
    gameCode: 'crash',
    name: 'Crash',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/CrashGame.png',
    available: true
  },
  {
    gameCode: 'dice',
    name: 'Dice',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/DiceGame.png',
    available: true
  },
  {
    gameCode: 'mines',
    name: 'Mines',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/MinesGame.png',
    available: true
  },
  {
    gameCode: 'plinko',
    name: 'Plinko',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/PlinkoGame.png',
    available: true
  },
  {
    gameCode: 'limbo',
    name: 'Limbo',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/LimboGame.png',
    available: true
  },
  {
    gameCode: 'keno',
    name: 'Keno',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/KenoGame.png',
    available: true
  },
  {
    gameCode: 'wheel',
    name: 'Wheel',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/WheelGame.png',
    available: true
  },
  {
    gameCode: 'diamonds',
    name: 'Diamonds',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/DiamondsGame.png',
    available: true
  },
  {
    gameCode: 'hilo',
    name: 'Hi-Lo',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/HiLoGame.png',
    available: true
  },
  {
    gameCode: 'videopoker',
    name: 'Video Poker',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/PokerGame.png',
    available: true
  },
  {
    gameCode: 'dragonstower',
    name: 'Dragons Tower',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/DiceGame.png',
    available: false
  },
  {
    gameCode: 'crosstheroad',
    name: 'Cross the Road',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/DiceGame.png',
    available: false
  },
  {
    gameCode: 'slider',
    name: 'Slider',
    type: 'tequity',
    provider: 'tequity',
    image: '/assets/images/banner/DiceGame.png',
    available: false
  }
]

const GameSelectionGallery = ({
  isHost,
  onSelectGame,
  meetingId,
  screenShareEnabled = false,
  onStartScreenShare,
  onStopScreenShare
}) => {
  const { t } = useTranslation('atomicRoulette')

  const isGameClickable = (game) => {
    if (!game.available) return false
    if (game.type === 'tequity' && !screenShareEnabled) return false
    return true
  }

  const handleGameClick = (game) => {
    if (!isHost || !isGameClickable(game) || !onSelectGame) return
    if (game.type === 'tequity') {
      onSelectGame({ type: 'tequity', gameCode: game.gameCode, provider: game.provider }, meetingId)
    } else {
      onSelectGame({ type: 'ah-original', gameId: game.id }, meetingId)
    }
  }

  return (
    <div className='game-selection-gallery'>
      <div className='game-selection-gallery__header'>
        <h2 className='game-selection-gallery__title'>
          {isHost ? t('Select a Game') : t('Waiting for host to select a game...')}
        </h2>
        {isHost && (
          <p className='game-selection-gallery__subtitle'>
            {t('Choose a game to play on your stream')}
          </p>
        )}
      </div>

      {isHost && (onStartScreenShare || onStopScreenShare) && (
        <div className='game-selection-gallery__screen-share'>
          {screenShareEnabled
            ? (
              <button
                className='game-selection-gallery__screen-share-btn game-selection-gallery__screen-share-btn--active'
                onClick={onStopScreenShare}
              >
                <img src='/assets/images/screen-share-active.svg' alt='' className='game-selection-gallery__screen-share-icon' onError={(e) => { e.target.style.display = 'none' }} />
                {t('Screen Sharing Active')}
              </button>
              )
            : (
              <button
                className='game-selection-gallery__screen-share-btn'
                onClick={onStartScreenShare}
              >
                <img src='/assets/images/screen-share.svg' alt='' className='game-selection-gallery__screen-share-icon' onError={(e) => { e.target.style.display = 'none' }} />
                {t('Start Screen Share')}
              </button>
              )}
        </div>
      )}

      <div className='game-selection-gallery__grid'>
        {STREAM_GAMES.map((game, index) => {
          const clickable = isGameClickable(game)
          const needsScreenShare = game.available && game.type === 'tequity' && !screenShareEnabled
          return (
            <div
              key={index}
              className={`game-selection-gallery__card ${game.available ? 'game-selection-gallery__card--available' : 'game-selection-gallery__card--coming-soon'} ${isHost && clickable ? 'game-selection-gallery__card--clickable' : ''}`}
              onClick={() => handleGameClick(game)}
              role={isHost && clickable ? 'button' : undefined}
              tabIndex={isHost && clickable ? 0 : undefined}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && isHost && clickable) handleGameClick(game)
              }}
              style={needsScreenShare && isHost ? { opacity: 0.6 } : undefined}
            >
              <div className='game-selection-gallery__card-media'>
                <img
                  src={game.image}
                  alt={game.name}
                  className='game-selection-gallery__card-img'
                />
                {!game.available && (
                  <div className='game-selection-gallery__card-overlay'>
                    <span className='game-selection-gallery__card-badge'>
                      {t('Coming Soon')}
                    </span>
                  </div>
                )}
                {needsScreenShare && isHost && (
                  <div className='game-selection-gallery__card-overlay'>
                    <span className='game-selection-gallery__card-badge' style={{ background: 'rgba(255, 152, 0, 0.85)' }}>
                      {t('Screen Share Required')}
                    </span>
                  </div>
                )}
                {clickable && isHost && (
                  <div className='game-selection-gallery__card-play-overlay'>
                    <span className='game-selection-gallery__card-play-btn'>
                      {t('Play Now')}
                    </span>
                  </div>
                )}
              </div>
              <div className='game-selection-gallery__card-body'>
                <h3 className='game-selection-gallery__card-name'>{t(game.name)}</h3>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default GameSelectionGallery

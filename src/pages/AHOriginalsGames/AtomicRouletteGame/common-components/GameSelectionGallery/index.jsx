import { useTranslation } from 'react-i18next'
import './GameSelectionGallery.scss'

const STREAM_GAMES = [
  {
    id: 5,
    name: 'Atomic Roulette',
    image: '/assets/images/banner/AtomicRouletteBanner.jpg',
    available: true
  },
  {
    id: null,
    name: 'Coming Soon',
    image: '/assets/images/stock-images/livechance-fallback.png',
    available: false
  },
  {
    id: null,
    name: 'Coming Soon',
    image: '/assets/images/stock-images/livechance-fallback.png',
    available: false
  }
]

const GameSelectionGallery = ({ isHost, onSelectGame, meetingId }) => {
  const { t } = useTranslation('atomicRoulette')

  const handleGameClick = (game) => {
    if (!isHost || !game.available || !onSelectGame) return
    onSelectGame(game.id, meetingId)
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

      <div className='game-selection-gallery__grid'>
        {STREAM_GAMES.map((game, index) => (
          <div
            key={index}
            className={`game-selection-gallery__card ${game.available ? 'game-selection-gallery__card--available' : 'game-selection-gallery__card--coming-soon'} ${isHost && game.available ? 'game-selection-gallery__card--clickable' : ''}`}
            onClick={() => handleGameClick(game)}
            role={isHost && game.available ? 'button' : undefined}
            tabIndex={isHost && game.available ? 0 : undefined}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && isHost && game.available) handleGameClick(game)
            }}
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
              {game.available && isHost && (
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
        ))}
      </div>
    </div>
  )
}

export default GameSelectionGallery

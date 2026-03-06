import { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { getGameImages } from '../../../../../redux-store/redux/thunk/gameSetting'
import { getAllCasinoGameFromProvider } from '../../../../../redux-store/redux/thunk/Games/casinoGame'
import { gameDefaultDetails } from '../../../../../utils/constants'
import './GameSelectionGallery.scss'

const FALLBACK_IMAGE = '/assets/images/stock-images/livechance-fallback.png'

const GameSelectionGallery = ({ isHost, onSelectGame, meetingId, screenShareEnabled = false }) => {
  const { t } = useTranslation('atomicRoulette')
  const dispatch = useDispatch()
  const { allGameImages } = useSelector(state => state.gameSetting)
  const { casinoGameList } = useSelector(state => state.casinoGame)

  useEffect(() => {
    if (!allGameImages?.length) dispatch(getGameImages())
    if (!casinoGameList?.rows?.length) dispatch(getAllCasinoGameFromProvider({ limit: 500, offset: 0 }))
  }, [])

  const games = useMemo(() => {
    // Tequity originals (hardcoded list)
    const tequityEntries = gameDefaultDetails
      .filter((def) => def.name !== 'atomic_roulette')
      .map((def) => {
        const imageData = allGameImages?.find(img => img.name === def.name)
        return {
          gameCode: def.name,
          name: imageData?.name || def.name,
          type: 'tequity',
          provider: 'tequity',
          image: imageData?.imageUrl || def.nameUrl || def.gameSquareIcon || FALLBACK_IMAGE,
          available: true
        }
      })

    // TODO: Enable Vegas games when bet-behind integration is stable
    // const tequityGameCodes = new Set(gameDefaultDetails.map(d => d.name))
    // const vegasEntries = (casinoGameList?.rows || [])
    //   .filter(g => g.aggregator?.name === 'Vegas Software' && !tequityGameCodes.has(g.gameCode))
    //   .map(g => ({
    //     gameCode: g.gameCode,
    //     name: g.title || g.gameName || g.gameCode,
    //     type: 'vegas',
    //     provider: 'vegas',
    //     image: g.image || FALLBACK_IMAGE,
    //     available: true
    //   }))

    return [
      {
        id: 5,
        name: 'Atomic Roulette',
        type: 'ah-original',
        image: allGameImages?.find(img => img.name === 'atomic_roulette')?.imageUrl || '/assets/images/banner/AtomicRouletteGame.png',
        available: true
      },
      ...tequityEntries
      // TODO: Enable Vegas games when bet-behind integration is stable
      // ...vegasEntries
    ]
  }, [allGameImages, casinoGameList])

  const isCasinoGame = (game) => game.type === 'tequity' || game.type === 'vegas'

  const isGameClickable = (game) => {
    if (!game.available) return false
    if (isCasinoGame(game) && !screenShareEnabled) return false
    return true
  }

  const handleGameClick = (game) => {
    if (!isHost || !isGameClickable(game) || !onSelectGame) return
    if (isCasinoGame(game)) {
      onSelectGame({ type: game.type, gameCode: game.gameCode, provider: game.provider }, meetingId)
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

      <div className='game-selection-gallery__grid'>
        {games.map((game, index) => {
          const clickable = isGameClickable(game)
          const needsScreenShare = game.available && isCasinoGame(game) && !screenShareEnabled
          return (
            <div
              key={game.gameCode || game.id || index}
              className={`game-selection-gallery__card game-selection-gallery__card--available ${isHost && clickable ? 'game-selection-gallery__card--clickable' : ''} ${needsScreenShare && isHost ? 'game-selection-gallery__card--needs-share' : ''}`}
              onClick={() => handleGameClick(game)}
              role={isHost && clickable ? 'button' : undefined}
              tabIndex={isHost && clickable ? 0 : undefined}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && isHost && clickable) handleGameClick(game)
              }}
            >
              <div className='game-selection-gallery__card-media'>
                <img
                  src={game.image}
                  alt={game.name}
                  className='game-selection-gallery__card-img'
                />
                {needsScreenShare && isHost && (
                  <div className='game-selection-gallery__card-overlay'>
                    <span className='game-selection-gallery__card-badge game-selection-gallery__card-badge--warning'>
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
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default GameSelectionGallery

import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { NavLink, useLocation } from 'react-router-dom'
import { AgeGroupIcon, AnimationIcon, BoltIcon, FireIcon, GraphIcon, InfoIcon, MaximizeIcon, MinimizeIcon, SettingIcon, StarFillIcon, StarIcon, VolumeIcon } from '../../icons'
import { addFavouriteCustomGame, removeFavouriteCustomGame } from '../../redux-store/redux/thunk/game'
import { getAllCustomFavouriteGames } from '../../redux-store/redux/thunk/Games/diceGame'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { handleLiveStatsVisibilityChange } from '../../utils/helper'
import './gameSettingsFooter.scss'
import { gameDefaultDetails } from '../../utils/constants'

const GameSettingsFooter = (props) => {
  const {
    isInstantBet,
    enableAnimation,
    setIsInsantBet,
    setEnableAnimation,
    setIsMaxBtnEnable,
    isMaxBtnEnable,
    setEnableTheatreMode,
    showAnimation,
    showInstantBet,
    setShowPlayerResult,
    showPlayerResult,
    isShowPlayerResultBtn,
    onGameVolumeChange,
    currentGameVolume,
    toggleAnimation,
    toggleInstantBet
  } = props
  const { t } = useTranslation('gameCommon')
  const [isTheatreMode, setIsTheatreMode] = useState(false) // is any dealing happening
  const dispatch = useDispatch()
  const isLoggedIn = getAuthToken()
  const location = useLocation()
  const gameName = location?.pathname?.split('/')?.[3]

  const { favoriteGames } = useSelector(state => state.games)

  const currentGameId = gameDefaultDetails?.find(game => game?.route === location?.pathname)?.id
  const isCurrentGameFav = useMemo(() =>
    favoriteGames?.customGames?.count &&
  favoriteGames?.customGames?.rows?.find(game =>
    game?.Game?.id === currentGameId),
  [favoriteGames?.customGames?.count]
  )

  useEffect(() => {
    if (isLoggedIn) {
      dispatch(getAllCustomFavouriteGames())
    }
  }, [isLoggedIn])

  const favoriteGameHandler = (e) => {
    e?.stopPropagation()
    const game = { customGameId: Number(currentGameId), name: gameName }
    if (isCurrentGameFav) {
      dispatch(removeFavouriteCustomGame({ game }))
    } else {
      dispatch(addFavouriteCustomGame({ game }))
    }
  }

  return (
    <div className='game-setting-footer'>
      <div className='row mx-0 gx-2 gx-md-3'>
        <div className='col-auto align-self-center border-end border-dark border-2'>
          <div className='grp-btn-box d-flex'>
            <div className='dropdown dropup setting-dropdown-group'>
              <button type='button' className='btn text-btn' id='settingButton' data-bs-toggle='dropdown' aria-expanded='false' data-placement='top' data-toggle='tooltip' title={t('gameFooter.titles.setting')}>
                <SettingIcon />
              </button>
              <ul className='dropdown-menu mb-4 border-0' aria-labelledby='setting_dropdown'>
                <li>
                  <div className='dropdown-item py-2 d-flex'>
                    <VolumeIcon />
                    <input
                      type='range'
                      className='volume-bar align-self-center'
                      min={0}
                      max={1}
                      step={0.1}
                      value={currentGameVolume}
                      onChange={(e) => {
                        onGameVolumeChange(e?.target?.value)
                      }}
                    />
                  </div>
                </li>
                {showInstantBet &&
                  <li>
                    <NavLink
                      activeClassName={`dropdown-item py-2 ${isInstantBet ? 'active' : ''}`} to='#' onClick={() => {
                        toggleInstantBet(!isInstantBet)
                        setIsInsantBet(prevState => !prevState)
                      }}
                    >
                      {/* <img src='/assets/images/dice/new/flash.svg' alt='icon' className='me-2' /> */}
                      <span className='icon'>
                        <BoltIcon />
                      </span>
                      {t('gameFooter.settingMenuList.instantBet')}
                    </NavLink>
                  </li>}
                {showAnimation &&
                  <li>
                    <NavLink
                      activeClassName={`dropdown-item py-2 ${enableAnimation ? 'active' : ''}`} to='#' onClick={() => {
                        toggleAnimation(!enableAnimation)
                        setEnableAnimation(prevState => !prevState)
                      }}
                    >
                      <span className='icon'>
                        <AnimationIcon />
                      </span> {t('gameFooter.settingMenuList.animation')}
                    </NavLink>
                  </li>}
                <li>
                  <a onClick={() => isMaxBtnEnable && setIsMaxBtnEnable(false)} className={`dropdown-item ${isMaxBtnEnable ? 'active' : ''}`} data-bs-toggle={isMaxBtnEnable ? '' : 'modal'} data-bs-target='#maxBetModal'>
                    <span className='icon'>
                      <FireIcon />
                    </span>
                    <span className='text'>{t('gameFooter.settingMenuList.maxBet')}</span>
                  </a>
                </li>
                {isShowPlayerResultBtn && (
                  <li>
                    <NavLink activeClassName={`dropdown-item py-2 ${showPlayerResult ? 'active' : ''}`} to='#' onClick={() => setShowPlayerResult(prevState => !prevState)}><AgeGroupIcon className='text-white' /> Show Player Results</NavLink>
                  </li>
                )}
                <li>
                  <a
                    className='dropdown-item' data-bs-toggle='modal' data-bs-target='#gameInfoModal'
                  >
                    {/* <img src='/assets/images/dice/new/info.svg' alt='icon' className='me-2' /> */}
                    <span className='icon'>
                      <InfoIcon />
                    </span>
                    <span className='text'>{t('gameFooter.settingMenuList.gameInfo')}</span>
                  </a>
                </li>
                {/* <li><NavLink activeClassName='dropdown-item py-2' to='#'><img src='/assets/images/dice/new/keyboard.svg' alt='icon' className='me-2' /> HotKeys</NavLink></li> */}
              </ul>
            </div>
            <button
              type='button' className='btn text-btn d-none d-md-block'
              onClick={() => {
                setIsTheatreMode(prev => !prev)
                setEnableTheatreMode(prevState => !prevState)
              }}
              data-placement='top' data-toggle='tooltip' title={t('gameFooter.titles.theater')}
            >
              {isTheatreMode ? <MaximizeIcon /> : <MinimizeIcon />}
            </button>
            <div className='dropdown dropup stats-dropdown-group'>
              <button
                type='button'
                className='btn text-btn'
                data-bs-toggle='modal' data-bs-target='#liveStatsModal' data-placement='top' data-toggle='tooltip' title={t('gameFooter.titles.liveStats')}
                onClick={() => handleLiveStatsVisibilityChange(true)}
              >
                <GraphIcon />
              </button>
            </div>
            <button
              type='button'
              className='btn text-btn'
              data-placement='top'
              data-toggle='tooltip'
              title={t('gameFooter.titles.favs')}
              onClick={() => favoriteGameHandler()}
            >
              {isCurrentGameFav ? <StarFillIcon /> : <StarIcon />}
            </button>
          </div>
        </div>
        <div className='col text-center d-none d-md-flex justify-content-center align-items-center'><img src='/assets/images/logo/logo.svg' className='img-fluid dice-footer-logo' alt='Brand-logo' /></div>
        <div className='col-auto align-self-center text-white mx-auto text-muted small'>
          <button type='button' className='btn text-btn' data-bs-toggle='modal' data-bs-target='#fairnessModal'>{t('gameFooter.buttons.fairness')}</button>
        </div>
      </div>
    </div>
  )
}

export default GameSettingsFooter

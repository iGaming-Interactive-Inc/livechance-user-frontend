import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { ChipsIcon } from '../../icons'
import { getAtomicRouletteLobbyListing } from '../AHOriginalsGames/AtomicRouletteGame/redux/thunk/atomicRouletteGame'
import './bannerListStyle.scss'
import { useUtcTime } from '../AHOriginalsGames/AtomicRouletteGame/game-helper/useUtcTime'

const BannerList = () => {
  const { t } = useTranslation('home')
  const dispatch = useDispatch()
  const history = useHistory()
  const { atomicRouletteRunningRounds } = useSelector((state) => state.atomicRouletteGame)

  const time = useUtcTime()
  const utcSeconds = time.getUTCSeconds()
  const utcMilliseconds = time.getUTCMilliseconds()
  const nextTarget = utcSeconds < 30 ? 30 : 60

  const msLeft = (nextTarget - utcSeconds) * 1000 - utcMilliseconds
  const timeLeft = Math.ceil(msLeft / 1000)

  useEffect(() => {
    dispatch(getAtomicRouletteLobbyListing({
      filterBy: 'atoz'
    }))
  }
  , [])

  return (
    <section className='right-section-wrapper'>
      <div className='d-flex justify-content-between align-items-center'>
        <p className='live-now-text'>
          {t('atomicRoulette.Live now')}:
        </p>
        <div className='banner-timer-section'>
          <img src='/assets/images/glow-roulette.svg' alt='glow-roulette' className='me-2' />
          <span>
            {`00:00:${timeLeft < 10 ? `0${timeLeft}` : timeLeft}`}
          </span>
        </div>
      </div>

      <div className='rightSection'>
        {
          atomicRouletteRunningRounds?.data?.lobbyListing?.length > 0
            ? (
                atomicRouletteRunningRounds.data.lobbyListing.map((item, index) => (
                  <div key={index} className='img-section' onClick={() => history.push(`/casino/game/atomic-roulette/join-stream/${item?.userId}/${item?.meetingId}`, item)}>
                    <img src='assets/images/banner-list.png' alt='List image' />
                    <div className='img-content d-flex flex-column justify-content-between'>
                      <div className='d-flex justify-content-between align-items-center'>
                        <p className='live-text'>
                          {t('atomicRoulette.Live')}
                        </p>
                        <p className='rating'>
                          {t('atomicRoulette.Rating')}:
                          <span className='infinite-icon'>{item?.rating?.ratings}</span>
                        </p>
                      </div>

                      <div className='d-flex justify-content-between align-items-center'>
                        <p className='amount-number'>
                          <div className='icon-bg'>
                            <ChipsIcon />
                          </div>
                          1K
                        </p>
                        <p className='user-name'>{item?.name}</p>
                      </div>
                    </div>
                  </div>
                )))
            : (
                Array(6).fill().map((_, index) => (
                  <div key={index} className='img-section'>
                    <img src='assets/images/banner-list.png' alt='List image' />
                    <div className='img-content d-flex flex-column justify-content-between'>
                      <div className='d-flex justify-content-between align-items-center'>
                        <p className='live-text'>
                          {t('atomicRoulette.Live')}
                        </p>
                        <p className='rating'>
                          {t('atomicRoulette.Rating')}: <span className='infinite-icon'>∞</span>
                        </p>
                      </div>

                      <div className='d-flex justify-content-between align-items-center'>
                        <p className='amount-number'>
                          <div className='icon-bg'>
                            <ChipsIcon />
                          </div>
                          1K
                        </p>
                        <p className='user-name'>Joe Wright555</p>
                      </div>
                    </div>
                  </div>
                ))
              )
        }

      </div>
    </section>
  )
}

export default BannerList

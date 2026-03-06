import { useEffect, useState } from 'react'
import { isMobile } from 'react-device-detect'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import Slider from 'react-slick'
import 'slick-carousel/slick/slick-theme.css'
import 'slick-carousel/slick/slick.css'
import { getLiveWins } from '../../redux-store/redux/thunk/Users/User'
import useLiveWinsSocketNameSpace from '../../socket-resources/hooks/useLiveWinsSocketNameSpace'
import { formatWalletAmount, mergeLiveWinsArrayObjectsToOne } from '../../utils/common-functions'
import { gameDefaultDetails } from '../../utils/constants'
import LiveWinsSkeleton from '../Skeleton/LiveWinsSkeleton'
import './livewins.scss'

const LiveWins = () => {
  const history = useHistory()

  const dispatch = useDispatch()
  const { liveWins } = useSelector((state) => state.user)
  const [initialLoading, setInitialLoading] = useState(true)

  const wins = mergeLiveWinsArrayObjectsToOne(liveWins)

  const settings = {
    infinite: true,
    slidesToShow: 14,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 0,
    speed: 6000,
    cssEase: 'linear',
    arrows: false,
    pauseOnHover: true,
    rtl: true,
    responsive: [
      {
        breakpoint: 1280,
        settings: {
          slidesToShow: 9
        }
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 8
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 6
        }
      },
      {
        breakpoint: 414,
        settings: {
          slidesToShow: 4
        }
      }
    ]
  }

  const listenLiveWinsMainPage = useLiveWinsSocketNameSpace()

  useEffect(() => {
    const cleanLiveWins = listenLiveWinsMainPage(handleLiveWinsData)

    return () => {
      cleanLiveWins()
    }
  }, [])
  const handleLiveWinsData = ({ data }) => {
    if (data) {
      console.log('✌️winData --->', data)
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      const data = { dateOptions: 'week' }
      await dispatch(getLiveWins(data))
      setInitialLoading(false)
    }

    fetchData()

    const intervalId = setInterval(fetchData, 60000)

    return () => {
      clearInterval(intervalId)
    }
  }, [])

  if (initialLoading) {
    return <LiveWinsSkeleton />
  }

  return (
    <div className='live-wins-wrapper'>
      <h3 className='heading'>Live wins</h3>
      <Slider {...settings} className='live-wins-slider'>
        {wins.map((win) => {
          const gameDetails = gameDefaultDetails.find(game => game.id === win.gameId)

          return (
            <div key={win.id} className='win-content-section'>
              <img
                src={!win.casinoGame ? gameDetails?.gameSquareIcon : win?.gameInfo?.image}
                alt='Win'
                className='win-img'
                onClick={() => {
                  if (win.casinoGame) {
                    history.push({ pathname: `/casino/play-game/${win?.gameInfo?.id}/${win?.gameInfo?.gameCode}` })
                  } else {
                    history.push({ pathname: gameDetails?.route })
                  }
                }}
              />
              <p className={`win-amount ${win?.currencyId === '1' ? 'win-amount-green' : 'win-amount-blue'}`}>{isMobile ? formatWalletAmount(Number(win.amount).toFixed(2)) : Number(win.amount).toFixed(2)}</p>
            </div>
          )
        })}

      </Slider>
    </div>
  )
}

export default LiveWins

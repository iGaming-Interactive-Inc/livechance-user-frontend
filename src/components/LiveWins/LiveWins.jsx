import { useEffect } from 'react'
import Slider from 'react-slick'
import 'slick-carousel/slick/slick-theme.css'
import 'slick-carousel/slick/slick.css'
import useLiveWinsSocketNameSpace from '../../socket-resources/hooks/useLiveWinsSocketNameSpace'
import './livewins.scss'
import { getAuthToken } from '../../utils/common-services/cookie.services'

const LiveWins = () => {
  // Dummy Data (replace with API / real data)
  const wins = [
    { id: 1, img: '/assets/images/live-wins.png', amount: '81.000', className: 'win-amount-green' },
    { id: 2, img: '/assets/images/live-wins.png', amount: '81.000', className: '' },
    { id: 3, img: '/assets/images/live-wins.png', amount: '81.000', className: '' },
    { id: 4, img: '/assets/images/live-wins.png', amount: '81.000', className: 'win-amount-green' },
    { id: 5, img: '/assets/images/live-wins.png', amount: '81.000', className: '' },
    { id: 6, img: '/assets/images/live-wins.png', amount: '81.000', className: '' },
    { id: 7, img: '/assets/images/live-wins.png', amount: '81.000', className: 'win-amount-green' },
    { id: 8, img: '/assets/images/live-wins.png', amount: '81.000', className: '' },
    { id: 9, img: '/assets/images/live-wins.png', amount: '81.000', className: '' },
    { id: 10, img: '/assets/images/live-wins.png', amount: '81.000', className: 'win-amount-green' },
    { id: 11, img: '/assets/images/live-wins.png', amount: '81.000', className: '' },
    { id: 12, img: '/assets/images/live-wins.png', amount: '81.000', className: '' },
    { id: 14, img: '/assets/images/live-wins.png', amount: '81.000', className: 'win-amount-green' },
    { id: 13, img: '/assets/images/live-wins.png', amount: '81.000', className: '' },
    { id: 15, img: '/assets/images/live-wins.png', amount: '81.000', className: '' },
    { id: 16, img: '/assets/images/live-wins.png', amount: '81.000', className: 'win-amount-green' },
    { id: 17, img: '/assets/images/live-wins.png', amount: '81.000', className: '' },
    { id: 18, img: '/assets/images/live-wins.png', amount: '81.000', className: '' },
    { id: 19, img: '/assets/images/live-wins.png', amount: '81.000', className: 'win-amount-green' },
    { id: 20, img: '/assets/images/live-wins.png', amount: '81.000', className: '' }
  ]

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

  const handleLiveWinsData = (winData) => {
    console.log('✌️winData --->', winData)
  }

  const token = getAuthToken()

  const listenLiveWinsMainPage = useLiveWinsSocketNameSpace()

  useEffect(() => {
    const cleanLiveWins = listenLiveWinsMainPage(handleLiveWinsData, token)

    return () => {
      cleanLiveWins()
    }
  }, [])

  return (
    <div className='live-wins-wrapper'>
      <h3 className='heading'>Live wins</h3>
      <Slider {...settings}>
        {wins.map((win) => (
          <div key={win.id} className='win-content-section'>
            <img
              src={win.img}
              alt='Win'
              className='win-img'
            />
            <p className='win-amount'>{win.amount}</p>
          </div>
        ))}
      </Slider>
    </div>
  )
}

export default LiveWins

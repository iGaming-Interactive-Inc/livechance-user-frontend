import React, { memo, useEffect, useState } from 'react'
import './wonderGirl.scss'
import { getWonderGirlsImages } from '../../redux-store/redux/thunk/gameSetting'
import { useDispatch, useSelector } from 'react-redux'
import { shuffleArray } from '../../utils/helper'
import ImageLazyLoad from '../ImageLazyLoad'

const ANIMATION_START_TIME = 8000 // in ms
const TRANSITION_TIME = 1000 // in ms
const WonderGirlSection = ({ altImg }) => {
  const dispatch = useDispatch()
  const [wonderGirls, setWonderGirls] = useState([])
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [fadeIn, setFadeIn] = useState(true)
  const [isShowLogo, setShowLogo] = useState(false)
  const { allWonderGirls } = useSelector(state => state.gameSetting)

  useEffect(() => {
    const fetchImages = async () => {
      try {
        if (!allWonderGirls?.length) await dispatch(getWonderGirlsImages())
      } catch (error) {
        console.error('Error fetching Wonder Girls images:', error)
      }
    }

    fetchImages()
  }, [dispatch])

  useEffect(() => {
    if (allWonderGirls?.length) {
      const enabledWonderGirls = shuffleArray(
        allWonderGirls.filter(girl => girl.enabled)
      )
      setWonderGirls(enabledWonderGirls)
      setCurrentImageIndex(0) // Reset currentImageIndex
    }
  }, [allWonderGirls])

  useEffect(() => {
    let timeout
    if (wonderGirls?.length) {
      const intervalId = setInterval(() => {
        setFadeIn(false) // Start fading out

        timeout = setTimeout(() => {
          setCurrentImageIndex(prevIndex => {
            let newIndex
            do {
              newIndex = Math.floor(Math.random() * wonderGirls?.length)
            } while (newIndex === prevIndex && wonderGirls?.length > 1) // Ensure a new index is selected
            setFadeIn(true) // Start fading in
            return newIndex
          })
        }, TRANSITION_TIME) // Wait 1 second before fading in
      }, ANIMATION_START_TIME)

      return () => {
        clearInterval(intervalId)
        clearTimeout(timeout)
      }
    }
  }, [wonderGirls])

  return (
    <div className='img-box d-flex align-items-center justify-content-center' onClick={() => setShowLogo(prev => !prev)} style={{ cursor: 'pointer' }}>
      <>
        {/* {
          !isShowLogo &&
            <>
              {wonderGirls?.length > 0
                ? wonderGirls.map((girlImage, index) => (
                  <ImageLazyLoad
                    key={girlImage.id}
                    src={girlImage.imageUrl}
                    className={`img-fluid ${index === currentImageIndex ? 'd-block' : 'd-none'} mx-auto ${fadeIn ? 'fade-in' : 'fade-out'}`}
                    alt={girlImage.name}
                    placeholderImg='/assets/images/stock-images/wonder-girl-img-blured.png'
                  />
                  )
                  )
                : (
                  <ImageLazyLoad
                    src={altImg}
                    className={`img-fluid d-block mx-auto ${fadeIn ? 'fade-in' : 'fade-out'}`}
                    alt='Wonder Girl'
                    placeholderImg='/assets/images/stock-images/wonder-girl-img-blured.png'
                  />
                  )}

            </>
        } */}

        <div className={`${isShowLogo ? 'd-block' : 'd-none'}`}>
          <ImageLazyLoad
            src='/assets/landingPage/logo-glory.gif'
            className='img-fluid logo-gif d-block mx-auto '
            alt='Live chance Logo'
            placeholderImg='/assets/images/logo/logo.svg'
          />
        </div>
      </>
    </div>
  )
}

export default memo(WonderGirlSection)

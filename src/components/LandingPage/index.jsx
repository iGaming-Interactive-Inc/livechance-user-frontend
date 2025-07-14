import React, { useEffect, useState } from 'react'
import './LandingPage.scss'
import './style.css'

import { useDispatch } from 'react-redux'
import { setShowLandingPage } from '../../redux-store/redux-slices/settings'
import { delay } from '../../utils/helper'

const LandingPage = () => {
  const dispatch = useDispatch()
  const [showAnimatedThings, setShowAnimatedThings] = useState(false)
  const [showRegisterBtn, setShowRegisterBtn] = useState(false)
  useEffect(() => {
    const video = document.getElementById('logoVideo')

    const handleVideoEnded = () => {
      setShowAnimatedThings(true)
    }

    video?.addEventListener('ended', handleVideoEnded)

    return () => {
      video?.removeEventListener('ended', handleVideoEnded)
    }
  }, [])

  useEffect(() => {
    // Add the class to the body when the component mounts
    document.body.classList.add('landing-wrap-styles')

    // Remove the class from the body when the component unmounts
    return () => {
      document.body.classList.remove('landing-wrap-styles')
    }
  }, [])

  useEffect(() => {
    const loadAnimatedThing = async () => {
      await delay(1000)
      setShowRegisterBtn(true)
    }
    loadAnimatedThing()
  }, [])

  const onGoToHome = () => {
    localStorage.setItem('hasVisited', 'true')
    dispatch(setShowLandingPage(false))
  }

  return (
    <>
      {/* {logoShowPage ? (
        <div className='start-landing-container'>
          <img src='/assets/landingPage/Banner-Image-BG.png' alt='Background Image' />
          <video tabindex='0' autobuffer='autobuffer' preload='preload' autoPlay muted playsinline='' id='logoVideo'>
            <source type='video/mp4;' src='/assets/landingPage/AH Logo Black BG.mp4' />
          </video>
        </div>
      ) : ( */}
      <div className='welcome-landing-container vh-100'>
        {showAnimatedThings && (
          <div type='button' onClick={onGoToHome}>
            <img src='/assets/landingPage/remove-icon.svg' alt='landing' className='img-fluid welcome-landing-cross-icon' />
          </div>
        )}
        <div className='row gx-0 h-100'>
          <div className='col-auto col-md-3 col-lg-4 align-self-end landing-banner-girl-col'>
            <img src='/assets/landingPage/banner-girl.png' alt='landing' className='img-fluid landing-banner-girl' />
          </div>
          <div className='col-12 col-md-6 col-lg-4 align-self-center'>
            <div>
              <div className='mb-4 mt-5 text-center'>
                <img src='/assets/landingPage/welcome-frame.png' alt='landing' className={`reg-div img-fluid welcome-landing-img ${showRegisterBtn ? 'fade-in show' : ''}`} />
                <div className='start-landing-container'>
                  <video tabindex='0' autobuffer='autobuffer' preload='preload' autoPlay muted playsinline='' id='logoVideo'>
                    <source type='video/mp4;' src='/assets/landingPage/AH Logo Black BG.mp4' />
                  </video>
                </div>
              </div>
              <div className={`reg-div text-center ${showRegisterBtn ? 'fade-in show' : ''}`}>
                <button type='button' className={`btn btn-landing mx-auto mb-4 ${showAnimatedThings ? 'skeleton' : ''}`} onClick={onGoToHome} data-bs-toggle='modal' data-bs-target='#registerModal'>
                  Register Now
                </button>
                <p className='text-white'>
                  Already have an account ? <a href='#' className='ms-2' onClick={onGoToHome} data-bs-toggle='modal' data-bs-target='#loginModal'>Log In</a>
                </p>
              </div>
            </div>
          </div>
          <div className='col-auto col-md-3 col-lg-4 align-self-center text-end d-none d-lg-flex'>
            <img src='/assets/landingPage/banner-card.png' alt='landing' className='img-fluid landing-banner-card mx-auto' />
          </div>
        </div>
      </div>
    </>
  )
}

export default LandingPage

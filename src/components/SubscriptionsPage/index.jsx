import React, { useEffect, useState } from 'react'
import './SubscriptionsPage.scss'
import { useToasts } from 'react-toast-notifications'
import { useDispatch } from 'react-redux'
import { setShowLandingPage } from '../../redux-store/redux-slices/settings'
import { delay } from '../../utils/helper'
import { useForm } from 'react-hook-form'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import { updateUserEmail } from '../../redux-store/redux/thunk/Auth/Auth'
import ErrorMessage from '../ErrorMessage'

const SubscriptionsPage = () => {
  const dispatch = useDispatch()
  const { addToast } = useToasts()
  const [showAnimatedThings, setShowAnimatedThings] = useState(false)
  const [showRegisterBtn, setShowRegisterBtn] = useState(false)

  const recordValidationSchema = yup.object().shape({
    email: yup
      .string()
      .required('Please Enter Email.')
      .matches(
        /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i,
        'Enter correct Email address.'
      ),
    promoCode: yup
      .string()
  })

  const {
    handleSubmit,
    register,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(recordValidationSchema),
    mode: 'all'
  })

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

  const handleRecordSubmit = async (recordDetail) => {
    try {
      await dispatch(updateUserEmail({ param: recordDetail, addToast, reset }))
    } catch (e) {
      console.log('e', e)
    }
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
      <div className='email-landing-container vh-100'>
        {showAnimatedThings && (
          <div type='button' onClick={onGoToHome}>
            <img src='/assets/landingPage/remove-icon.svg' alt='landing' className='img-fluid email-landing-cross-icon' />
          </div>
        )}
        <div className='row mx-0 gx-md-0 h-100'>
          <div className='col-auto col-md-3 col-lg-4 align-self-end landing-banner-girl-col'>
            <img src='/assets/landingPage/banner-girl.png' alt='landing' className='img-fluid d-none d-md-block landing-banner-girl' />
            <img src='/assets/landingPage/mobile-soon-girl-img.png' alt='landing' className='img-fluid d-block d-md-none fit-contain landing-banner-girl' />
          </div>
          <div className='col-12 col-md-6 col-lg-4 align-self-end align-self-md-center mb-3 mb-md-0'>
            <div>
              <div className='mb-0 mb-md-4 mt-5 text-center'>
                <img src='/assets/landingPage/coming-soon.png' alt='landing' className={`reg-div img-fluid email-landing-img ${showRegisterBtn ? 'fade-in show' : ''}`} />
                <div className='start-landing-container'>
                  <video tabindex='0' autobuffer='autobuffer' preload='preload' autoPlay muted playsinline='' id='logoVideo'>
                    <source type='video/mp4;' src='/assets/landingPage/AH Logo Black BG.mp4' />
                  </video>
                </div>
              </div>
              <form onSubmit={handleSubmit(handleRecordSubmit)}>
                <div className={`reg-div form-section d-flex flex-column align-items-center ${showRegisterBtn ? 'fade-in show' : ''}`}>
                  <div className='form-group mb-3 w-100'>
                    <lavel className='text-white justify-content-center form-label text-center'>Enter your email for early admission</lavel>
                    <input type='text' className='input-upcoming-subscription form-control ps-4' placeholder='Email' {...register('email')} />
                    {errors && errors.email && (
                      <ErrorMessage
                        className='text-danger error-msg login-input small mx-3'
                        message={errors.email.message}
                      />
                    )}
                  </div>
                  <div className='form-group mb-0 w-100 position-relative'>
                    {/* <lavel className="text-white justify-content-center form-label text-center">Promo Code</lavel> */}
                    <input type='text' className='input-upcoming-subscription form-control ps-4 mb-md-3' placeholder='Promo Code (optional)' {...register('promoCode')} />
                    <div className='btn-subscription-box'>
                      <button type='submit' className={`btn btn-subscription mx-auto ${showAnimatedThings ? 'skeleton' : ''}`}>
                        Submit
                      </button>
                    </div>
                  </div>
                  <p className='text-white'>
                    {/* Already have an account ? <a href='#' className='ms-2' onClick={onGoToHome} data-bs-toggle='modal' data-bs-target='#loginModal'>Log In</a> */}
                  </p>
                </div>
              </form>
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

export default SubscriptionsPage

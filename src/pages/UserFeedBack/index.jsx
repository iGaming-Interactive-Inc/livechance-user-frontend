import React, { useEffect, useState } from 'react'
import './feedback.scss'
// import './style.css'

import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import ErrorMessage from '../../components/ErrorMessage'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faStar as solidStar } from '@fortawesome/free-solid-svg-icons'
import { faStar as regularStar } from '@fortawesome/free-regular-svg-icons'
import Loader from '../../components/Loader'
import { LOADER } from '../../utils/constants'
import { userFeedBack } from '../../redux-store/redux/thunk/Users/User'
import { useToasts } from 'react-toast-notifications'

const UserFeedBackPage = () => {
  const dispatch = useDispatch()
  const { loading } = useSelector((state) => state.user)
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const { t } = useTranslation('feedback')
  const { addToast } = useToasts()

  useEffect(() => {
    // Add the class to the body when the component mounts
    document.body.classList.add('landing-wrap-styles')

    // Remove the class from the body when the component unmounts
    return () => {
      document.body.classList.remove('landing-wrap-styles')
    }
  }, [])

  const schema = yup.object().shape({
    feedback: yup.string().required(`${t('feedback.errors.feedback')}`),
    rating: yup.string().required(`${t('feedback.errors.rating')}`)
  })

  const {
    handleSubmit,
    register,
    formState: { errors },
    setValue,
    reset
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'all'
  })

  const handleFeedBackSubmit = (details) => {
    setRating(0)
    setHover(0)
    reset()
    const payload = { feedbackText: details.feedback, rating: parseInt(details.rating) }
    dispatch(userFeedBack({ payload, addToast }))
  }

  const handleRatingClick = (index) => {
    const newRating = index + 1
    setRating(newRating)
    setValue('rating', newRating, { shouldValidate: true })
  }

  return (
    <>
      <div className='feedback-container text-white'>
        <div className='container'>
          <h2 className='text-center feedback-parent-heading'>
            FEEDBACK
          </h2>
          <div className='feedback-heading mb-3 mt-3 d-flex justify-content-center text-center'>
            <span className='before-line' />
            Are you enjoying AfterHours Casino?
            <span className='after-line' />
          </div>

          <div className='mt-4 feedback-para'>
            Your feedback matters! We use player feedback to enhance the overall atmosphere and experience at AfterHours Casino. Please give detailed feedback below!
          </div>

          <form className='feedback-form' onSubmit={handleSubmit(handleFeedBackSubmit)}>
            <div className='mb-3'>
              <label className='form-label m-0'>
                {t('feedback.rating')}
                <span className='text-danger'>*</span>
              </label>
              <div>
                {Array.from({ length: 10 }, (_, index) => (
                  <FontAwesomeIcon
                    key={index}
                    icon={index < (hover || rating) ? solidStar : regularStar}
                    onClick={() => handleRatingClick(index)}
                    onMouseEnter={() => setHover(index + 1)}
                    onMouseLeave={() => setHover(rating)}
                    style={{
                      color: index < (hover || rating) ? '#ffff' : '#ccc',
                      cursor: 'pointer',
                      fontSize: '17px',
                      marginRight: '5px'
                    }}
                  />
                ))}
                <input name='rating' type='hidden' {...register('rating')} />
              </div>
              {errors && errors.rating && (
                <div className='text-danger error-msg small'>
                  {errors.rating.message}
                </div>
              )}
            </div>
            <div>
              <label className='form-label'>
                {t('feedback.feedbackHeading')}
                <span className='text-danger'>*</span>
              </label>
              <div className=''>
                <textarea
                  name='feedback'
                  style={{ resize: 'none', width: '100%', height: '300px' }}
                  className='feedback-field'
                  {...register('feedback')}
                />
              </div>
              {errors && errors.feedback && (
                <ErrorMessage
                  className='text-danger error-msg small'
                  message={errors.feedback.message}
                />
              )}
            </div>
            <div className='btn-box mt-2 w-100'>
              <button
                className='btn secondary-btn-color d-flex justify-content-center'
                type='submit'
              >
                {loading ? <Loader component={LOADER.BUTTON} /> : 'Submit Form'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

export default UserFeedBackPage

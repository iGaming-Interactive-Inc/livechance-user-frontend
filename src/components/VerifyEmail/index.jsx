import React, { Suspense, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCheckCircle,
  faExclamationTriangle
} from '@fortawesome/free-solid-svg-icons'
import { useToasts } from 'react-toast-notifications'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import Loader from '../Loader'
import { verifyEmail } from '../../redux-store/redux/thunk/Auth/Auth'
import { useDispatch, useSelector } from 'react-redux'

const VerifyEmail = () => {
  const { t } = useTranslation('home')
  const { userId, verificationToken } = useParams()
  const { loading, emailVerificationError } = useSelector(state => state.user)
  const { addToast } = useToasts()

  const dispatch = useDispatch()
  useEffect(async () => {
    if (userId && verificationToken) {
      try {
        const param = { id: Number(userId), token: verificationToken }
        dispatch(verifyEmail({ param, addToast }))
      } catch (e) {
        addToast(e.message, { appearance: 'error' })
      }
    }
  }, [])

  return (
    <Suspense fallback={<Loader />}>
      {loading
        ? (
          <Loader />
          )
        : (
          <div className='bg-container email-verification-container text-center verify-text'>
            <div className='main-content' style={{ paddingTop: '120px' }}>
              {!emailVerificationError
                ? (
                  <>
                    <div>
                      <FontAwesomeIcon
                        icon={faCheckCircle}
                        size='3x'
                        color='green'
                      />
                    </div>
                    <div className='m-2 text-white'>{t('verifyEmail.thankYou')}</div>
                    <div className='m-2 text-white text-center'>
                      {t('verifyEmail.emailIsVerified')}
                    </div>
                  </>
                  )
                : (
                  <>
                    <div>
                      <FontAwesomeIcon
                        icon={faExclamationTriangle}
                        size='3x'
                        color='red'
                      />
                    </div>
                    <div className='m-2 text-white'>{t('verifyEmail.wentWrong')}</div>
                    <div className='m-2 text-white'>{emailVerificationError}</div>
                  </>
                  )}
            </div>
          </div>
          )}
    </Suspense>
  )
}

export default VerifyEmail

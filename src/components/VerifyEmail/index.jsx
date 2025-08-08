import {
  faCheckCircle,
  faExclamationTriangle
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Suspense, useEffect } from 'react'

import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'
import { verifyEmail } from '../../redux-store/redux/thunk/Auth/Auth'
import { useToast } from '../CustomAddToast'
import Loader from '../Loader'

const VerifyEmail = () => {
  const { t } = useTranslation('home')
  const { userId, verificationToken } = useParams()
  const { loading, emailVerificationError } = useSelector(state => state.user)
  const { addToast } = useToast()

  const dispatch = useDispatch()
  useEffect(async () => {
    if (userId && verificationToken) {
      try {
        const param = { id: Number(userId), token: verificationToken }
        dispatch(verifyEmail({ param, addToast }))
      } catch (e) {
        addToast({ message: e.message, appearance: 'error' })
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

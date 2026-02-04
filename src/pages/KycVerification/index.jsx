import React, { useCallback, useEffect, useState, useRef } from 'react'
import SumsubWebSdk from '@sumsub/websdk-react'
import { useDispatch, useSelector } from 'react-redux'
import { getSumsubTokenService } from '../../network/services/sumsub.service'
import { getSumsubToken } from '../../redux-store/redux/thunk/sumsub.thunk'
import {
  setHostKycPopup,
  setPendingKycPopup,
  setRejectedKycPopup,
  setApprovedKycPopup
} from '../../redux-store/redux-slices/sumsub.slice'
import { KYC_STATUS } from '../../utils/constants'
// import { ROUTE_PATHS } from '../../utils/constants'

const MAX_RETRY_ATTEMPTS = 3
const INITIAL_RETRY_DELAY = 1000 // 1 second

const KycVerification = () => {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.user)
  const { sumsubToken, kycLevelName } = useSelector((state) => state.sumsub)
  const [isTokenLoading, setIsTokenLoading] = useState(false)
  const [tokenError, setTokenError] = useState(null)
  const [isRefreshingToken, setIsRefreshingToken] = useState(false)
  const retryCountRef = useRef(0)

  useEffect(() => {
    if (kycLevelName) {
      setIsTokenLoading(true)
      setTokenError(null)
      retryCountRef.current = 0
      dispatch(getSumsubToken({ levelName: kycLevelName }))
        .unwrap()
        .then(() => {
          setIsTokenLoading(false)
        })
        .catch((error) => {
          setIsTokenLoading(false)
          setTokenError(error)
          console.error('Error loading initial Sumsub token:', error)
        })
    }
  }, [kycLevelName, dispatch])

  const messageHandler = useCallback((data, payload) => {
    console.log('KYC SDK Event:', data, payload)

    // Handle applicant status changes from Sumsub SDK
    if (data === 'idCheck.onApplicantStatusChanged') {
      const { levelName, reviewStatus, reviewResult } = payload || {}
      const reviewAnswer = reviewResult?.reviewAnswer

      console.log('KYC Status Change:', { levelName, reviewStatus, reviewAnswer })

      // Handle completed status with GREEN answer (approved)
      if (reviewStatus === KYC_STATUS.COMPLETED && reviewAnswer === 'GREEN') {
        dispatch(setApprovedKycPopup(true))
        dispatch(setPendingKycPopup(false))
        dispatch(setRejectedKycPopup(false))
        dispatch(setHostKycPopup(false))
      } else if (reviewStatus === KYC_STATUS.COMPLETED && reviewAnswer === 'RED') {
        // Handle completed status with RED answer (rejected)
        dispatch(setRejectedKycPopup(true))
        dispatch(setPendingKycPopup(false))
        // dispatch(setHostKycPopup(false))
      } else if (reviewStatus === KYC_STATUS.COMPLETED && reviewAnswer === 'YELLOW') {
        // Handle YELLOW status (pending additional review)
        dispatch(setPendingKycPopup(true))
        // dispatch(setHostKycPopup(false))
        dispatch(setRejectedKycPopup(false))
      } else if (reviewStatus === KYC_STATUS.PENDING || reviewStatus === KYC_STATUS.QUEUED || reviewStatus === KYC_STATUS.ON_HOLD) {
        // Handle pending, queued, or onHold status
        dispatch(setPendingKycPopup(true))
        dispatch(setHostKycPopup(false))
        dispatch(setRejectedKycPopup(false))
      }
    }

    // Handle document submission
    if (data === 'idCheck.onApplicantSubmitted') {
      console.log('KYC documents submitted, awaiting review')
      dispatch(setPendingKycPopup(true))
      dispatch(setHostKycPopup(false))
    }

    // Handle document resubmission
    if (data === 'idCheck.onApplicantResubmitted') {
      console.log('KYC documents resubmitted')
      dispatch(setPendingKycPopup(true))
      dispatch(setRejectedKycPopup(false))
      dispatch(setHostKycPopup(false))
    }

    // Handle applicant loaded
    if (data === 'idCheck.applicantLoaded' || data === 'idCheck.onApplicantLoaded') {
      console.log('KYC applicant data loaded')
    }

    // Handle step completion
    if (data === 'idCheck.onStepCompleted') {
      console.log('KYC step completed:', payload)
    }

    // Handle video ident status
    if (data === 'idCheck.onVideoIdentStatusChanged') {
      console.log('Video ident status changed:', payload)
    }

    // Handle SDK errors in message handler
    if (data === 'idCheck.onError') {
      console.error('KYC SDK Error Event:', payload)
      const errorCode = payload?.code
      if (errorCode === 'APPLICANT_NOT_FOUND' || errorCode === 'ACCESS_DENIED') {
        setTokenError('Session expired. Please refresh and try again.')
      }
    }
  }, [dispatch])

  const errorHandler = useCallback((error) => {
    console.error('Sumsub SDK error: ', error)

    // Handle different types of errors from Sumsub SDK
    if (error) {
      const errorType = error?.type
      const errorCode = error?.code
      const errorMessage = error?.message

      console.error('Sumsub SDK Error Details:', { errorType, errorCode, errorMessage })

      // Handle verification failure errors
      if (errorCode === 'VERIFICATION_FAILED' || errorType === 'verificationFailed') {
        dispatch(setRejectedKycPopup(true))
        dispatch(setPendingKycPopup(false))
        // dispatch(setHostKycPopup(false))
      } else if (errorCode === 'TIMEOUT' || errorType === 'timeout' || errorType === 'network') {
        // Handle timeout or network errors
        console.error('Network or timeout error during KYC verification')
        // Keep user on verification page to retry
      } else if (errorCode === 'INIT_ERROR' || errorType === 'initError') {
        // Handle SDK initialization errors
        console.error('SDK initialization error')
        setTokenError('Failed to initialize verification. Please try again.')
      } else if (errorCode === 'ACCESS_DENIED' || errorType === 'accessDenied') {
        // Handle access token errors
        console.error('Access token error, requesting new token...')
        // Token will be refreshed by expirationHandler
      } else {
        // Generic error handling
        console.error('Unknown KYC verification error')
      }
    }
  }, [dispatch])

  // Token refresh with retry logic and exponential backoff
  const accessTokenExpirationHandler = useCallback(() => {
    console.log('Sumsub token expiring, requesting new token...')
    setIsRefreshingToken(true)

    const attemptRefresh = (attemptNumber = 0) => {
      return getSumsubTokenService({
        levelName: kycLevelName
      })
        .then((response) => {
          // CRITICAL: Return ONLY the token string, not the entire response object
          const newToken = response?.token
          if (!newToken) {
            throw new Error('Invalid token response: token is missing')
          }
          console.log('Token refreshed successfully')
          setIsRefreshingToken(false)
          retryCountRef.current = 0
          return newToken
        })
        .catch((error) => {
          console.error(`Token refresh attempt ${attemptNumber + 1} failed:`, error)

          if (attemptNumber < MAX_RETRY_ATTEMPTS) {
            // Exponential backoff: 1s, 2s, 4s
            const delay = INITIAL_RETRY_DELAY * Math.pow(2, attemptNumber)
            console.log(`Retrying token refresh in ${delay}ms...`)

            return new Promise((resolve, reject) => {
              setTimeout(() => {
                attemptRefresh(attemptNumber + 1)
                  .then(resolve)
                  .catch(reject)
              }, delay)
            })
          } else {
            setIsRefreshingToken(false)
            setTokenError('Failed to refresh verification session. Please reload the page.')
            return Promise.reject(new Error('Max retry attempts reached'))
          }
        })
    }

    return attemptRefresh()
  }, [kycLevelName])

  return (
    <main className='main-section'>
      <section className='transaction-section profile-inner-section'>
        <div className='container'>
          <h1 className='section-heading'>Verify Identity</h1>
          {/* <div className='profile-inner-wrap'> */}
          {
            tokenError
              ? (
                <div style={{ padding: '20px', textAlign: 'center' }}>
                  <p style={{ color: 'red', marginBottom: '15px' }}>Error loading verification: {tokenError}</p>
                  <button
                    onClick={() => {
                      setTokenError(null)
                      retryCountRef.current = 0
                      if (kycLevelName) {
                        setIsTokenLoading(true)
                        dispatch(getSumsubToken({ levelName: kycLevelName }))
                          .unwrap()
                          .then(() => setIsTokenLoading(false))
                          .catch((err) => {
                            setIsTokenLoading(false)
                            setTokenError(err)
                          })
                      }
                    }}
                    disabled={isTokenLoading}
                    style={{ padding: '10px 20px', cursor: isTokenLoading ? 'not-allowed' : 'pointer' }}
                  >
                    {isTokenLoading ? 'Retrying...' : 'Retry'}
                  </button>
                </div>
                )
              : isTokenLoading || !sumsubToken?.token
                ? (
                  <div style={{ padding: '20px', textAlign: 'center' }}>
                    <p>Loading verification...</p>
                  </div>
                  )
                : (
                  <>
                    {isRefreshingToken && (
                      <div style={{
                        padding: '10px',
                        backgroundColor: '#fff3cd',
                        border: '1px solid #ffc107',
                        borderRadius: '4px',
                        marginBottom: '10px',
                        textAlign: 'center'
                      }}
                      >
                        <p style={{ margin: 0, color: '#856404' }}>Refreshing session...</p>
                      </div>
                    )}
                    <SumsubWebSdk
                      accessToken={sumsubToken.token}
                      expirationHandler={accessTokenExpirationHandler}
                      config={{
                        lang: 'en',
                        country: 'USA',
                        email: user?.email,
                        phone: user?.phone || '4989898989'
                      }}
                      onMessage={messageHandler}
                      onError={errorHandler}
                    />
                  </>
                  )
          }
          {/* </div> */}
        </div>
      </section>
    </main>
  )
}

export default KycVerification

import React, { useCallback, useEffect, useState } from 'react'
import SumsubWebSdk from '@sumsub/websdk-react'
import { useDispatch, useSelector } from 'react-redux'
import { getSumsubTokenService } from '../../network/services/sumsub.service'
import { getSumsubToken } from '../../redux-store/redux/thunk/sumsub.thunk'
// import { ROUTE_PATHS } from '../../utils/constants'

const KycVerification = () => {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.user)
  const { sumsubToken, kycLevelName } = useSelector((state) => state.sumsub)
  const [isTokenLoading, setIsTokenLoading] = useState(false)
  const [tokenError, setTokenError] = useState(null)

  useEffect(() => {
    if (kycLevelName) {
      setIsTokenLoading(true)
      setTokenError(null)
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
    console.log('kyc message handler', { data, payload })
  }, [])

  const errorHandler = useCallback((error) => {
    console.error('Sumsub SDK error: ', error)
  }, [])

  // IMPORTANT: Must return a Promise that resolves to the token STRING only
  const accessTokenExpirationHandler = useCallback(() => {
    console.log('Sumsub token expiring, requesting new token...')
    return getSumsubTokenService({
      levelName: kycLevelName
    })
      .then((response) => {
        // CRITICAL: Return ONLY the token string, not the entire response object
        const newToken = response?.token
        if (!newToken) {
          throw new Error('Invalid token response: token is missing')
        }
        return newToken
      })
      .catch((error) => {
        console.error('Error refreshing Sumsub token:', error)
        return Promise.reject(error)
      })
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
                  <p style={{ color: 'red' }}>Error loading verification: {tokenError}</p>
                  <button onClick={() => {
                    setTokenError(null)
                    if (kycLevelName) {
                      dispatch(getSumsubToken({ levelName: kycLevelName }))
                    }
                  }}
                  >Retry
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
                  <SumsubWebSdk
                    accessToken={sumsubToken.token}
                    expirationHandler={accessTokenExpirationHandler}
                    config={{
                      lang: 'en',
                      country: user?.country || 'USA',
                      email: user?.email,
                      phone: user?.phone || '4989898989'
                    }}
                    onMessage={messageHandler}
                    onError={errorHandler}
                  />
                  )
          }
          {/* </div> */}
        </div>
      </section>
    </main>
  )
}

export default KycVerification

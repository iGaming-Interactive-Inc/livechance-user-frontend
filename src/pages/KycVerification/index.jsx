import React, { useCallback, useEffect } from 'react'
import SumsubWebSdk from '@sumsub/websdk-react'
import { useDispatch, useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import { getSumsubTokenService } from '../../network/services/sumsub.service'
import { getSumsubToken } from '../../redux-store/redux/thunk/sumsub.thunk'
import { setSumsubToken } from '../../redux-store/redux-slices/sumsub.slice'
// import { ROUTE_PATHS } from '../../utils/constants'

const KycVerification = () => {
  const dispatch = useDispatch()
  const { pathname } = useLocation()
  const { user } = useSelector((state) => state.user)
  const { sumsubTokens, kycLevelName } = useSelector((state) => state.sumsub)

  useEffect(() => {
    if (!user || !kycLevelName) return
    // if (pathname === ROUTE_PATHS.KYC) {
      dispatch(getSumsubToken({
        levelName: kycLevelName
      }))
    // }
    return () => {
      dispatch(setSumsubToken(null))
    }
  }, [pathname, user, kycLevelName])

  const messageHandler = useCallback((data, payload) => {
    // console.log({ data, payload })
  }, [])

  const errorHandler = useCallback((error) => {
    console.log('sumsub error: ', error)
  }, [])

  const accessTokenExpirationHandler = () => {
    const promise = getSumsubTokenService({
      levelName: 'basic-kyc-level'
    })
    return promise
      .then((data) => {
        return data?.token || data
      })
      .catch((error) => {
        console.error('Error refreshing Sumsub token:', error)
        return Promise.reject(error)
      })
  }

  return (
    <main className='main-section'>
      <section className='transaction-section profile-inner-section'>
        <div className='container'>
          <h1 className='section-heading'>Verify Identity</h1>
          {/* <div className='profile-inner-wrap'> */}
          {
            (sumsubTokens && sumsubTokens?.token) ?
              <SumsubWebSdk
                accessToken={sumsubTokens?.token}
                expirationHandler={accessTokenExpirationHandler}
                config={{
                  lang: 'en',
                  country: user?.country || 'USA',
                  email: user?.email,
                  phone: user?.phone || '4989898989'
                }}
                onMessage={messageHandler}
                onError={errorHandler}
              /> :
              <p>Loading...</p>}
          {/* </div> */}
        </div>
      </section>
    </main>
  )
}

export default KycVerification

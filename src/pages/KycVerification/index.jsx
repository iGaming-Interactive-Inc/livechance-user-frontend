import React, { useCallback, useEffect } from 'react'
import SumsubWebSdk from '@sumsub/websdk-react'
import { useDispatch, useSelector } from 'react-redux'
import { getSumsubTokenService } from '../../network/services/sumsub.service'
import { getSumsubToken } from '../../redux-store/redux/thunk/sumsub.thunk'
// import { ROUTE_PATHS } from '../../utils/constants'

const KycVerification = () => {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.user)
  const { sumsubToken, kycLevelName } = useSelector((state) => state.sumsub)

  useEffect(() => {
    if (kycLevelName)
      dispatch(getSumsubToken({ levelName: kycLevelName}))
  }, [kycLevelName])

  const messageHandler = useCallback((data, payload) => {
    console.log('kyc message handler', { data, payload })
  }, [])

  const errorHandler = useCallback((error) => {
    console.log('sumsub error: ', error)
  }, [])
  console.log('sumsub========', { sumsubToken, kycLevelName })

  const accessTokenExpirationHandler = () => {
    const promise = getSumsubTokenService({
      levelName: kycLevelName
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
            (sumsubToken && sumsubToken?.token) ?
              <SumsubWebSdk
                accessToken={sumsubToken?.token}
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

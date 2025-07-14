import React from 'react'
import Home from '../Home'
import { useSelector } from 'react-redux'
// import SubscriptionsPage from '../../components/SubscriptionsPage'
import LandingPage from '../../components/LandingPage'

const LandingPageContainer = () => {
  const { showLandingPage } = useSelector((state) => state.settings)

  return (
    <>
      {showLandingPage ? <LandingPage /> : <Home />}
    </>
  )
}

export default LandingPageContainer

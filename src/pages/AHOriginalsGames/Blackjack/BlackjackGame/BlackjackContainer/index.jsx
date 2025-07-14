import React, { useEffect } from 'react'
import { startLoadingAssets } from '../../../../../GamePixiLogic/Blackjack/scripts/assetsLoad'
import { app } from '../../../../../GamePixiLogic/Blackjack/scripts/appPixi'

const BlackJackContainer = ({ setIsGameAssetLoaded, isGameAssetLoaded, setIsGameUILoaded }) => {
  useEffect(() => {
    document.getElementById('blackjack-container')?.appendChild(app.view)
    if (!isGameAssetLoaded) startLoadingAssets(setIsGameAssetLoaded, setIsGameUILoaded)
  }, [])

  return (
    <div className='blackjack-game-container' id='blackjack-container' />
  )
}

export default BlackJackContainer

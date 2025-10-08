import React, { useEffect, memo, useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import currencyList from '../../../../../../utils/currency.json'
import { useDispatch, useSelector } from 'react-redux'
import { useDeepCompareEffect } from 'react-use'
import { capitalize } from 'lodash'
import { setCurrentRoundId, setPlacedBetsData } from '../../../../../../redux-store/redux-slices/Games/crashGame'
import { setNewAllBets, setUpdateSystemMyBet } from '../../../../../../redux-store/redux-slices/games'
import { getCurrentSelectedCurrencyIcon } from '../../../../../../utils/common-functions'

// Convert the input object to the desired output object
const convertObject = (inputObject) => {
  const outputObject = {}
  // Copy the common properties
  Object.assign(outputObject, {
    id: inputObject.id,
    userId: inputObject.userId,
    createdAt: inputObject.createdAt,
    betAmount: inputObject.betAmount.toString(),
    winningAmount: inputObject.winningAmount.toString(),
    result: inputObject.result,
    currencyId: inputObject.currencyId,
    escapeRate: inputObject.escapeRate
  })

  // Copy the user object
  outputObject.user = {
    userName: inputObject.user.userName
  }

  // Add the game object
  outputObject.game = {
    id: 4,
    name: 'crash'
  }

  return outputObject
}

const CrashGamePlacedBets = props => {
  const {
    crashGameTimerData,
    crashGameGraphTimerData,
    crashGamePlacedBetData,
    user,
    cashoutBetAudio,
    selectedCurrencyCode
  } = props
  const { t } = useTranslation('crashGame')

  const { betHistoryData: placedBets, currentRoundId } = useSelector(state => state?.crashGame)

  const { myCustomGameTransactions } = useSelector(state => state.games)
  const [currentMyBet, setCurrentMyBet] = useState(null)

  const dispatch = useDispatch()

  let currencyListMapObj = {}
  Object.values(currencyList).forEach(ele => {
    currencyListMapObj = {
      ...currencyListMapObj,
      [ele.currencyId]: ele.coinImg
    }
  })

  useEffect(() => {
    if (crashGameGraphTimerData && crashGameGraphTimerData.data.runningStatus) {
      dispatch(setCurrentRoundId(crashGameGraphTimerData.data.roundId))
      if (currentRoundId !== crashGameGraphTimerData.data.roundId) {
        dispatch(setPlacedBetsData([]))
        localStorage.setItem('rollOver', '0')
      }
    }
  }, [crashGameGraphTimerData?.data.runningStatus])

  useEffect(() => {
    if (crashGameTimerData && crashGameTimerData.data.runningStatus) {
      dispatch(setCurrentRoundId(crashGameTimerData.data.roundId))
      if (currentRoundId !== crashGameTimerData.data.roundId) {
        dispatch(setPlacedBetsData([]))
        localStorage.setItem('rollOver', '0')
      }
    }
  }, [crashGameTimerData?.data.runningStatus])

  useDeepCompareEffect(() => {
    if (crashGamePlacedBetData?.data) {
      const placedBetsData = crashGamePlacedBetData.data.filter(
        bet => bet.result !== 'cancel'
      )

      const wonPlacedBets = crashGamePlacedBetData.data.filter(
        bet => bet.result === 'won'
      ).map(bet => convertObject(bet))

      const currentUserBet = placedBetsData?.filter(bet => bet.userId === user?.id)
      if (currentUserBet.length) {
        setCurrentMyBet(currentUserBet[0])
      }
      if (wonPlacedBets?.length) {
        dispatch(setNewAllBets(wonPlacedBets))
      }
      dispatch(setPlacedBetsData(placedBetsData))
    }
  }, [crashGamePlacedBetData])

  useDeepCompareEffect(() => {
    if (currentMyBet && myCustomGameTransactions?.bets.findIndex(bet => bet.id === currentMyBet.id) === -1) {
      const currentBet = convertObject(currentMyBet)
      !!currentBet.result && dispatch(setUpdateSystemMyBet({ latestBets: [currentBet] }))
      if (currentBet?.result === 'won') cashoutBetAudio.play()
    }
  }, [currentMyBet, myCustomGameTransactions])

  const totalBetAmount = useMemo(() => {
    return placedBets.reduce((acc, cum) => acc + cum.betAmount, 0) || 0
  }, [placedBets])

  return (
    <div className='bet-user-history text-white'>
      <div className='d-flex justify-content-between bet-user-head py-1'>
        <div>
          <img src='/assets/images/crash-game/age-icon.png' className='img-fluid me-1' alt='age icon' width='14' />
          <span className='align-text-top'>{placedBets?.length || 0}</span>
        </div>
        <div>
          {/* <img src={`/assets/images/currency/currency-${selectedCurrencyCode || 'default'}.png`} className='img-fluid me-1' alt='selected currency' width='14' /> */}
          {getCurrentSelectedCurrencyIcon()}
          <span className='align-text-top'>{totalBetAmount}</span>
        </div>
      </div>
      <div className='bet-user-body-scroll py-2'>
        <div className='d-grid bet-user-body'>
          {/* row items */}
          {placedBets.map(bet => (
            <React.Fragment key={bet.id}>
              <div className='d-flex'>
                {capitalize(bet?.user?.userName || '') || (
                  <>
                    <img src='/assets/images/crash-game/capa-icon.png' className='img-fluid me-1 align-self-start' alt='age icon' width='14' />
                    {t('fields.hidden')}
                  </>
                )}
              </div>
              <div>{bet?.escapeRate ? `${bet?.escapeRate}x` : '-'}</div>
              <div className='d-flex'>
                <img src={`/assets/images/currency/currency-${selectedCurrencyCode || 'default'}.png`} className='img-fluid me-1 align-self-start' alt='age icon' width='14' />
                {bet?.betAmount || 0}
              </div>
            </React.Fragment>
          ))}
        </div>
        {placedBets?.length === 0 && <div className='no-bet-user d-flex align-items-center justify-content-center'>{t('messages.noCurrentBets')}</div>}
      </div>
    </div>
  )
}

export default memo(CrashGamePlacedBets)

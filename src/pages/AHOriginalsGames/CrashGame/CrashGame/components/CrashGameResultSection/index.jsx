import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { isMobile } from 'react-device-detect'
import { setRoundData } from '../../../../../../redux-store/redux-slices/Users/user'
import { setResultData, setShowCrashGameHistoryModal } from '../../../../../../redux-store/redux-slices/Games/crashGame'
import { getAuthToken } from '../../../../../../utils/common-services/cookie.services'

const CrashGameResultSection = ({ crashGameRoundStoppedData }) => {
  const [placedBets, setPlacedBets] = useState([])
  const { resultData } = useSelector((state) => state?.crashGame)
  const dispatch = useDispatch()
  const isLoggedIn = getAuthToken()
  const betResultHistoryLimit = isMobile ? 3 : 5

  useEffect(() => {
    setPlacedBets(resultData)
  }, [resultData])

  useEffect(() => {
    if (crashGameRoundStoppedData) {
      const crashRate = crashGameRoundStoppedData.data
      dispatch(setResultData([crashRate, ...placedBets]))
    }
  }, [crashGameRoundStoppedData?.data?.roundId])

  useEffect(() => {
    dispatch(setResultData([]))
  }, [isLoggedIn])

  return (
    <>
      <div className='bet-chips-box justify-content-end flex-nowrap'>
        {placedBets?.slice(0, betResultHistoryLimit)?.reverse()?.map(result => (
          <button
            type='button'
            key={result.id}
            className={`border-0 bg-transparent ${parseFloat(result.crashRate) > 2 ? 'status-win' : 'status-lose'
          }`}
            onClick={() => {
              if (isLoggedIn) {
                dispatch(setRoundData(result))
              }
            }}
          >
            {parseFloat(result.crashRate).toFixed(2)}x
          </button>

        ))}
        <button
          type='button'
          className='border-0 bg-transparent status-lose'
          onClick={() => {
            dispatch(setShowCrashGameHistoryModal(true))
          }}
        >
          <img height='20px' width='20px' src='/assets/images/crash-game/history-icon.png' alt='history-icon' />
        </button>
      </div>
    </>
  )
}

export default CrashGameResultSection

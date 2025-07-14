import React, { memo, useCallback, useEffect, useState } from 'react'
import moment from 'moment'
import { useNetworkState } from 'react-use'
import { useSelector } from 'react-redux'
import { capitalize } from 'lodash'
import { crash, resetGame, CenterText, setXaxis, setYaxis, start, startLoading, gettingSignal, setTotalTime } from '../../../../GamePixiLogic/CrashGame/scripts/gameManager'
import { changeSignalStatus } from '../../../../GamePixiLogic/CrashGame/scripts/gameLogic'
import { app } from '../../../../GamePixiLogic/CrashGame/scripts/appPixi'
import { assetsLoaded } from '../../../../GamePixiLogic/CrashGame/scripts/assetsLoad'

const CrashGameTimer = (props) => {
  const {
    crashGameRoundStoppedData,
    crashGameTimerData,
    crashGameGraphTimerData,
    systemGameData,
    launched,
    setLaunched,
    showPlayerResult,
    setVolume,
    gameWiseSounds
  } = props
  const { online } = useNetworkState()

  const { betHistoryData } = useSelector((state) => state?.crashGame)
  const { allCurrencies } = useSelector((state) => state.gameSetting)

  const [placedBets, setPlacedBets] = useState([])
  const [addedPoints, setAddedPoints] = useState([])
  const [cashoutNames, setCashoutNames] = useState([])
  const [restartBeforeTimer, setRestartBeforeTimer] = useState(false)
  const [drawn, setDrawn] = useState(false)

  const getMutliplierBySecTenth = (secTenth) => {
    const x = secTenth
    const startTime = moment().subtract(x / 10, 'seconds')
    const timeGap = moment().diff(startTime)
    const graphTimeCounter = timeGap / 1000
    const payout = calculateCrashRate(graphTimeCounter)
    return payout
  }

  // Calculate crash rate from time to show on current payout in game section
  function calculateCrashRate (time) {
    if (systemGameData?.length) {
      const { maxOdd } = systemGameData[0]
      return Math.min(+Math.pow(2, time * 0.09).toFixed(2), maxOdd)
    }
    return +Math.pow(2, time * 0.09).toFixed(2)
  }

  useEffect(() => {
    document.getElementById('pixi-crash-game') && document.getElementById('pixi-crash-game').appendChild(app.view)
  }, [])

  useEffect(() => {
    changeSignalStatus(online)
  }, [online])

  useEffect(() => {
    if (assetsLoaded) setVolume(gameWiseSounds?.crash)
  }, [assetsLoaded])

  useEffect(() => {
    if (betHistoryData && betHistoryData.length > 0) {
      setPlacedBets(betHistoryData)
    }
  }, [betHistoryData])

  useEffect(() => {
    if (crashGameTimerData && crashGameTimerData?.data?.runningStatus && assetsLoaded) {
      const startTime = crashGameTimerData?.data?.secondTenths * 100
      if (restartBeforeTimer) {
        setRestartBeforeTimer(false)
      }

      startTimer(Math.round(startTime / 1000 * 100) / 100)
    }
  }, [crashGameTimerData?.data?.runningStatus, assetsLoaded])

  useEffect(() => {
    blinkNetworkStatus()
  }, [crashGameTimerData?.data?.seconds])

  useEffect(() => {
    if (crashGameRoundStoppedData && assetsLoaded) {
      const crashedAt = crashGameRoundStoppedData?.data?.crashRate
      CenterText(parseFloat(crashedAt).toFixed(2))
      crash()
      setLaunched(false)
      setCashoutNames([])
    }
  }, [crashGameRoundStoppedData?.data?.roundId, assetsLoaded])

  useEffect(() => {
    let interval
    if (crashGameGraphTimerData && crashGameGraphTimerData?.data?.runningStatus && crashGameGraphTimerData?.data?.secondTenths >= 0 && assetsLoaded) {
      let x = crashGameGraphTimerData?.data?.secondTenths
      interval = setInterval(() => {
        const payout = getMutliplierBySecTenth(x)
        const multi = parseFloat(payout).toFixed(2)
        CenterText(multi)
        blinkNetworkStatus()
        multi > 1.8 && setYaxis(parseFloat(multi) + 0.2)
        x = x + 1
      }, 100)
      const xAxisMax = crashGameGraphTimerData?.data?.secondTenths / 10
      xAxisMax >= 3 && setXaxis(xAxisMax + 1)
      setTotalTime(xAxisMax)

      const payout = getMutliplierBySecTenth(x)

      if (placedBets.length > 0) {
        let winnerArray = [...placedBets]
        winnerArray = winnerArray.filter(
          (ele) => ele.roundId === crashGameGraphTimerData.data.roundId
        )

        for (const winner of winnerArray) {
          if (addedPoints.indexOf(winner.id) === -1 && parseFloat(winner.escapeRate) > 0 && payout > parseFloat(winner.escapeRate)) {
            setAddedPoints((previousPoints) => [...previousPoints, winner.id])
            setCashoutNames((previousPoints) => {
              if (previousPoints.length >= 4) {
                const copyOfAddepoint = [...previousPoints]
                copyOfAddepoint.pop(0)
                return [winner, ...copyOfAddepoint]
              }
              return [winner, ...previousPoints]
            })
          }
        }
      }
    }
    if (crashGameGraphTimerData && !crashGameGraphTimerData?.data?.runningStatus && crashGameGraphTimerData?.data?.secondTenths >= 0 && assetsLoaded) {
      const crashedAt = getMutliplierBySecTenth(crashGameGraphTimerData.secondTenths)
      CenterText(parseFloat(crashedAt).toFixed(2))
      crash()
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [crashGameGraphTimerData?.data?.runningStatus, crashGameGraphTimerData?.data?.secondTenths, assetsLoaded])

  useEffect(() => {
    if (crashGameGraphTimerData && crashGameGraphTimerData?.data?.runningStatus && assetsLoaded) {
      if (crashGameGraphTimerData?.data?.secondTenths > 0 && !launched && !drawn) {
        resetGame()
        start()
        setRestartBeforeTimer(true)
        setDrawn(true)
      } else {
        resetGame()
        start()
        setLaunched(true)
      }
    }
  }, [crashGameGraphTimerData?.data?.runningStatus, assetsLoaded])

  const startTimer = (startTime) => {
    resetGame()
    CenterText('1.0')
    startLoading(startTime * 60)
  }

  const blinkNetworkStatus = () => {
    if (online) {
      gettingSignal()
    }
  }

  const getCashOutNames = useCallback(() => (
    <div className='cashout-container'>
      {cashoutNames?.map((info, idx) => {
        const currencyCode = allCurrencies
          .find((currency) => currency.id === info.currencyId)
          ?.code.toLowerCase()
        return (
          <div className='cashout-box' key={idx}>
            <img
              src='/assets/images/common/user.png'
              className='img-fluid user-img'
              alt='Secret'
            />
            <span className='user-text'>{capitalize(info?.user?.userName) || 'Hidden'}</span>
            <img
              src={`/assets/images/currency/currency-${currencyCode}.png`}
              className='img-fluid'
              alt='Currency'
            />
            <span className='cashout-currency'>{`${currencyCode?.toUpperCase()} ${info?.winningAmount}`}
            </span>
          </div>
        )
      })}
    </div>
  ), [cashoutNames])

  return (
    <>
      <div className='game-holder crash-game-container d-flex align-items-end'>
        <div
          className='crash-game game-container p-3 p-lg-0'
        >
          <div id='pixi-crash-game' />
        </div>
        {showPlayerResult && getCashOutNames()}
      </div>
    </>
  )
}

export default memo(CrashGameTimer)

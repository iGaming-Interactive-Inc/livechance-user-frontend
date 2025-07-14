import React, { useEffect, memo } from 'react'
import currencyList from '../../utils/currency.json'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { setTopBetsData } from '../../redux-store/redux-slices/Games/crashGame'

const CrashGameTopBets = (props) => {
  const { t } = useTranslation('betHistory')
  const { crashGameTopBetData } = props

  const { betTopHistoryData: placedBets } = useSelector((state) => state?.crashGame)
  const { allCurrencies } = useSelector((state) => state.gameSetting)

  const dispatch = useDispatch()

  let currencyListMapObj = {}
  Object.values(currencyList).forEach(ele => {
    currencyListMapObj = {
      ...currencyListMapObj,
      [ele.currencyId]: ele.coinImg
    }
  })

  useEffect(() => {
    if (crashGameTopBetData) {
      const placedBetsData = crashGameTopBetData.data.rows
      dispatch(setTopBetsData(placedBetsData))
    }
  }, [crashGameTopBetData])

  let maxNoOfDigitsAfterDecimalForbetAmt = 0
  let maxNoOfDigitsAfterDecimalForProfit = 0

  if (placedBets && placedBets.length > 0) {
    placedBets.forEach(bets => {
      const bet = bets.bet
      if (parseFloat(bet.betAmount).toFixed(8).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1] &&
        parseFloat(bet.betAmount).toFixed(8).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length > maxNoOfDigitsAfterDecimalForbetAmt) {
        maxNoOfDigitsAfterDecimalForbetAmt = parseFloat(bet.betAmount).toFixed(8).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length
      }
    })
    placedBets.forEach(bets => {
      const bet = bets.bet
      if (parseFloat(bet.escapeRate) > 0) {
        const profit = parseFloat(bet.winningAmount) - parseFloat(bet.betAmount)
        if (parseFloat(profit).toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1] &&
          parseFloat(profit).toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length > maxNoOfDigitsAfterDecimalForProfit) {
          maxNoOfDigitsAfterDecimalForProfit = parseFloat(profit).toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length
        }
      }
    })
  }

  return (
    <div className='col-12 col-lg-3'>
      <div className='game-table-wrap'>
        <div className='table-responsive'>
          <table className='table table-striped'>
            <thead>
              <tr>
                <th className='text-center text-uppercase'>{t('placedBets.title.user')}</th>
                <th className='text-center text-uppercase'>{t('placedBets.title.escape')}</th>
                <th className='text-center text-uppercase'>{t('placedBets.title.bet')}</th>
                <th className='text-center text-uppercase'>{t('placedBets.title.profit')}</th>
              </tr>
            </thead>
            <tbody>
              {
                placedBets.length > 0
                  ? (
                      placedBets.map(bets => {
                        const betEle = bets.bet
                        const currentCode = allCurrencies?.find(ele => (ele.id) === betEle?.currencyId)?.code.toLowerCase()
                        return (
                          <tr key={betEle.id}>
                            <td className='text-center'>{betEle?.user?.userName ? betEle?.user.userName : betEle?.userId}</td>
                            <td className='text-center'>{parseFloat(betEle.escapeRate) > 0 ? `${betEle.escapeRate}x` : '-'}</td>
                            <td className='text-center'>{parseFloat(betEle.betAmount).toFixed(maxNoOfDigitsAfterDecimalForbetAmt)}{betEle.currencyId && <img className='pl-1' width='20px' src={currencyList[currentCode]?.coinImg} />}</td>
                            <td className='text-center'>{parseFloat(betEle.escapeRate) > 0 ? (parseFloat(betEle.winningAmount) - parseFloat(betEle.betAmount)).toFixed(maxNoOfDigitsAfterDecimalForProfit) : '0'}{betEle.currencyId && <img className='pl-1' width='20px' src={currencyList[currentCode]?.coinImg} />}</td>
                          </tr>

                        )
                      }))
                  : (
                    <tr><td colSpan='7' className='text-center'> {t('placedBets.noPlacedBet')} </td></tr>
                    )
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default memo(CrashGameTopBets)

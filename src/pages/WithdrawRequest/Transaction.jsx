import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useDispatch, useSelector } from 'react-redux'
import { useToast } from '../../components/CustomAddToast'
import Loader from '../../components/Loader'
import Pagination from '../../components/Pagination'
import TransactionHistory from '../../components/TransactionHistory'
import { getUserTransactions } from '../../redux-store/redux/thunk/Users/User'
import { LOADER, PAGINATION_LIMIT } from '../../utils/constants'
import currencyList from '../../utils/currency.json'
import { momentConvertInTime } from '../../utils/helper'

const Transaction = () => {
  const { t } = useTranslation('transaction')
  const dispatch = useDispatch()

  const [activeTab, setActiveTab] = useState('deposit')
  const [currentOffset, setCurrentOffset] = useState(0)
  const [showPagination, setShowPagination] = useState(false)
  const [showNextBtn, setShowNextBtn] = useState(true)
  const { transactions } = useSelector((state) => state.user)

  const loading = false
  const { addToast } = useToast()

  useEffect(async () => {
    dispatch(getUserTransactions({
      limit: PAGINATION_LIMIT,
      offset: currentOffset,
      transactionType: 'deposit'
    }, addToast))
  }, [])

  useEffect(() => {
    switch (activeTab) {
      case 'mybets': {
        if (transactions?.rows.length || currentOffset > 0) {
          setShowPagination(true)
          if (transactions?.length < PAGINATION_LIMIT) {
            setShowNextBtn(true)
          } else {
            setShowNextBtn(false)
          }
        } else {
          setShowPagination(false)
        }
        break
      }

      default: {
        if (transactions?.rows?.length || currentOffset > 0) {
          setShowPagination(true)
          if (transactions?.rows?.length < PAGINATION_LIMIT) {
            setShowNextBtn(true)
          } else {
            setShowNextBtn(false)
          }
        } else {
          setShowPagination(false)
        }
        break
      }
    }
  }, [activeTab])

  let currencyListMapObj = {}

  Object.values(currencyList).forEach(ele => {
    currencyListMapObj = {
      ...currencyListMapObj,
      [ele.currencyId]: ele.coinImg
    }
  })

  const onTabChange = async (tab) => {
    setActiveTab(tab)
    setCurrentOffset(0)
    switch (tab) {
      case 'mybets': {
        dispatch(getUserTransactions({
          limit: PAGINATION_LIMIT,
          offset: 0,
          transactionType: 'mybets'
        }, addToast))

        break
      }
      case 'deposit': {
        dispatch(getUserTransactions({
          limit: PAGINATION_LIMIT,
          offset: 0,
          transactionType: 'deposit'
        }, addToast))

        break
      }

      case 'cashout': {
        dispatch(getUserTransactions({
          limit: PAGINATION_LIMIT,
          offset: 0,
          transactionType: 'withdraw'
        }, addToast))

        break
      }

      case 'bonus': {
        dispatch(getUserTransactions({
          limit: PAGINATION_LIMIT,
          offset: 0,
          transactionType: 'bonus'
        }, addToast))

        break
      }

      case 'jackpot': {
        dispatch(getUserTransactions({
          limit: PAGINATION_LIMIT,
          offset: 0,
          transactionType: 'jackpot'
        }, addToast))

        break
      }
    }
  }

  const onPageChange = async (offsetData) => {
    switch (activeTab) {
      case 'mybets': {
        dispatch(getUserTransactions({
          limit: PAGINATION_LIMIT,
          offset: offsetData,
          transactionType: 'mybets'
        }, addToast))

        setCurrentOffset(offsetData)
        break
      }

      case 'deposit': {
        dispatch(getUserTransactions({
          limit: PAGINATION_LIMIT,
          offset: 0,
          transactionType: 'deposit'
        }, addToast))

        setCurrentOffset(offsetData)
        break
      }

      case 'cashout': {
        dispatch(getUserTransactions({
          limit: PAGINATION_LIMIT,
          offset: 0,
          transactionType: 'withdraw'
        }, addToast))

        setCurrentOffset(offsetData)
        break
      }

      case 'bonus': {
        dispatch(getUserTransactions({
          limit: PAGINATION_LIMIT,
          offset: 0,
          transactionType: 'bonus'
        }, addToast))
        setCurrentOffset(offsetData)
        break
      }

      default: addToast({ message: t('wentWrong'), appearance: 'error' })
    }
  }

  const betData = transactions ? transactions.MyBets : []

  let maxNoOfDigitsAfterDecimalForProfit = 0
  let maxNoOfDigitsAfterDecimalForbetAmt = 0

  let betDataCopy = JSON.parse(JSON.stringify(betData))

  if (betDataCopy && betDataCopy.length > 0) {
    betDataCopy = betDataCopy.filter(ele => ele.bet)

    betDataCopy = betDataCopy.map(ele => {
      const profit = ele.bet.winningAmount - ele.bet.betAmount
      return { ...ele, bet: { ...ele.bet, profit: profit } }
    })

    betDataCopy.forEach(data => {
      if (data.bet.profit.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1] &&
        data.bet.profit.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length > maxNoOfDigitsAfterDecimalForProfit) {
        maxNoOfDigitsAfterDecimalForProfit = data.bet.profit.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length
      }
      if (data.bet.betAmount.toFixed(8).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1] &&
        data.bet.betAmount.toFixed(8).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length > maxNoOfDigitsAfterDecimalForbetAmt) {
        maxNoOfDigitsAfterDecimalForbetAmt = data.bet.betAmount.toFixed(8).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length
      }
    })
  }

  const gameIcon = {
    CrashGameBet: {
      url: './img/crash-game.png',
      width: '20px',
      height: '32px',
      className: 'ml-2'
    },
    DiceGameBet: {
      url: './img/dice.png',
      width: '40px',
      height: '30px'
    }
  }

  return (
    <>

      <ul className='nav nav-pills mb-4' id='myTab' role='tablist'>
        <li className='nav-item'>
          <a className={`nav-link cursor-pointer ${activeTab === 'mybets' ? 'active' : ''}`} id='bets-tab' data-bs-toggle='pill' onClick={() => onTabChange('mybets')}>{t('tabs.myBets')}</a>
        </li>
        <li className='nav-item'>
          <a className={`nav-link cursor-pointer ${activeTab === 'deposit' ? 'active' : ''}`} id='deposit-tab' data-bs-toggle='pill' onClick={() => onTabChange('deposit')}>{t('tabs.deposit')}</a>
        </li>
        <li className='nav-item'>
          <a className={`nav-link cursor-pointer ${activeTab === 'cashout' ? 'active' : ''}`} id='cashout-tab' data-bs-toggle='pill' onClick={() => onTabChange('cashout')}>{t('tabs.cashout')}</a>
        </li>

      </ul>
      <div className='transaction-theme-card'>
        <div className='tab-content' id='myTabContent'>
          {activeTab === 'mybets'
            ? (
              <div className='tab-pane fade show active' id='bets' role='tabpanel' aria-labelledby='bets-tab'>
                <div className='table-responsive'>
                  <table className='table table-striped'>
                    <thead>
                      <tr>
                        {!!transactions?.MyBets?.length && (<th>&nbsp;</th>)}
                        <th>{t('transaction.betId')}</th>
                        <th className='text-center'>{t('transaction.user')}</th>
                        <th className='text-center'>{t('transaction.payout')}</th>
                        <th className='text-center'>{t('transaction.amount')}</th>
                        <th className='text-center'>{t('transaction.time')}</th>
                        <th className='text-right'>{t('transaction.profit')}</th>
                      </tr>

                    </thead>
                    <tbody>
                      {betDataCopy?.length
                        ? betDataCopy?.map(data => {
                            const currentCode = data.user.Wallets?.find(ele => parseInt(ele.currencyId) === data?.bet?.currencyId)?.Currency?.code.toLowerCase()
                            return (
                              <tr key={data.id.toString()}>
                                <td className='text-center text-uppercase'>
                                  <img alt='' src={gameIcon[data.gameType]?.url} width={gameIcon[data.gameType]?.width} height={gameIcon[data.gameType]?.height} className={gameIcon[data.gameType]?.className} />
                                </td>
                                <td className='text-center text-uppercase'>{data.gameId}</td>
                                <td className='text-center text-uppercase'>{data.user.userName ? data.user.userName : data.user.firstName}</td>
                                {data.gameType === 'CrashGameBet'
                                  ? <td className='text-center text-uppercase'>{data.bet.profit > 0 ? <span>{parseFloat(data.bet.escapeRate) > 0 ? data.bet.escapeRate : data.bet.autoRate}</span> : <span>0</span>}</td>
                                  : <td className='text-center text-uppercase'>{data.bet.winningMultiplier}</td>}
                                <td className='text-center text-uppercase'>
                                  <div className='d-flex justify-content-center '>
                                    {data.bet.betAmount.toFixed(maxNoOfDigitsAfterDecimalForbetAmt)}
                                    <div>
                                      <img alt='' height='18' width='18' src={currencyList[currentCode]?.coinImg} className='mx-1 p-0' />
                                    </div>
                                  </div>
                                </td>
                                <td className='text-center text-uppercase'>{momentConvertInTime(data.createdAt)}</td>
                                <td>
                                  <div className='d-flex justify-content-end'>
                                    {data.bet.profit.toFixed(maxNoOfDigitsAfterDecimalForProfit)}
                                    <div>
                                      <img alt='' height='18' width='18' src={currencyList[currentCode]?.coinImg} className='mx-1 p-0' />
                                    </div>
                                  </div>
                                </td>
                              </tr>

                            )
                          })
                        : (
                          <tr className='text-center'>
                            <td colSpan='6'>
                              {loading
                                ? (
                                  <Loader component={LOADER.TABLE_CELL} />
                                  )
                                : (t('depositWithdrawTX.noData'))}
                            </td>
                          </tr>
                          )}
                    </tbody>

                  </table>
                </div>
              </div>
              )
            : (
              <TransactionHistory transactionData={transactions?.Transactions} loading={false} />
              )}
        </div>
      </div>
      {showPagination && (<Pagination currentOffset={currentOffset} onPageChange={onPageChange} disableNext={showNextBtn} />)}
      {/* </section> */}

    </>

  )
}

export default Transaction

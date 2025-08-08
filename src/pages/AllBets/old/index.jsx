import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { sortBy } from 'lodash'
import { useDispatch, useSelector } from 'react-redux'
import { useToast } from '../../../components/CustomAddToast'
import Loader from '../../components/Loader'
import { setCurrentRoundId, setPlacedBetsData } from '../../redux-store/redux-slices/Games/crashGame'
import { setTransactions } from '../../redux-store/redux-slices/Users/user'
import { getUserPlacedBets } from '../../redux-store/redux/thunk/Users/User'
import { getAuthToken } from '../../utils/common-services/cookie.services'
import { BET_RESULT, LOADER, PAGINATION_LIMIT_FOR_ALL_BETS, TAB_SELECTION } from '../../utils/constants'
import currencyList from '../../utils/currency.json'
import CrashGamePlacedBets from '../CrashGamePlacedBets'

const CrashGameAllBets = (props) => {
  const { t } = useTranslation('transaction')
  const isLoggedIn = getAuthToken()
  const { crashGameTimerData, crashGameGraphTimerData, crashGamePlacedBetData, game } = props

  const dispatch = useDispatch()

  const [activeTab, setActiveTab] = useState('mybets')
  const [activeAllBetsTab, setActiveAllBetsTab] = useState(TAB_SELECTION.previous)
  const [filterActiveTab, setfilterActiveTab] = useState('hugeWins')
  const { transactions, user, transactionLoading, currentRoundId } = useSelector((state) => state.user)
  const { diceBetHistory } = useSelector((state) => state?.diceGame)
  const { allCurrencies } = useSelector((state) => state.gameSetting)
  const { addToast } = useToast()

  const fetchAllBetsData = (offset) => {
    dispatch(getUserPlacedBets({
      limit: PAGINATION_LIMIT_FOR_ALL_BETS,
      offset,
      transactionType: 'allbets'
    }, addToast))
  }
  useEffect(() => {
    fetchAllBetsData(0)

    // Set user to redux
    return () => {
      const transaction = {
        rows: [],
        count: 0
      }
      dispatch(setTransactions(transaction))
    }
  }, [])

  // useEffect(() => {
  //   if (game === 'dice') {
  //     dispatch(getDiceGameBetRecord({ addToast }))
  //   }
  // }, [game, betResult?.id])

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

  useEffect(() => {
    if (crashGamePlacedBetData) {
      const placedBetsData = crashGamePlacedBetData?.data?.filter(bet => bet.result !== 'cancel')
      dispatch(setPlacedBetsData(placedBetsData))
    }
  }, [crashGamePlacedBetData])

  useEffect(() => {
    if (crashGamePlacedBetData && crashGamePlacedBetData.data.length > 0) {
      const newData = []
      crashGamePlacedBetData.data.forEach((data) => {
        const isFound = transactions?.rows?.some(element => {
          if (element.id === data.id) {
            return true
          }
          return false
        })
        if (!isFound && (data?.result !== null)) {
          newData.push(data)
        }
      })
      if (newData.length) {
        if (activeTab === 'topbets') {
          let copyofTransaction = {
            rows: [],
            count: 0
          }
          if (transactions?.rows) {
            copyofTransaction = {
              rows: [...newData, ...transactions?.rows],
              count: transactions.count + newData.length
            }
          } else {
            copyofTransaction = {
              rows: [...newData],
              count: newData?.length
            }
          }
          const sortedTransaction = sortBy(copyofTransaction?.rows, ['betAmount'])
          copyofTransaction.rows = sortedTransaction?.reverse()
          dispatch(setTransactions(copyofTransaction))
        } else if (activeTab === 'mybets' || activeTab === 'allbets') {
          let copyofTransaction = {
            rows: [],
            count: 0
          }
          if (transactions?.rows) {
            copyofTransaction = {
              rows: [...newData, ...transactions?.rows],
              count: transactions.count + newData.length
            }
          } else {
            copyofTransaction = {
              rows: [...newData],
              count: newData?.length
            }
          }
          copyofTransaction.rows = copyofTransaction?.rows?.slice(0, PAGINATION_LIMIT_FOR_ALL_BETS)
          dispatch(setTransactions(copyofTransaction))
        }
      }
    }
  }, [crashGamePlacedBetData])

  let currencyListMapObj = {}

  Object.values(currencyList).forEach(ele => {
    currencyListMapObj = {
      ...currencyListMapObj,
      [ele.currencyId]: ele.coinImg
    }
  })

  const onFilterChange = async (tab, type) => {
    setfilterActiveTab(tab)
    // setCurrentOffset(0)
    dispatch(getUserPlacedBets({
      limit: PAGINATION_LIMIT_FOR_ALL_BETS,
      offset: 0,
      transactionType: 'topbets',
      type: type
    }, addToast))
  }

  const onTabChange = async (tab) => {
    setActiveTab(tab)
    // setCurrentOffset(0)
    if (tab !== activeTab) {
      const transaction = {
        rows: [],
        count: 0
      }
      dispatch(setTransactions(transaction))
    }
    switch (tab) {
      case 'mybets': {
        dispatch(getUserPlacedBets({
          limit: PAGINATION_LIMIT_FOR_ALL_BETS,
          offset: 0,
          transactionType: 'mybets'
        }, addToast))

        break
      }

      case 'topbets': {
        dispatch(getUserPlacedBets({
          limit: PAGINATION_LIMIT_FOR_ALL_BETS,
          offset: 0,
          transactionType: 'topbets',
          type: 'HUGE_WIN'
        }, addToast))

        break
      }
      case 'allbets': {
        setActiveAllBetsTab(TAB_SELECTION.previous)
        fetchAllBetsData(0)
        break
      }
    }
  }

  const myBetsRecord = () => {
    return (

      <div id='myBet' className='tab-pane show active'>
        <div className='balance-text-box align-items-center mb-2'>
          <span className='text text-white'>
            {t('transaction.total')}{': '}{transactions?.count ? transactions?.count : 0}
          </span>
        </div>
        <div>
          <table className='table text-center mb-0 table-default'>
            <thead>
              <tr>
                <th className='text-center'>{t('transaction.user')}</th>
                <th scope='col'>{t('transaction.bet')}</th>
                <th scope='col'>{t('transaction.multix')}</th>
                <th scope='col'>{t('transaction.cashout')}</th>
              </tr>
            </thead>
            <tbody>
              {betDataCopy?.length && isLoggedIn
                ? betDataCopy?.map(data => {
                    const currentCode = user && user.wallets?.find(ele => ele.currencyId === data?.currencyId)?.currency?.code.toLowerCase()
                    return (
                      <tr className={data?.profit > 0 ? 'selected' : ''} key={data.id.toString()}>
                        <td className='text-center text-uppercase'>{user && user?.userName ? user?.userName : '-'}</td>
                        <td className='text-center text-uppercase'>
                          <div className='d-flex justify-content-center '>
                            {data.betAmount.toFixed(maxNoOfDigitsAfterDecimalForbetAmt)}
                            <div>
                              <img alt='' height='18' width='18' src={currencyList[currentCode]?.coinImg} className='mx-1 p-0' />
                            </div>
                          </div>
                        </td>

                        <td className='text-center'>{data.profit > 0 ? <span className='badge-text'>{parseFloat(data.escapeRate) > 0 ? data.escapeRate : data.autoRate}x</span> : <span>0x</span>}</td>
                        <td>
                          {data?.winningAmount > 0
                            ? (
                              <div className={`d-flex justify-content-center ${data.winningAmount.toFixed(maxNoOfDigitsAfterDecimalForProfit) ? 'table-data-success' : ''}`}>
                                {data.winningAmount.toFixed(maxNoOfDigitsAfterDecimalForProfit)}
                                <div>
                                  <img alt='' height='18' width='18' src={currencyList[currentCode]?.coinImg} className='mx-1 p-0' />
                                </div>
                              </div>
                              )
                            : <div className='d-flex justify-content-center'>- </div>}
                        </td>
                        {/* <td>
                          <div
                            className='img-box' onClick={() => {
                              dispatch(setRoundData(data?.crashGameRoundDetail))
                            }}
                          >
                            <img src='/assets/images/stock-images/fair.png' className='fairness-icon-Button img-fluid' alt='Fairness Img' />
                          </div>
                        </td> */}
                      </tr>

                    )
                  })
                : (
                  <tr className='text-center'>
                    <td colSpan='6'>
                      {transactionLoading
                        ? (
                          <Loader component={LOADER.TABLE_CELL} />
                          )
                        : isLoggedIn ? (t('depositWithdrawTX.noData')) : <p>Login Required</p>}
                    </td>
                  </tr>
                  )}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  const diceBetsRecord = () => {
    return (

      <div id='myDiceBet' className='tab-pane  show active'>
        <div className='balance-text-box align-items-center mb-2'>
          <span className='text text-white'>
            {t('transaction.total')}: {diceBetHistory?.count ? diceBetHistory?.count : 0}
          </span>
        </div>
        <div>
          <table className='table text-center mb-0 table-default'>
            <thead>
              <tr>
                <th className='text-center'>{t('transaction.user')}</th>
                <th scope='col'>{t('transaction.bet')}</th>
                <th scope='col'>{t('transaction.multix')}</th>
                <th scope='col'>{t('transaction.cashout')}</th>
              </tr>
            </thead>
            <tbody>
              {diceBetHistory?.rows?.length
                ? diceBetHistory?.rows?.map(data => {
                    const currentCode = user && user.wallets?.find(ele => ele.currencyId === data?.currencyId)?.currency?.code.toLowerCase()
                    return (
                      <tr className={data?.profit > 0 ? 'selected' : ''} key={data.id.toString()}>
                        <td className='text-center text-uppercase'>{user && user.userName ? user.userName : '-'}</td>
                        <td className='text-center text-uppercase'>
                          <div className='d-flex justify-content-center '>
                            {parseFloat(data?.betAmount)?.toFixed(2)}
                            <div>
                              <img alt='' height='18' width='18' src={currencyList[currentCode]?.coinImg} className='mx-1 p-0' />
                            </div>
                          </div>
                        </td>

                        <td className='text-center'>{data?.result === BET_RESULT.WON ? <span className='badge-text'>{parseFloat(data?.winningAmount / data?.betAmount)?.toFixed(2)}x</span> : <span>0x</span>}</td>
                        <td>
                          {parseFloat(data?.winningAmount) > 0
                            ? (
                              <div className={`d-flex justify-content-end ${data?.winningAmount ? 'table-data-success' : ''}`}>
                                {parseFloat(data?.winningAmount).toFixed(2)}
                                <div>
                                  <img alt='' height='18' width='18' src={currencyList[currentCode]?.coinImg} className='mx-1 p-0' />
                                </div>
                              </div>
                              )
                            : <div className='d-flex justify-content-center'>- </div>}
                        </td>
                      </tr>

                    )
                  })
                : (
                  <tr className='text-center'>
                    <td colSpan='6'>
                      {transactionLoading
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
  }

  const topBetsRecord = () => {
    return (

      <div id='topBet' className='tab-pane fade show active'>
        <div className='balance-text-box align-items-center mb-2'>
          <span className='text text-white'>
            {t('transaction.total')}: {transactions?.count ? transactions?.count : 0}
          </span>
        </div>
        <div className='bet-btn-box green-btn-box mb-2'>
          <button
            type='button'
            className={`btn betBtn btn-secondary greenBtn ${filterActiveTab === 'hugeWins' ? 'active' : ''}`}
            onClick={() => onFilterChange('hugeWins', 'HUGE_WIN')}
          >
            {t('transaction.filter.HugeWins')}
          </button>
          <button
            type='button'
            className={`btn betBtn btn-secondary greenBtn ${filterActiveTab === 'biggestWins' ? 'active' : ''}`}
            onClick={() => onFilterChange('biggestWins', 'BIGGEST_WIN')}

          >
            {t('transaction.filter.BiggestWins')}
          </button>
          <button
            type='button'
            className={`btn betBtn btn-secondary greenBtn ${filterActiveTab === 'multipliers' ? 'active' : ''}`}
            onClick={() => onFilterChange('multipliers', 'MULTIPLIER')}
          >
            {t('transaction.filter.Multipliers')}
          </button>
        </div>
        <div>
          <table className='table text-center mb-0 table-default'>
            <thead>
              <tr>
                <th scope='col'>{t('transaction.user')}</th>
                <th scope='col'>{t('transaction.cashout')}</th>
                <th scope='col'>{t('transaction.win')}</th>
              </tr>
            </thead>

            <tbody>
              {betDataCopy?.length
                ? betDataCopy?.map(data => {
                    const currentCode = allCurrencies?.find(ele => ele.id === data?.currencyId)?.code.toLowerCase()
                    return (
                      <tr key={data.id.toString()}>
                        <td className='text-center text-uppercase'>{data?.user?.firstName ? data?.user?.firstName : data?.user?.userName ? data?.user?.userName : 'unknown'}</td>
                        <td>
                          <span className='badge-text purpleBg justify-content-center '>
                            ${data?.winningAmount && data?.winningAmount?.toFixed(maxNoOfDigitsAfterDecimalForProfit)}
                          </span>
                        </td>
                        <td>
                          {data?.profit > 0
                            ? (
                              <div className={`d-flex justify-content-center ${data.profit ? 'table-data-success' : ''}`}>
                                {data.profit.toFixed(maxNoOfDigitsAfterDecimalForProfit)}
                                <div>
                                  <img alt='' height='18' width='18' src={currencyList[currentCode]?.coinImg} className='mx-1 p-0' />
                                </div>
                              </div>
                              )
                            : <div className='d-flex justify-content-center'>0 </div>}
                        </td>
                        {/* <td>
                          <div
                            className='img-box' onClick={() => {
                              dispatch(setRoundData(data?.crashGameRoundDetail))
                            }}
                          >
                            <img
                              src='/assets/images/stock-images/fair.png' className='fairness-icon-Button img-fluid' alt='Fairness Img'
                              data-toggle='tooltip'
                              data-placement='Tooltip on right'
                              title='Provable Fair'
                            />
                          </div>
                        </td> */}
                      </tr>

                    )
                  })
                : (
                  <tr className='text-center'>
                    <td colSpan='6'>
                      {transactionLoading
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
  }
  const betData = transactions ? transactions?.rows : []

  let maxNoOfDigitsAfterDecimalForProfit = 0
  let maxNoOfDigitsAfterDecimalForbetAmt = 0

  let betDataCopy = betData && JSON.parse(JSON.stringify(betData))

  if (betDataCopy && betDataCopy.length > 0) {
    betDataCopy = betDataCopy.map(ele => {
      const profit = ele.winningAmount - ele.betAmount
      return { ...ele, profit: profit }
    })

    betDataCopy.forEach(data => {
      if (data.profit.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1] &&
        data.profit.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length > maxNoOfDigitsAfterDecimalForProfit) {
        maxNoOfDigitsAfterDecimalForProfit = data.profit.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length
      }
      if (data.betAmount.toFixed(8).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1] &&
        data.betAmount.toFixed(8).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length > maxNoOfDigitsAfterDecimalForbetAmt) {
        maxNoOfDigitsAfterDecimalForbetAmt = data.betAmount.toFixed(8).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length
      }
    })
  }
  return (
    <>
      <div className='d-flex mt-3'>
        <div className='nav-box mx-auto ms-md-0'>
          <ul className='nav nav-pills mx-auto' role='tablist'>
            <li className='nav-item'>
              <a className={`nav-link ${user ? '' : 'disabled'} cursor-pointer ${activeTab === 'mybets' ? 'active' : ''}`} id='bets-tab' data-bs-toggle='pill' onClick={() => onTabChange('mybets')}>{t('tabs.myBets')}</a>

            </li>
            <li className='nav-item'>
              <a className={`nav-link cursor-pointer ${activeTab === 'allbets' ? 'active' : ''}`} id='deposit-tab' data-bs-toggle='pill' onClick={() => onTabChange('allbets')}>{t('tabs.allbets')}</a>

            </li>
            <li className='nav-item'>
              <a className={`nav-link cursor-pointer ${activeTab === 'topbets' ? 'active' : ''}`} id='cashout-tab' data-bs-toggle='pill' onClick={() => onTabChange('topbets')}>{t('tabs.topbets')}</a>

            </li>
          </ul>
        </div>
      </div>
      <div className='tab-content mt-3'>

        {activeTab === 'allbets' && <CrashGamePlacedBets
          crashGameTimerData={crashGameTimerData}
          crashGameGraphTimerData={crashGameGraphTimerData}
          crashGamePlacedBetData={crashGamePlacedBetData}
          activeAllBetsTab={activeAllBetsTab}
          setActiveAllBetsTab={setActiveAllBetsTab}
          transactions={transactions}
          transactionLoading={transactionLoading}
                                    />}

        {game === 'dice'
          ? activeTab === 'mybets' && diceBetsRecord()
          : activeTab === 'mybets' && myBetsRecord()}
        {activeTab === 'topbets' && topBetsRecord()}

      </div>
    </>

  )
}

export default CrashGameAllBets

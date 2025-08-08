import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useDispatch, useSelector } from 'react-redux'
import { useToast } from '../../components/CustomAddToast'
import Loader from '../../components/Loader'
import Pagination from '../../components/Pagination'
import TransactionHistory from '../../components/TransactionHistory'
import { setTransactions } from '../../redux-store/redux-slices/Users/user'
import { getUserPlacedBets, getUserTransactions } from '../../redux-store/redux/thunk/Users/User'
import { LOADER, PAGINATION_LIMIT } from '../../utils/constants'
import currencyList from '../../utils/currency.json'
import { momentConvertInTime } from '../../utils/helper'

const Transaction = () => {
  const { t } = useTranslation('transaction')
  const dispatch = useDispatch()

  const [activeTab, setActiveTab] = useState('cashout')
  const [currentOffset, setCurrentOffset] = useState(0)
  const [showPagination, setShowPagination] = useState(false)
  const [showNextBtn, setShowNextBtn] = useState(true)
  const { transactions, user, transactionLoading } = useSelector((state) => state.user)

  const { addToast } = useToast()

  useEffect(async () => {
    dispatch(getUserTransactions({
      limit: PAGINATION_LIMIT,
      offset: currentOffset,
      transactionType: 'mybets'
    }, addToast))
  }, [])

  useEffect(() => {
    switch (activeTab) {
      case 'mybets': {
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
  }, [activeTab, transactions])

  let currencyListMapObj = {}

  Object.values(currencyList).forEach(ele => {
    currencyListMapObj = {
      ...currencyListMapObj,
      [ele.currencyId]: ele.coinImg
    }
  })

  const onTabChange = async (tab) => {
    const transaction = {
      rows: [],
      count: 0
    }
    dispatch(setTransactions(transaction))
    setActiveTab(tab)
    setCurrentOffset(0)
    switch (tab) {
      case 'mybets': {
        dispatch(getUserPlacedBets({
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
          transactionType: 'cashout'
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
        dispatch(getUserPlacedBets({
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
          offset: offsetData,
          transactionType: 'deposit'
        }, addToast))

        setCurrentOffset(offsetData)
        break
      }

      case 'cashout': {
        dispatch(getUserTransactions({
          limit: PAGINATION_LIMIT,
          offset: offsetData,
          transactionType: 'cashout'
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

  const betData = transactions ? transactions.rows : []

  let maxNoOfDigitsAfterDecimalForProfit = 0
  let maxNoOfDigitsAfterDecimalForbetAmt = 0

  let betDataCopy = betData && JSON.parse(JSON.stringify(betData))

  if (betDataCopy && betDataCopy.length > 0) {
    betDataCopy = betDataCopy.map(ele => {
      const profit = ele?.winningAmount - ele?.betAmount
      return { ...ele, profit: profit }
    })

    betDataCopy.forEach(data => {
      if (data.profit?.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1] &&
        data.profit?.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length > maxNoOfDigitsAfterDecimalForProfit) {
        maxNoOfDigitsAfterDecimalForProfit = data.profit?.toFixed(10).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length
      }
      if (data.betAmount?.toFixed(8).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1] &&
        data.betAmount?.toFixed(8).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length > maxNoOfDigitsAfterDecimalForbetAmt) {
        maxNoOfDigitsAfterDecimalForbetAmt = data.betAmount.toFixed(8).replace(/(\.[0-9]*[1-9])0+$|\.0*$/, '$1').split('.')[1].length
      }
    })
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
                        <th style={{ whiteSpace: 'nowrap' }}>{t('transaction.betId')}</th>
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
                            const currentCode = user && user.wallets?.find(ele => ele.currencyId === data?.currencyId)?.currency?.code.toLowerCase()
                            return (
                              <tr key={data.id.toString()}>
                                <td className='text-center text-uppercase'>
                                  {data.id}
                                </td>
                                <td className='text-center text-uppercase'>{user?.userName ? user.userName : 'unknown'}</td>
                                <td className='text-center text-uppercase'>{data?.profit > 0 ? <span>{parseFloat(data.escapeRate) > 0 ? data.escapeRate : data.autoRate}</span> : <span>0</span>}</td>
                                <td className='text-center text-uppercase'>
                                  <div className='d-flex justify-content-center '>
                                    {data.betAmount.toFixed(maxNoOfDigitsAfterDecimalForbetAmt)}
                                    <div>
                                      <img alt='' height='18' width='18' src={currencyList[currentCode]?.coinImg} className='mx-1 p-0' />
                                    </div>
                                  </div>
                                </td>
                                <td className='text-center text-uppercase'>{momentConvertInTime(data.createdAt)}</td>
                                <td>
                                  <div className='d-flex'>
                                    {data.profit?.toFixed(maxNoOfDigitsAfterDecimalForProfit)}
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
            : (
              <TransactionHistory transactionData={transactions?.rows} loading={transactionLoading} />
              )}
        </div>
      </div>
      {showPagination && (<Pagination currentOffset={currentOffset} onPageChange={onPageChange} disableNext={showNextBtn} />)}

    </>

  )
}

export default Transaction

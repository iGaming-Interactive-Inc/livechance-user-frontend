import { useEffect, useReducer, useState } from 'react'
import './transaction.scss'
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import {
//   faFlagCheckered
// } from '@fortawesome/free-solid-svg-icons'
import { useDispatch, useSelector } from 'react-redux'

import { useToast } from '../../components/CustomAddToast'
import Pagination from '../../components/Pagination'
import { TransactionIcon2 } from '../../icons'
import {
  getBonusTransactions,
  getReferralTransactions,
  getUserTransactions,
  fetchStreamerWalletBalance,
  fetchStreamerWalletTransactions
} from '../../redux-store/redux/thunk/Users/User'
import { PAGINATION_LIMIT } from '../../utils/constants'
import RolloverDetails from './rolloverDetails'
import TransactionTable from './TransactionTable'
import BonusTable from './BonusTable'
import StreamerTable from './StreamerTable'
import ReferralTable from './ReferralTable'

const TRANSACTION_TYPE_TABS = Object.freeze({
  DEPOSIT: Symbol('deposit'),
  WITHDRAW: Symbol('withdraw'),
  BONUS: Symbol('bonus'),
  STREAMER: Symbol('streamer'),
  REFERRAL: Symbol('referral')
})

const TRANSACTION_MODE_TABS = Object.freeze({
  CRYPTO: Symbol('crypto'),
  FIAT: Symbol('fiat')
})

const TRANSACTION_ENUM_TYPE_MAPPING = {
  [TRANSACTION_TYPE_TABS.DEPOSIT]: 'deposit',
  [TRANSACTION_TYPE_TABS.WITHDRAW]: 'redemption',
  [TRANSACTION_TYPE_TABS.BONUS]: 'bonus',
  [TRANSACTION_TYPE_TABS.STREAMER]: 'streamer',
  [TRANSACTION_TYPE_TABS.REFERRAL]: 'referral'
}

const currentTabInfoReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CURRENT_TAB':
      return {
        ...state,
        selectedType: action.value.tabType,
        selectedMode: action.value.modeType
      }
    default:
      return { ...state }
  }
}

const TransactionsSection = () => {
  const dispatch = useDispatch()

  const [currentTabInfo, currentTabInfoDispatch] = useReducer(
    currentTabInfoReducer,
    {
      selectedType: TRANSACTION_TYPE_TABS.DEPOSIT,
      selectedMode: TRANSACTION_MODE_TABS.CRYPTO
    }
  )

  const [currentOffset, setCurrentOffset] = useState(0)
  const [showPagination, setShowPagination] = useState(false)
  const [showNextBtn, setShowNextBtn] = useState(true)
  const [rolloverModal, setRolloverModal] = useState(false)
  const [rolloverData, setRolloverData] = useState(false)

  const { transactions, transactionLoading, bonusTransactions, streamerTransactions, referralTransactions, streamerWalletBalance, streamerWithdrawLoading } = useSelector(
    (state) => state.user
  )
  const { allCurrencies } = useSelector((state) => state.gameSetting)

  const { addToast } = useToast()
  const handleTabAndModeChange = (tabType, modeType) => {
    currentTabInfoDispatch({
      type: 'SET_CURRENT_TAB',
      value: { tabType, modeType }
    })

    if (TRANSACTION_ENUM_TYPE_MAPPING[tabType] === 'referral') {
      dispatch(
        getReferralTransactions(
          {
            limit: PAGINATION_LIMIT,
            offset: 0,
            transactionType: 'referral_commission'
          },
          addToast
        )
      )
    } else if (TRANSACTION_ENUM_TYPE_MAPPING[tabType] === 'streamer') {
      dispatch(fetchStreamerWalletBalance())
      dispatch(
        fetchStreamerWalletTransactions({
          limit: PAGINATION_LIMIT,
          offset: 0
        })
      )
    } else if (TRANSACTION_ENUM_TYPE_MAPPING[tabType] === 'bonus') {
      dispatch(getBonusTransactions({}, addToast))
    } else {
      dispatch(
        getUserTransactions(
          {
            limit: PAGINATION_LIMIT,
            offset: 0,
            transactionType: TRANSACTION_ENUM_TYPE_MAPPING[tabType]
          },
          addToast
        )
      )
    }
    setCurrentOffset(0)
  }

  useEffect(async () => {
    dispatch(
      getUserTransactions(
        {
          limit: PAGINATION_LIMIT,
          offset: currentOffset,
          transactionType:
            TRANSACTION_ENUM_TYPE_MAPPING[currentTabInfo.selectedType]
        },
        addToast
      )
    )
  }, [])

  const handleTabCryptoCurrency = (item) => {
    if (currentTabInfo.selectedType === TRANSACTION_TYPE_TABS.DEPOSIT) {
      return item.moreDetails ? item?.moreDetails?.paid_amount : '0.00'
    }
    return item?.receivedAmount ? item?.receivedAmount : '0.00'
  }

  useEffect(() => {
    if (
      currentTabInfo?.selectedType &&
      (transactions?.rows?.length || currentOffset > 0)
    ) {
      setShowPagination(true)
      if (transactions?.rows?.length < PAGINATION_LIMIT) {
        setShowNextBtn(true)
      } else {
        setShowNextBtn(false)
      }
    } else {
      setShowPagination(false)
    }
  }, [currentTabInfo?.selectedType, transactions])

  const onPageChange = async (offsetData) => {
    if (currentTabInfo.selectedType === TRANSACTION_TYPE_TABS.STREAMER) {
      dispatch(
        fetchStreamerWalletTransactions({
          limit: PAGINATION_LIMIT,
          offset: offsetData
        })
      )
    } else {
      dispatch(
        getUserTransactions(
          {
            limit: PAGINATION_LIMIT,
            offset: offsetData,
            transactionType:
              TRANSACTION_ENUM_TYPE_MAPPING[currentTabInfo.selectedType]
          },
          addToast
        )
      )
    }

    setCurrentOffset(offsetData)
  }

  const showInfoHandler = (data) => {
    setRolloverModal(true)
    setRolloverData(data)
  }

  return (
    <main className='main-section transactions-section-wrapper'>
      <section className='transactions-section profile-inner-section'>
        <div className='container'>
          <h1 className='section-heading'>
            <TransactionIcon2 />
            Transactions
          </h1>
          <div className='profile-inner-wrap'>
            <div className='tabs-nav-wrap'>
              <ul className='nav' id='pills-tab' role='tablist'>
                <li className='nav-item' role='presentation'>
                  <button
                    className='nav-link active'
                    id='pills-deposits-tab'
                    data-bs-toggle='pill'
                    data-bs-target='#pills-deposits'
                    type='button'
                    role='tab'
                    aria-controls='pills-deposits'
                    aria-selected='true'
                    onClick={() =>
                      handleTabAndModeChange(
                        TRANSACTION_TYPE_TABS.DEPOSIT,
                        TRANSACTION_MODE_TABS.CRYPTO
                      )}
                  >
                    Purchases
                  </button>
                </li>
                <li className='nav-item' role='presentation'>
                  <button
                    className='nav-link'
                    id='pills-withdrawals-tab'
                    data-bs-toggle='pill'
                    data-bs-target='#pills-withdrawals'
                    type='button'
                    role='tab'
                    aria-controls='pills-withdrawals'
                    aria-selected='false'
                    onClick={() =>
                      handleTabAndModeChange(
                        TRANSACTION_TYPE_TABS.WITHDRAW,
                        TRANSACTION_MODE_TABS.CRYPTO
                      )}
                  >
                    Redemptions
                  </button>
                </li>
                <li className='nav-item' role='presentation'>
                  <button
                    className='nav-link'
                    id='pills-bonus-tab'
                    data-bs-toggle='pill'
                    data-bs-target='#pills-bonus'
                    type='button'
                    role='tab'
                    aria-controls='pills-bonus'
                    aria-selected='false'
                    onClick={() =>
                      handleTabAndModeChange(
                        TRANSACTION_TYPE_TABS.BONUS,
                        TRANSACTION_MODE_TABS.CRYPTO
                      )}
                  >
                    Bonus
                  </button>
                </li>
                <li className='nav-item' role='presentation'>
                  <button
                    className='nav-link nav-link-last'
                    id='pills-bonus-tab'
                    data-bs-toggle='pill'
                    data-bs-target='#pills-bonus'
                    type='button'
                    role='tab'
                    aria-controls='pills-bonus'
                    aria-selected='false'
                    onClick={() =>
                      handleTabAndModeChange(
                        TRANSACTION_TYPE_TABS.STREAMER,
                        TRANSACTION_MODE_TABS.CRYPTO
                      )}
                  >
                    Streamer
                  </button>
                </li>
                <li className='nav-item' role='presentation'>
                  <button
                    className='nav-link nav-link-last'
                    id='pills-bonus-tab'
                    data-bs-toggle='pill'
                    data-bs-target='#pills-bonus'
                    type='button'
                    role='tab'
                    aria-controls='pills-bonus'
                    aria-selected='false'
                    onClick={() =>
                      handleTabAndModeChange(
                        TRANSACTION_TYPE_TABS.REFERRAL
                      )}
                  >
                    Referral
                  </button>
                </li>
              </ul>
            </div>
            <div className='tabs-content-wrap'>
              <div className='tabs-content-box transaction-table'>
                <div className='tab-content transaction-table-wrapper' id='pills-tabContent'>
                  <div
                    className='tab-pane fade show active'
                    id='pills-deposits'
                    role='tabpanel'
                    aria-labelledby='pills-deposits-tab'
                  >
                    <div className='tab-content' id='pills-tabContent'>

                      {/* BONUS TABLE */}
                      {currentTabInfo.selectedType ===
                        TRANSACTION_TYPE_TABS.BONUS && (
                          <BonusTable
                            bonusTransactions={bonusTransactions}
                            showInfoHandler={showInfoHandler}
                            transactionLoading={transactionLoading}
                          />
                      )}

                      {/* TRANSACTION TABLE */}
                      {(currentTabInfo.selectedType ===
                        TRANSACTION_TYPE_TABS.DEPOSIT ||
                        currentTabInfo.selectedType ===
                          TRANSACTION_TYPE_TABS.WITHDRAW) && (
                            <TransactionTable
                              tabSymbols={TRANSACTION_TYPE_TABS}
                              transactionLoading={transactionLoading}
                              currentTabInfo={currentTabInfo}
                              TRANSACTION_MODE_TABS={TRANSACTION_MODE_TABS}
                              transactions={transactions}
                              allCurrencies={allCurrencies}
                              handleTabCryptoCurrency={handleTabCryptoCurrency}
                              onTransactionUpdate={() => {
                                dispatch(
                                  getUserTransactions(
                                    {
                                      limit: PAGINATION_LIMIT,
                                      offset: currentOffset,
                                      transactionType: TRANSACTION_ENUM_TYPE_MAPPING[currentTabInfo.selectedType]
                                    },
                                    addToast
                                  )
                                )
                              }}
                            />
                      )}

                      {/* STREAMER TABLE */}
                      {currentTabInfo.selectedType ===
                        TRANSACTION_TYPE_TABS.STREAMER && (
                          <StreamerTable
                            streamerTransactions={streamerTransactions}
                            showInfoHandler={showInfoHandler}
                            transactionLoading={transactionLoading}
                            streamerWalletBalance={streamerWalletBalance}
                            streamerWithdrawLoading={streamerWithdrawLoading}
                          />
                      )}

                      {currentTabInfo.selectedType ===
                        TRANSACTION_TYPE_TABS.REFERRAL && (
                          <ReferralTable
                            referralTransactions={referralTransactions}
                            showInfoHandler={showInfoHandler}
                            transactionLoading={transactionLoading}
                          />
                      )}

                    </div>
                    <div className='d-flex justify-content-center transaction-pagination'>
                      {currentTabInfo.selectedType !==
                        TRANSACTION_TYPE_TABS.STREAMER && (
                          <>
                            {showPagination && (
                              <Pagination
                                currentOffset={currentOffset}
                                onPageChange={onPageChange}
                                disableNext={showNextBtn}
                              />
                            )}
                          </>
                      )}
                      {currentTabInfo.selectedType ===
                        TRANSACTION_TYPE_TABS.STREAMER && (
                          <>
                            {streamerTransactions?.count > PAGINATION_LIMIT && (
                              <Pagination
                                currentOffset={currentOffset}
                                onPageChange={onPageChange}
                                disableNext={(currentOffset + PAGINATION_LIMIT) > streamerTransactions?.count}
                              />
                            )}
                          </>
                      )}
                    </div>
                  </div>

                  {/* <div className='tab-pane fade' id='pills-withdrawals' role='tabpanel' aria-labelledby='pills-withdrawals-tab'>
                    <ul className='nav' id='pills-tab' role='tablist'>
                      <li className='nav-item' role='presentation'>
                        <button className='nav-link active' id='pills-withdrawalsCrypto-tab' data-bs-toggle='pill' data-bs-target='#pills-withdrawalsCrypto' type='button' role='tab' aria-controls='pills-withdrawalsCrypto' aria-selected='true'>Crypto</button>
                      </li>
                      <li className='nav-item' role='presentation'>
                        <button className='nav-link' id='pills-withdrawalsBanking-tab' data-bs-toggle='pill' data-bs-target='#pills-withdrawalsBanking' type='button' role='tab' aria-controls='pills-withdrawalsBanking' aria-selected='false'>Banking</button>
                      </li>
                    </ul>
                    <div className='tab-content' id='pills-tabContent'>
                      <div className='tab-pane fade show active' id='pills-withdrawalsCrypto' role='tabpanel' aria-labelledby='pills-withdrawalsCrypto-tab'>
                        <div className='content-box'>
                          <div className='table-wrap'>
                            <div className='table-responsive'>
                              <table className='table table-striped table-default'>
                                <thead>
                                  <tr>
                                    <th scope='col' className='text-start'>Game</th>
                                    <th scope='col'>User</th>
                                    <th scope='col'>Time</th>
                                    <th scope='col' className='text-end'>Bet Amount</th>
                                    <th scope='col' className='text-end'>Multiplier</th>
                                    <th scope='col' className='text-end'>Payout</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {Array(5).fill('').map((item) => {
                                    return (
                                      <tr key={item}>
                                        <td>
                                          <div className='text-box justify-content-start'>
                                            <span className='icon'>
                                              <FontAwesomeIcon icon={faFlagCheckered} />
                                            </span>
                                            <span className='text'>Mines</span>
                                          </div>
                                        </td>
                                        <td>
                                          <div className='text-box'>
                                            <span className='icon'>
                                              <FontAwesomeIcon icon={faFlagCheckered} />
                                            </span>
                                            <span className='text'>Hidden</span>
                                          </div>
                                        </td>
                                        <td>
                                          <div className='text-box'>
                                            <span className='text'>3:51 PM</span>
                                          </div>
                                        </td>
                                        <td>
                                          <div className='text-box justify-content-end'>
                                            <span className='text'>1250.000000</span>
                                            <span className='icon'>
                                              <img src='/assets/images/stock-images/currency-eth.png' className='img-fluid' alt='Icon' />
                                            </span>
                                          </div>
                                        </td>
                                        <td>
                                          <div className='text-box justify-content-end'>
                                            <span className='text'>0.00x</span>
                                          </div>
                                        </td>
                                        <td>
                                          <div className='text-box justify-content-end'>
                                            <span className='text'>-1250.000000</span>
                                            <span className='icon'>
                                              <img src='/assets/images/stock-images/currency-eth.png' className='img-fluid' alt='Icon' />
                                            </span>
                                          </div>
                                        </td>
                                      </tr>
                                    )
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </div>
                          <div className='btn-box'>
                            <button type='button' className='btn secondary-btn'>Download All Withdrawals</button>
                          </div>
                        </div>
                      </div>

                      <div className='tab-pane fade' id='pills-withdrawalsBanking' role='tabpanel' aria-labelledby='pills-withdrawalsBanking-tab'>
                        <div className='content-box'>
                          <div className='table-wrap'>
                            <div className='table-responsive'>
                              <table className='table table-striped table-default'>
                                <thead>
                                  <tr>
                                    <th scope='col' className='text-start'>Game</th>
                                    <th scope='col'>User</th>
                                    <th scope='col'>Time</th>
                                    <th scope='col' className='text-end'>Bet Amount</th>
                                    <th scope='col' className='text-end'>Multiplier</th>
                                    <th scope='col' className='text-end'>Payout</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {Array(5).fill('').map((item) => {
                                    return (
                                      <tr key={item}>
                                        <td>
                                          <div className='text-box justify-content-start'>
                                            <span className='icon'>
                                              <FontAwesomeIcon icon={faFlagCheckered} />
                                            </span>
                                            <span className='text'>Mines</span>
                                          </div>
                                        </td>
                                        <td>
                                          <div className='text-box'>
                                            <span className='icon'>
                                              <FontAwesomeIcon icon={faFlagCheckered} />
                                            </span>
                                            <span className='text'>Hidden</span>
                                          </div>
                                        </td>
                                        <td>
                                          <div className='text-box'>
                                            <span className='text'>3:51 PM</span>
                                          </div>
                                        </td>
                                        <td>
                                          <div className='text-box justify-content-end'>
                                            <span className='text'>1250.000000</span>
                                            <span className='icon'>
                                              <img src='/assets/images/stock-images/currency-eth.png' className='img-fluid' alt='Icon' />
                                            </span>
                                          </div>
                                        </td>
                                        <td>
                                          <div className='text-box justify-content-end'>
                                            <span className='text'>0.00x</span>
                                          </div>
                                        </td>
                                        <td>
                                          <div className='text-box justify-content-end'>
                                            <span className='text'>-1250.000000</span>
                                            <span className='icon'>
                                              <img src='/assets/images/stock-images/currency-eth.png' className='img-fluid' alt='Icon' />
                                            </span>
                                          </div>
                                        </td>
                                      </tr>
                                    )
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {rolloverModal && (
        <RolloverDetails
          data={rolloverData}
          setRolloverModal={setRolloverModal}
        />
      )}
    </main>
  )
}

export default TransactionsSection

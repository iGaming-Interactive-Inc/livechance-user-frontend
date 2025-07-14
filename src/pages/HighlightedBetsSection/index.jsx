import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { HighlightedBetsTabs, NumberOfRecordList } from './constant'
import BetsTable from '../../components/BetsTable'
import { getCustomGameHighRollerTransactions, getCustomGameTransactions, getMyCustomGameTransactions } from '../../redux-store/redux/thunk/game'
import { useTranslation } from 'react-i18next'

const HighlightedBetsSection = () => {
  const dispatch = useDispatch()
  const { t } = useTranslation('home')
  const { user: auth } = useSelector((state) => state.user)

  const [betsToShow, setBetsToShow] = useState(null)
  const [selectedTab, setSelectedTab] = useState('')
  const [numberOfRecords, setNumberOfRecords] = useState(NumberOfRecordList[0] || NumberOfRecordList[1])
  const { customGameTransactions, myCustomGameTransactions, customGameHighRollerTransactions, loading: betLoading } = useSelector(state => state.games)

  useEffect(() => {
    if (!selectedTab) setSelectedTab(HighlightedBetsTabs[1].id)
  }, [selectedTab])

  useEffect(() => {
    if (!auth) setSelectedTab(HighlightedBetsTabs[1].id)
    else setSelectedTab(HighlightedBetsTabs[0].id)
  }, [auth?.id])

  useEffect(() => {
    if (auth && selectedTab === 'myBets') {
      dispatch(getMyCustomGameTransactions({ limit: numberOfRecords, offset: 0 }))
    }
  }, [auth?.id, selectedTab, numberOfRecords])

  useEffect(() => {
    if (selectedTab === 'allBets') dispatch(getCustomGameTransactions({ limit: numberOfRecords, offset: 0 }))
    else if (selectedTab === 'highRoller') dispatch(getCustomGameHighRollerTransactions({ limit: numberOfRecords, offset: 0 }))
  }, [numberOfRecords, selectedTab])

  useEffect(() => {
    switch (selectedTab) {
      case 'myBets': {
        setBetsToShow(myCustomGameTransactions)
        break
      }
      case 'allBets': {
        setBetsToShow(customGameTransactions)
        break
      }
      case 'highRoller': {
        setBetsToShow(customGameHighRollerTransactions)
        break
      }
      default: setBetsToShow({ count: 0, bets: [] })
    }
  }, [selectedTab, customGameTransactions, myCustomGameTransactions, customGameHighRollerTransactions])

  return (
    <section className='bets-table-section'>
      <div className='container px-0'>
        <div className='bet-table-card'>
          <div className='d-flex justify-content-between flex-wrap'>
            <ul className='nav' id='ex1' role='tablist'>
              {HighlightedBetsTabs?.map((tab) => (
                <li key={tab.id} className='nav-item' role='presentation'>
                  <a
                    role='tab'
                    className={`nav-link ${selectedTab === tab.id ? 'active' : ''
                      } ${!auth && (tab.id === HighlightedBetsTabs[0].id) ? 'disabled' : ''}`}
                    onClick={(e) => {
                      setSelectedTab(tab.id)
                    }}
                  >
                    {t(tab.name)}
                  </a>
                </li>
              ))}
            </ul>
            <select
              onChange={(e) => {
                setNumberOfRecords(e.target.value)
              }}
              value={numberOfRecords}
              className='form-select select-box'
              aria-label='Default select example'
              role='button'
            >
              {NumberOfRecordList?.map(number => (
                <option key={number} value={number}>{number}</option>
              ))}
            </select>
          </div>
          {/* <!-- Tabs content --> */}
          <div className='tab-content'>
            {HighlightedBetsTabs.map(tab => (
              <BetsTable key={tab.id} selectedtab={selectedTab} currentTab={tab.id} betsToShow={betsToShow?.bets || []} betLoading={betLoading} />
            )
            )}
            {/* <div
            className={`tab-pane fade show ${
              selectedtab === HighlightedBetsTabs[0].id ? 'active' : ''
            }`}
            id='lobby'
            role='tabpanel'
          >
            <div className='table-wrap'>
              <div className='table-responsive'>
                <table className='table table-striped table-default'>
                  <thead>
                    <tr>
                      <th scope='col' className='text-start'>
                        Game
                      </th>
                      <th scope='col'>User</th>
                      <th scope='col'>Time</th>
                      <th scope='col' className='text-end'>
                        Bet Amount
                      </th>
                      <th scope='col' className='text-end'>
                        Multiplier
                      </th>
                      <th scope='col' className='text-end'>
                        Payout
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array(5)
                      .fill('')
                      .map((item) => {
                        return (
                          <tr>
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
                                  <img
                                    src='/assets/images/stock-images/currency-eth.png'
                                    className='img-fluid'
                                    alt='Icon'
                                  />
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
                                  <img
                                    src='/assets/images/stock-images/currency-eth.png'
                                    className='img-fluid'
                                    alt='Icon'
                                  />
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div
            className={`tab-pane fade show ${
              selectedtab === TABLE_TABS.CASINO ? 'active' : ''
            }`}
            id='lobby'
            role='tabpanel'
          >
            <div className='table-wrap'>
              <div className='table-responsive'>
                <table className='table table-striped table-default'>
                  <thead>
                    <tr>
                      <th scope='col' className='text-start'>
                        Game
                      </th>
                      <th scope='col'>User</th>
                      <th scope='col'>Time</th>
                      <th scope='col' className='text-end'>
                        Bet Amount
                      </th>
                      <th scope='col' className='text-end'>
                        Multiplier
                      </th>
                      <th scope='col' className='text-end'>
                        Payout
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array(5)
                      .fill('')
                      .map((item) => {
                        return (
                          <tr>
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
                                  <img
                                    src='/assets/images/stock-images/currency-eth.png'
                                    className='img-fluid'
                                    alt='Icon'
                                  />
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
                                  <img
                                    src='/assets/images/stock-images/currency-eth.png'
                                    className='img-fluid'
                                    alt='Icon'
                                  />
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div
            className={`tab-pane fade show ${
              selectedtab === TABLE_TABS.SPORTS_BOOK ? 'active' : ''
            }`}
            id='lobby'
            role='tabpanel'
          >
            <div className='table-wrap'>
              <div className='table-responsive'>
                <table className='table table-striped table-default'>
                  <thead>
                    <tr>
                      <th scope='col' className='text-start'>
                        Game
                      </th>
                      <th scope='col'>User</th>
                      <th scope='col'>Time</th>
                      <th scope='col' className='text-end'>
                        Bet Amount
                      </th>
                      <th scope='col' className='text-end'>
                        Multiplier
                      </th>
                      <th scope='col' className='text-end'>
                        Payout
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array(5)
                      .fill('')
                      .map((item) => {
                        return (
                          <tr>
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
                                  <img
                                    src='/assets/images/stock-images/currency-eth.png'
                                    className='img-fluid'
                                    alt='Icon'
                                  />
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
                                  <img
                                    src='/assets/images/stock-images/currency-eth.png'
                                    className='img-fluid'
                                    alt='Icon'
                                  />
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div> */}
          </div>
          {/* <!-- Tabs content --> */}
        </div>
      </div>
    </section>
  )
}

export default HighlightedBetsSection

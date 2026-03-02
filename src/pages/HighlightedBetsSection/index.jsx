import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { useTranslation } from 'react-i18next'
import BetsTable from '../../components/BetsTable'
import { getCustomGameHighRollerTransactions, getCustomGameTransactions, getMyCustomGameTransactions } from '../../redux-store/redux/thunk/game'
// import Pagination from '../Pagination/Pagination'
import { HighlightedBetsTabs, NumberOfRecordList } from './constant'
import './highlightedBetsSection.scss'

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

  // const [currentPage, setCurrentPage] = useState(1)
  // const totalPages = 50

  return (
    <section className='bets-table-section highlighted-bets-section-wrapper'>
      <div className=''>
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

            {/* <CustomSelect
              value={currentDefaultBetAmount?.label}
              options={DEFAULT_BETS_AMOUNT_OPTIONS}
              placeholder='Select Default Bet amount'
              defaultIcon='true'
              defaultValue={DEFAULT_BETS_AMOUNT_OPTIONS.find(obj => obj.label === currentDefaultBetAmount?.label)}
              onChange={(e) => {
                setCurrentDefaultBetAmount(e)
              }}
              disabled={betLock}
            /> */}
          </div>
          {/* <!-- Tabs content --> */}
          <div className='tab-content'>
            {HighlightedBetsTabs.map(tab => (
              <BetsTable key={tab.id} selectedTab={selectedTab} currentTab={tab.id} betsToShow={betsToShow?.bets || []} betLoading={betLoading} />
            )
            )}
          </div>
          <div className='d-flex justify-content-between align-items-center pagination-section flex-column flex-lg-row'>
            {/* <p className='m-0'>
              Showing 10 out of 124 bets
            </p> */}
            {/* <div>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                pageGroupSize={3} // Show 10 pages at a time
              />
            </div> */}
          </div>
        </div>
      </div>
    </section>
  )
}

export default HighlightedBetsSection

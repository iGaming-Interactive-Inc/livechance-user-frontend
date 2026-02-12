import { ChipWithGlowIcon, LiveCashWithGlowIcon } from '../../../../../../icons'
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'

const LobbyWinsTable = React.memo(({ currentSelectedCurrencyType }) => {
  const {
    atomicRouletteTopWins
  } = useSelector((state) => state.atomicRouletteGame)

  const { user } = useSelector((state) => state.user)
  const userName = user?.userName
  const [activeTab, setActiveTab] = useState('Wins')
  const [filteredData, setFilteredData] = useState([])

  useEffect(() => {
    const getFilteredData = () => {
      const { rowsGc = [], rows = [] } = atomicRouletteTopWins || {}
      const dataRows = currentSelectedCurrencyType === 'Chips' ? rowsGc : rows
      if (activeTab === 'Me') {
        return dataRows?.filter(
          bet =>
            bet?.user?.userName === userName &&
            Number(bet?.currencyId) === Number(currentSelectedCurrencyType === 'Chips' ? '2' : '1')
        )
      }

      if (activeTab === 'Wins') {
        return dataRows?.filter(
          bet => Number(bet?.currencyId) === Number(currentSelectedCurrencyType === 'Chips' ? '2' : '1')
        )
      }

      if (activeTab === 'Totals') {
        return atomicRouletteTopWins?.totalsRows?.filter(
          bet => Number(bet?.user?.currencyId) === Number(currentSelectedCurrencyType === 'Chips' ? '2' : '1')
        )
      }

      return []
    }

    setFilteredData(getFilteredData())
  }, [activeTab, atomicRouletteTopWins?.rows, currentSelectedCurrencyType])

  return (
    <>
      <div className='d-flex justify-content-center gap-3 tabs-container'>
        {['Me', 'Wins', 'Totals'].map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      <ul className=' list-unstyled p-0 mb-0'>
        {filteredData?.length
          ? (
              filteredData?.map((bet) => {
                return (
                  <li key={bet?.id} className='d-flex justify-content-between w-100 align-items-center mb-2'>
                    <span>
                      {bet?.user?.userName}
                    </span>
                    <span>
                      {currentSelectedCurrencyType === 'Chips'
                        ? <ChipWithGlowIcon
                            style={{
                              width: '1.5rem',
                              minWidth: '1.5rem',
                              height: '1.5rem',
                              minHeight: '1.5rem'
                            }}
                          />
                        : <LiveCashWithGlowIcon
                            style={{
                              width: '1.5rem',
                              minWidth: '1.5rem',
                              height: '1.5rem',
                              minHeight: '1.5rem'
                            }}
                          />}
                      {activeTab === 'Totals'
                        ? bet?.user?.totalWinningAmount
                        : bet?.winningAmount}
                    </span>
                  </li>
                )
              }))
          : (
            <li className='d-flex justify-content-between w-100 align-items-center mb-2'>
              <span />
            </li>
            )}
      </ul>
    </>
  )
})

export default LobbyWinsTable

import { ChipWithGlowIcon, LiveCashWithGlowIcon } from '../../../../../../icons'
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'

const LobbyWinsTable = React.memo(({ currentSelectedCurrencyType }) => {
  const {
    atomicRouletteTopWins
  } = useSelector((state) => state.atomicRouletteGame)

  const [activeTab, setActiveTab] = useState('Wins')
  const [filteredData, setFilteredData] = useState([])
  const currentCurrencyId = currentSelectedCurrencyType === 'Chips' ? '2' : '1'

  useEffect(() => {
    const getFilteredData = () => {
      const { me, wins, totalsByCurrency } = atomicRouletteTopWins || {}
      const meRows = currentSelectedCurrencyType === 'Chips' ? me?.gc?.rows : me?.sc?.rows
      const winRows = currentSelectedCurrencyType === 'Chips' ? wins?.gc?.rows : wins?.sc?.rows
      const totalsRows = totalsByCurrency?.[currentCurrencyId]
      if (activeTab === 'Me') {
        return meRows || []
      }

      if (activeTab === 'Wins') {
        return winRows || []
      }

      if (activeTab === 'Totals') {
        return totalsRows || []
      }

      return []
    }

    setFilteredData(getFilteredData())
  }, [activeTab, atomicRouletteTopWins, currentSelectedCurrencyType])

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

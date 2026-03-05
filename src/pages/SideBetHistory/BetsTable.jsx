import React, { useEffect, useRef } from 'react'

import { ChipWithGlowIcon, LiveCashWithGlowIcon, UserIcon } from '../../icons'
import { GameIconMapping } from '../../utils/gameIcon'
import { capitalize } from 'lodash'
import { LOADER } from '../../utils/constants'
import Loader from '../../components/Loader'
import { useTranslation } from 'react-i18next'

const BetsTable = ({ selectedTab, currentTab, betsToShow, initialLoading, loadingMore, onLoadMore, hasMore }) => {
  const isMyBet = currentTab === 'myBets'
  const { t } = useTranslation('home')
  const scrollContainerRef = useRef(null)
  const debounceTimerRef = useRef(null)

  // Use refs for values accessed inside the scroll handler to avoid re-attaching the listener
  const stateRef = useRef({ selectedTab, currentTab, loadingMore, hasMore, onLoadMore })
  useEffect(() => {
    stateRef.current = { selectedTab, currentTab, loadingMore, hasMore, onLoadMore }
  })

  // Attach scroll listener once and read latest state from ref
  useEffect(() => {
    const container = scrollContainerRef.current?.closest('.card-body')
    if (!container) return

    const handleScroll = () => {
      const { selectedTab: tab, currentTab: cur, loadingMore: loading, hasMore: more, onLoadMore: loadMore } = stateRef.current
      if (tab !== cur || loading || !more) return

      const { scrollTop, scrollHeight, clientHeight } = container
      if (scrollHeight - scrollTop - clientHeight < 100) {
        if (debounceTimerRef.current) return
        debounceTimerRef.current = setTimeout(() => {
          debounceTimerRef.current = null
        }, 300)
        loadMore?.()
      }
    }

    container.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      container.removeEventListener('scroll', handleScroll)
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
        debounceTimerRef.current = null
      }
    }
  }, []) // stable — runs once, reads state via ref

  return (
    <div
      className={`tab-pane fade show ${selectedTab === currentTab ? 'active' : ''
        }`}
      id='lobby'
      role='tabpanel'
    >
      <div className='table-wrap'>
        <div className='table-responsive' ref={scrollContainerRef}>
          <table className='table table-striped table-default'>
            <thead>
              <tr>
                {!isMyBet && (
                  <th scope='col'>
                    {t('betsTable.sideBetTableHeading.player')}
                  </th>)}
                <th scope='col' className='text-start'><span className='ms-1'>{t('betsTable.sideBetTableHeading.game')}</span></th>
                {isMyBet && (
                  <th scope='col' className='text-start'>
                    <span className='ms-1'>
                      {t('betsTable.sideBetTableHeading.bet')}
                    </span>
                  </th>)}
                <th scope='col'>
                  {t('betsTable.sideBetTableHeading.multiplier')}
                </th>
                <th scope='col'>
                  {t('betsTable.sideBetTableHeading.win')}
                </th>
              </tr>
            </thead>
            <tbody>
              {initialLoading
                ? (
                  <tr className='text-center'>
                    <td colSpan='6'><Loader component={LOADER.TABLE_CELL} /></td>
                  </tr>
                  )
                : betsToShow?.length
                  ? betsToShow
                      .map((bet) => {
                        return (
                          <tr id={bet.createdAt} key={bet.createdAt}>
                            {!isMyBet && (
                              <td className='bet-table-player-name' title={capitalize(bet?.user?.userName || '')}>
                                <div className='text-box '>
                                  <span className='icon'>
                                    <UserIcon />
                                  </span>
                                  <span className='text'>{capitalize(bet?.user?.userName || '')}</span>
                                </div>
                              </td>
                            )}
                            <td className='bet-table-game-name' title={bet?.game?.name === 'atomicRoulette' ? 'Atomic Roulette' : `${capitalize(bet?.game?.name || '')} Originals`}>
                              <div className='text-box justify-content-start'>
                                <span className='icon'>
                                  {GameIconMapping(bet?.game?.name)}
                                </span>
                                <span className='text'>
                                  {bet?.game?.name === 'atomicRoulette' ? 'Atomic Roulette' : `${capitalize(bet?.game?.name || '')} Originals`}
                                </span>
                              </div>
                            </td>
                            {isMyBet && (
                              <td>
                                <div className='text-box justify-content-center'>
                                  <span className='text'>
                                    {bet?.insuranceResult ? parseFloat(bet?.insuranceBetAmount).toFixed(2) : (+bet?.betAmount).toFixed(2) || '0.00'}
                                  </span>
                                  <span className='icon'>
                                    {/* <img
                                      src={`/assets/images/currency/currency-${coinObj || 'default'}.png`}
                                      className='img-fluid'
                                      alt='Icon'
                                      style={{ width: '20px', height: '20px' }}
                                    /> */}
                                    {bet?.currencyId === '2'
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
                                  </span>
                                </div>
                              </td>
                            )}
                            <td>
                              <div className='text-box justify-content-center'>
                                <span className='text'>
                                  {bet?.insuranceResult
                                    ? (bet?.insuranceBetAmount ? parseFloat(parseFloat(bet?.insuranceWinAmount) / parseFloat(bet?.insuranceBetAmount)).toFixed(2) : '0.00')
                                    : (bet?.betAmount ? parseFloat(+bet?.winningAmount / +bet?.betAmount).toFixed(2) : '0.00')}x
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className='text-box justify-content-center'>
                                <span className='text'>{parseFloat(bet?.insuranceResult ? bet?.insuranceBetAmount : bet?.winningAmount).toFixed(2)}</span>
                                <span className='icon'>
                                  {bet?.currencyId === '2'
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
                                </span>
                              </div>
                            </td>
                          </tr>
                        )
                      })
                  : (
                    <tr className='text-center'>
                      <td colSpan='6'>
                        {t('betsTable.noData')}
                      </td>
                    </tr>
                    )}
            </tbody>
          </table>
          {loadingMore && (
            <div className='text-center py-2'>
              <Loader component={LOADER.TABLE_CELL} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default BetsTable

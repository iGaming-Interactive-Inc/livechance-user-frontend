import { capitalize } from 'lodash'
import { useTranslation } from 'react-i18next'

import { ChipWithGlowIcon, LiveCashWithGlowIcon, UserIcon } from '../../icons'
import { GameIconMapping } from '../../utils/gameIcon'
import BetsTableSkeleton from '../Skeleton/BetsTableSkeleton'

const BetsTable = ({ selectedTab, currentTab, betsToShow, betLoading }) => {
  const { t } = useTranslation('home')
  const isMyBet = currentTab === 'myBets'

  return (
    <div
      className={`tab-pane fade show ${selectedTab === currentTab ? 'active' : ''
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
                  {t('betsTable.tableHeading.game')}
                </th>
                {!isMyBet && (<th scope='col'>{t('betsTable.tableHeading.user')}</th>)}
                <th scope='col' className='text-end'>
                  {t('betsTable.tableHeading.betAmount')}
                </th>
                <th scope='col' className='text-center'>
                  {t('betsTable.tableHeading.multiplier')}
                </th>
                <th scope='col' className='text-end'>
                  {t('betsTable.tableHeading.payout')}
                </th>
              </tr>
            </thead>
            <tbody>
              {betsToShow?.length
                ? betsToShow
                    .map((bet) => {
                      return (
                        <tr id={bet.id} key={bet.id}>
                          <td>
                            <div className='text-box justify-content-start'>
                              <span className='icon'>
                                {GameIconMapping(bet?.game?.name)}
                              </span>
                              <span className='text'>
                                {bet?.game?.name === 'atomicRoulette' ? 'Atomic Roulette' : `${capitalize(bet?.game?.name || '')}`}
                              </span>
                            </div>
                          </td>
                          {!isMyBet && (
                            <td>
                              <div className='text-box'>
                                <span className='icon'>
                                  <UserIcon className='usr-icn' />
                                </span>
                                <span className='text'>{capitalize(bet?.user?.userName || '')}</span>
                              </div>
                            </td>)}
                          <td>
                            <div className='text-box justify-content-end'>
                              <span className='text'>{parseFloat(bet?.betAmount || 0).toFixed(2) || '0.00'}</span>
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
                          <td>
                            <div className='text-box justify-content-center'>
                              <span className='text'>
                                {bet?.betAmount ? (+bet?.winningAmount / +bet?.betAmount).toFixed(2) : '0.00'}x
                              </span>
                            </div>
                          </td>
                          <td>
                            <div className='text-box justify-content-end'>
                              <span className='text'>{parseFloat(bet?.winningAmount || 0).toFixed(2) || '0.00'}</span>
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
                    betLoading
                      ? (
                        <tr>
                          <td colSpan={isMyBet ? 4 : 5} className='p-0 border-0'>
                            <BetsTableSkeleton showUserColumn={!isMyBet} />
                          </td>
                        </tr>
                        )
                      : (
                        <tr className='text-center'>
                          <td colSpan='6'>
                            {t('betsTable.noData')}
                          </td>
                        </tr>
                        )
                  )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default BetsTable

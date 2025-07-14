import React from 'react'
import { capitalize } from 'lodash'
import { useTranslation } from 'react-i18next'

import { DollarIcn, MenuIcons, UserIcon } from '../../icons'
import { GameIconMapping } from '../../utils/gameIcon'
import Loader from '../Loader'
import { LOADER } from '../../utils/constants'

const BetsTable = ({ selectedtab, currentTab, betsToShow, betLoading }) => {
  const { t } = useTranslation('home')
  const isMyBet = currentTab === 'myBets'
  // const { allCurrencies } = useSelector(state => state.gameSetting)

  return (
    <div
      className={`tab-pane fade show ${selectedtab === currentTab ? 'active' : ''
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
                      // const coinObj = allCurrencies.find(coin => coin.id === bet.currencyId)?.code?.toLowerCase() || ''
                      return (
                        <tr id={bet.createdAt} key={bet.createdAt}>
                          <td>
                            <div className='text-box justify-content-start'>
                              <span className='icon'>
                                <MenuIcons />
                                {GameIconMapping(bet?.game?.name)}
                              </span>
                              <span className='text'>{capitalize(bet?.game?.name || '')}</span>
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
                              {/* <img src={`/assets/images/currency/currency-${wallet?.currency?.code?.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' style={{ width: '20px', height: '20px'}}/> */}

                              <span className='icon'>
                                {/* <img
                                src={`/assets/images/currency/currency-${coinObj || 'default'}.png`}
                                className='img-fluid'
                                alt='Icon'
                                style={{ width: '20px', height: '20px' }}
                              /> */}
                                <DollarIcn className='bet-amount-icn' />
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
                                {/* <img
                                src={`/assets/images/currency/currency-${coinObj || 'default'}.png`}
                                className='img-fluid'
                                alt='Icon'
                                style={{ width: '20px', height: '20px' }}
                              /> */}

                                <DollarIcn className='bet-amount-icn' />
                              </span>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                : (
                  <tr className='text-center'>
                    <td colSpan='6'>
                      {betLoading
                        ? (
                          <Loader component={LOADER.TABLE_CELL} />
                          )
                        : t('betsTable.noData')}
                    </td>
                  </tr>
                  )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default BetsTable

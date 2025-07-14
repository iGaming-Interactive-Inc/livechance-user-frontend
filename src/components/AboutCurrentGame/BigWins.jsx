import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import moment from 'moment'
import { capitalize } from 'lodash'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ROUTE_PATHS } from '../../utils/constants'
import { getRouletteHighRollerTransactions } from '../../redux-store/redux/thunk/Games/rouletteGame'
import { getBlackJackHighRollerTransactions } from '../../redux-store/redux/thunk/Games/blackjack'
import { getCrashHighRollerTransactions } from '../../redux-store/redux/thunk/Games/crashGame'
import { getDiceGameHighRollerTransactions } from '../../redux-store/redux/thunk/Games/diceGame'
import { getUserTopBets } from '../../redux-store/redux/thunk/Games/atomicRouletteGame'
import { getLiveStreamingId } from '../../utils/common-functions'
// import Pagination from '../Pagination'

const numberOfRecords = 3
const BigWins = () => {
  const dispatch = useDispatch()
  const { t } = useTranslation('gameCommon')
  const { pathname } = useLocation()

  const meetingId = getLiveStreamingId()

  // const [currentOffset, setCurrentOffset] = useState(0)
  // const [showPagination, setShowPagination] = useState(false)
  // const [showNextBtn, setShowNextBtn] = useState(true)

  const [topWinners, setTopWinners] = useState([])
  const { blackjackHighRollerTransactions } = useSelector(state => state.blackjackGame)
  const { rouletteHighRollerTransactions } = useSelector(state => state.rouletteGame)
  const { crashHighRollerTransactions } = useSelector(state => state.crashGame)
  const { diceHighRollerTransactions } = useSelector(state => state.diceGame)
  const { atomicUserTopBets } = useSelector(state => state.atomicRouletteGame)

  useEffect(() => {
    if (pathname === ROUTE_PATHS.BLACKJACK_GAME && blackjackHighRollerTransactions) setTopWinners(blackjackHighRollerTransactions?.rows?.slice(0, 3))
    else if (pathname === ROUTE_PATHS.ROULETTE && rouletteHighRollerTransactions) setTopWinners(rouletteHighRollerTransactions?.rows?.slice(0, 3))
    else if (pathname === ROUTE_PATHS.CRASH_GAME && crashHighRollerTransactions) setTopWinners(crashHighRollerTransactions?.rows?.slice(0, 3))
    else if (pathname === ROUTE_PATHS.DICE_GAME && diceHighRollerTransactions) setTopWinners(diceHighRollerTransactions?.rows?.slice(0, 3))
    else if (pathname.replace(/\/[^/]+\/[^/]+\/game$/, '/:hostId/:streamId/game') === ROUTE_PATHS.ATOMIC_ROULETTE_GAME && atomicUserTopBets) setTopWinners(atomicUserTopBets?.rows?.slice(0, 3))
  }, [blackjackHighRollerTransactions, rouletteHighRollerTransactions, crashHighRollerTransactions, diceHighRollerTransactions, pathname, atomicUserTopBets])

  useEffect(() => {
    (async () => {
      const payload = { limit: numberOfRecords, offset: 0 }
      if (pathname === ROUTE_PATHS.BLACKJACK_GAME) await dispatch(getBlackJackHighRollerTransactions(payload))
      else if (pathname === ROUTE_PATHS.ROULETTE) await dispatch(getRouletteHighRollerTransactions(payload))
      else if (pathname === ROUTE_PATHS.CRASH_GAME) await dispatch(getCrashHighRollerTransactions({ ...payload, type: 'HUGE_WIN' }))
      else if (pathname === ROUTE_PATHS.DICE_GAME) await dispatch(getDiceGameHighRollerTransactions(payload))
      else if (pathname.replace(/\/[^/]+\/[^/]+\/game$/, '/:hostId/:streamId/game') === ROUTE_PATHS.ATOMIC_ROULETTE_GAME) await dispatch(getUserTopBets({ ...payload, type: 'HUGE_WIN', meetingId: meetingId }))
    })()
  }, [pathname])

  return (
    <div className='table-wrap mt-0'>
      <div className='table-responsive'>
        <table className='table table-striped table-default'>
          <thead>
            <tr>
              <th scope='col'>{t('aboutCurrentGame.bigWinsTable.rank')}</th>
              <th scope='col' className='text-center'>{t('aboutCurrentGame.bigWinsTable.user')}</th>
              <th scope='col'>{t('aboutCurrentGame.bigWinsTable.date')}</th>
              <th scope='col'>{t('aboutCurrentGame.bigWinsTable.bet')}</th>
              {/* <th scope='col'className='text-start' >Game</th> */}
              <th scope='col'>{t('aboutCurrentGame.bigWinsTable.multi')}</th>
              <th scope='col' className='text-end'>{t('aboutCurrentGame.bigWinsTable.payout')}</th>
            </tr>
          </thead>
          <tbody>
            {topWinners.length
              ? (
                  topWinners?.map((bet, idx) => (
                    <tr key={bet.id}>
                      <td>
                        <div className='text-box'>
                          <span className='text'>{idx + 1}</span>
                        </div>
                      </td>
                      <td>
                        <div className='text-box justify-content-center'>
                          {/* <span className='icon'>
                          <HiddenIcon />
                        </span> */}
                          <span className='text'>{capitalize(bet?.user?.userName || '')}</span>
                        </div>
                      </td>
                      <td>
                        <div className='text-box'>
                          {/* <span className='icon'>
                          <BlackjackIcon className='icon-blackjack' />
                        </span> */}
                          <span className='text'>{moment(bet?.createdAt).format('MMMM DD YYYY')}</span>
                        </div>
                      </td>
                      <td>
                        <div className='text-box justify-content-center'>
                          <span className='text'>{parseFloat(bet?.betAmount || 0).toFixed(2)}</span>
                          <span className='icon'>
                            <img
                              src='/assets/images/currency/currency-brl.png'
                              className='img-fluid'
                              alt='Icon'
                              style={{ width: '20px', height: '20px' }}
                            />
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className='text-box justify-content-center'>
                          <span className='text'>{+bet?.winningAmount ? (+bet?.winningAmount / +bet?.betAmount).toFixed(2) : '0.00'}x</span>
                        </div>
                      </td>
                      <td>
                        <div className='text-box justify-content-end'>
                          <span className='text'>{parseFloat(bet?.winningAmount || 0).toFixed(2)}</span>
                          <span className='icon'>
                            <img
                              src='/assets/images/currency/currency-brl.png'
                              className='img-fluid'
                              alt='Icon'
                              style={{ width: '20px', height: '20px' }}
                            />
                          </span>
                        </div>
                      </td>
                    </tr>
                  )))
              : (
                <tr className='text-center'>
                  <td colSpan='6'>
                    {t('aboutCurrentGame.bigWinsTable.noData')}
                  </td>
                </tr>
                )}
          </tbody>
        </table>
      </div>
      {/* {adjustedPath === ROUTE_PATHS.ATOMIC_ROULETTE &&
        <div className='d-flex justify-content-center'>
          {showPagination && (<Pagination currentOffset={currentOffset} onPageChange={onPageChange} disableNext={showNextBtn} />)}
        </div>} */}
    </div>
  )
}

export default BigWins

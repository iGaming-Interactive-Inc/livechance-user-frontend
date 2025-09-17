import moment from 'moment'
import React from 'react'
import { useTranslation } from 'react-i18next'

const RoundHistoryModal = ({ roundDetails, crashGameRoundDetailsLoading }) => {
  const { t } = useTranslation('betHistory')
  return (
    <div className='modal fade show' id='roundModal' tabIndex='-1' aria-labelledby='exampleModalLabel' aria-hidden='true'>
      <div className='modal-dialog modal-dialog-centered modal-lg'>
        <div className='modal-content'>
          <div className='modal-header pt-4'>
            <h5 className='modal-title' id='exampleModalLabel'>{t('roundHistory.title')}</h5>
            <button type='button' className='close' data-dismiss='modal' aria-label='Close'>
              <span aria-hidden='true'> &times; </span>
            </button>
          </div>
          <div className='modal-body text-center'>
            <div className='pb-2'>
              <div>
                <div className='theme-card common-table-wrap'>
                  <div className='game-detail'>
                    <div>{t('roundHistory.desc.game')}{roundDetails?.GetCrashGameRoundDetail?.currentRound.id}</div>
                    <div> {t('roundHistory.desc.crashAt')} {roundDetails?.GetCrashGameRoundDetail?.currentRound.crashRate}x </div>
                  </div>
                  <div className='game-detail'>
                    <div>{t('roundHistory.desc.date')} {moment(roundDetails?.GetCrashGameRoundDetail?.currentRound.createdAt).format('ddd, MMM Do YYYY, h:mm:ss a')}</div>
                  </div>
                  <div className='tab-content' id='myTabContent'>
                    <div className='tab-pane fade show active' id='bets' role='tabpanel' aria-labelledby='bets-tab'>
                      <div className='table-responsive'>
                        <table className='table table-striped mt-4'>
                          <thead>
                            <tr>
                              <th className='text-center'>{t('roundHistory.tableTitle.player')}</th>
                              <th className='text-center'>{t('roundHistory.tableTitle.bet')}</th>
                              <th className='text-right'>{t('roundHistory.tableTitle.cashedOut')}</th>
                              <th className='text-center'>{t('roundHistory.tableTitle.profit')}</th>
                              <th className='text-center'>{t('roundHistory.tableTitle.betId')}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {
                              (roundDetails?.GetCrashGameRoundDetail?.currentRound?.bets && roundDetails?.GetCrashGameRoundDetail?.currentRound?.bets.length > 0)
                                ? roundDetails?.GetCrashGameRoundDetail?.currentRound?.bets.map(betEle => {
                                    return (
                                      <tr key={betEle.id.toString()}>
                                        <td className='text-center text-light'>
                                          {betEle.user.userName}
                                        </td>
                                        <td className='text-center text-light'>{parseFloat(betEle.betAmount).toFixed(18)}</td>
                                        <td className='text-center text-light'>{betEle.escapeRate}</td>
                                        <td className='text-center text-light'>{betEle.winningAmount - betEle.betAmount > 0 ? (betEle.winningAmount - betEle.betAmount).toFixed(18) : '0'}</td>
                                        <td className='text-center text-light'>{t('roundHistory.desc.betHeader')}{betEle.id}</td>
                                      </tr>
                                    )
                                  })
                                : <tr><td colSpan='7' className='text-center'> {(crashGameRoundDetailsLoading) ? <img alt='' src='/loader_1.gif' width='80' height='80' className='loader-effect' /> : t('roundHistory.messages.noBetHistory')} </td></tr>
                            }
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RoundHistoryModal

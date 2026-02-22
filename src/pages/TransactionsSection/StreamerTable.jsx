import { useState } from 'react'
import moment from 'moment'
import './streamerTable.scss'
import Loader from '../../components/Loader'
import { LOADER } from '../../utils/constants'
import { getTransactionStatusClass } from '../../utils/common-functions'
import StreamerWithdrawModal from './StreamerWithdrawModal'

const TRANSACTION_TYPE_MAP = {
  host_compensation: 'STREAM',
  tip_transaction: 'TIP',
  streamer_referral_commission: 'REFERRAL',
  redemption: 'WITHDRAWAL'
}

const StreamerTable = ({ streamerTransactions, transactionLoading, streamerWalletBalance, streamerWithdrawLoading }) => {
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)

  return (
    <div
      className='tab-pane fade show active'
      aria-labelledby='pills-depositsCrypto-tab'
    >
      <div className='content-box'>
        {/* Balance + Withdraw header */}
        <div className='streamer-balance-header'>
          <div className='streamer-balance-info'>
            <span className='streamer-balance-label'>Streamer Balance:</span>
            <span className='streamer-balance-amount'>
              ${streamerWalletBalance != null ? Number(streamerWalletBalance).toFixed(2) : '0.00'}
            </span>
          </div>
          <button
            type='button'
            className='btn primary-btn streamer-withdraw-btn'
            disabled={!streamerWalletBalance || streamerWalletBalance < 100 || streamerWithdrawLoading}
            onClick={() => setShowWithdrawModal(true)}
          >
            {streamerWithdrawLoading ? 'Processing...' : 'Withdraw'}
          </button>
        </div>

        <div className='table-wrap'>
          <div className='table-responsive'>
            <table className='table table-striped table-default'>
              <colgroup>
                <col span='5' className='table-head-width' />
              </colgroup>
              <thead>
                <tr>
                  <th scope='col' className='justify-content-center'>
                    Transaction ID
                  </th>
                  <th scope='col' className='justify-content-center'>
                    Type
                  </th>
                  <th scope='col' className='justify-content-center'>
                    Time
                  </th>
                  <th scope='col' className='justify-content-center'>
                    Amount
                  </th>
                  <th scope='col' className='justify-content-center'>
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {streamerTransactions?.rows?.length > 0
                  ? (
                      streamerTransactions.rows?.map((item) => {
                        return (
                          <tr key={item?.id}>
                            <td>
                              <div className='text-box'>
                                <span className='text'>
                                  {item?.transactionId}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className='text-box'>
                                <span className='text'>{TRANSACTION_TYPE_MAP[item?.transactionType] || item?.transactionType}</span>
                              </div>
                            </td>
                            <td>
                              <div className='text-box'>
                                <span className='text'>
                                  {moment(item.createdAt).format(
                                    'MMM DD YYYY, h:mm:ss a'
                                  )}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className='text-box justify-content-center'>
                                <span className='text'>
                                  {item?.transactionType === 'redemption' ? '-' : '+'}
                                  ${item?.amount?.toFixed(2)}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className='text-box justify-content-center streamer-status-wrapper'>
                                <span className={`text streamer-badge badge text-white ${getTransactionStatusClass(item?.status)}`}>{item.status?.toUpperCase()}</span>
                              </div>
                            </td>
                          </tr>
                        )
                      })
                    )
                  : (
                    <tr className='text-center no-data-found'>
                      <td colSpan='6'>
                        {transactionLoading
                          ? (
                            <Loader component={LOADER.TABLE_CELL} />
                            )
                          : (
                              'No data found.'
                            )}
                      </td>
                    </tr>
                    )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showWithdrawModal && (
        <StreamerWithdrawModal
          balance={streamerWalletBalance}
          onClose={() => setShowWithdrawModal(false)}
        />
      )}
    </div>
  )
}
export default StreamerTable

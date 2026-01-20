import moment from 'moment'
import './streamerTable.scss'
import Loader from '../../components/Loader'
import { LOADER } from '../../utils/constants'
import { getTransactionStatusClass } from '../../utils/common-functions'

const REFERRAL_COMMISSION_MAP = {
  referral_commission: 'REFERRAL COMMISSION',
  streamer_referral_commission: 'STREAMER REFERRAL COMMISSION'
}

const ReferralTable = ({ referralTransactions, transactionLoading }) => {
  return (
    <div
      className='tab-pane fade show active'
      aria-labelledby='pills-depositsCrypto-tab'
    >
      <div className='content-box'>
        <div className='table-wrap'>
          <div className='table-responsive'>
            <table className='table table-striped table-default'>
              <colgroup>
                <col span='6' className='table-head-width' />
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
                  <th scope='col' className='justify-content-center'>
                    Comments
                  </th>
                </tr>
              </thead>
              <tbody>
                {referralTransactions?.rows?.length > 0
                  ? (
                      referralTransactions.rows?.map((item) => {
                        return (
                          <tr key={item?.id}>
                            <td>
                              <div className='text-box'>
                                {/* <span className='icon'>
                                                        <FontAwesomeIcon icon={faFlagCheckered} />
                                                      </span> */}
                                <span className='text'>
                                  {item?.transactionId}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className='text-box'>
                                <span className='text'>{REFERRAL_COMMISSION_MAP[item?.transactionType]}</span>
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
                                  {item?.amount?.toFixed(2)}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className='text-box justify-content-center streamer-status-wrapper'>
                                <span className={`text streamer-badge badge text-white ${getTransactionStatusClass(item?.status)}`}>{item.status?.toUpperCase()}</span>
                              </div>
                            </td>
                            <td>
                              <div className='text-box justify-content-center'>
                                <span className='text'>{item.comments || 'No comment added'}</span>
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
    </div>
  )
}
export default ReferralTable

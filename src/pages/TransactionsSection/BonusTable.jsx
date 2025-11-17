import moment from 'moment'
import Loader from '../../components/Loader'
import { LOADER } from '../../utils/constants'
import { InfoTooltipIcon } from '../../icons'

const BonusTable = ({ bonusTransactions, showInfoHandler, transactionLoading }) => {
  return (
    <div
      className='tab-pane fade show active bonus-table-wrapper'
      aria-labelledby='pills-depositsCrypto-tab'
    >
      <div className='content-box'>
        <div className='table-wrap'>
          <div className='table-responsive'>
            <table className='table table-striped table-default'>
              <colgroup>
                <col span='5' className='table-head-width' />
              </colgroup>
              <thead>
                <tr>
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
                  <th scope='col' className='text-end'>
                    More Details
                  </th>
                </tr>
              </thead>
              <tbody>
                {bonusTransactions?.userbonusDetails?.length > 0
                  ? (
                      bonusTransactions?.userbonusDetails?.map((item) => {
                        const currencyCode =
                      item?.bonus?.currencyCode?.toLowerCase()
                        return (
                          <tr key={item?.id}>
                            <td>
                              <div className='text-box'>
                                {/* <span className='icon'>
                                                        <FontAwesomeIcon icon={faFlagCheckered} />
                                                      </span> */}
                                <span className='text'>{item?.bonusType}</span>
                              </div>
                            </td>
                            <td>
                              <div className='text-box'>
                                <span className='text'>
                                  {moment(item.updatedAt).format(
                                    'MMM DD YYYY, h:mm:ss a'
                                  )}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className='text-box justify-content-center'>
                                <span className='text'>
                                  {item?.bonusAmount?.toFixed(2)}
                                </span>
                                <span className='icon dollar-icon'>
                                  <img
                                    src={`/assets/images/currency/currency-${currencyCode}.png`}
                                    className='img-fluid dollar-image'
                                    alt='Icon'
                                  />
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className='text-box justify-content-center'>
                                <span className='text'>{item.status}</span>
                              </div>
                            </td>
                            <td>
                              <div className='justify-content-end'>
                                <span onClick={() => showInfoHandler(item)} className='cursor-pointer'><InfoTooltipIcon /></span>
                              </div>
                            </td>
                          </tr>
                        )
                      })
                    )
                  : (
                    <tr className='text-center'>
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

export default BonusTable

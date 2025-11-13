import moment from 'moment'
import Loader from '../../components/Loader'
import { LOADER } from '../../utils/constants'

const TransactionTable = ({ currentTabInfo, TRANSACTION_MODE_TABS, transactions, allCurrencies, transactionLoading, handleTabCryptoCurrency }) => {
  return (
    <>
      {currentTabInfo?.selectedMode === TRANSACTION_MODE_TABS.CRYPTO
        ? (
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
                          Time
                        </th>
                        <th scope='col' className='justify-content-center'>
                          Amount
                        </th>
                        <th scope='col' className='justify-content-center'>
                          Amount In USD
                        </th>
                        <th scope='col' className='justify-content-center'>
                          Status
                        </th>
                        <th scope='col' className='justify-content-center'>
                          Comment
                        </th>
                        {/* <th scope='col' className='text-end'>More Details</th> */}
                      </tr>
                    </thead>
                    <tbody>
                      {transactions?.rows?.length > 0
                        ? (
                            transactions?.rows?.map((item) => {
                              const currencyCode = allCurrencies
                                .find((currency) => currency.id === item.currencyId)
                                ?.code.toLowerCase()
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
                                        {handleTabCryptoCurrency(item)}
                                      </span>
                                      <span className='icon'>
                                        <img
                                          src={`/assets/images/currency/currency-${currencyCode}.png`}
                                          className='img-fluid'
                                          alt='Icon'
                                        />
                                      </span>
                                    </div>
                                  </td>
                                  <td>
                                    <div className='text-box justify-content-center'>
                                      <span className='text'>
                                        {item?.amount?.toFixed(2)}
                                      </span>
                                      <span className='icon'>
                                        <img
                                          src='/assets/images/currency/currency-usd.png'
                                          className='img-fluid'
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
                                    <div className='text-box justify-content-center'>
                                      <span className='text'>
                                        {item.comments || 'No comment added'}
                                      </span>
                                    </div>
                                  </td>
                                  {/* <td>
                                                    <div className='text-box justify-content-end'>
                                                      <span className='text'>-1250.000000</span>
                                                      <span className='icon'>
                                                        <img src='/assets/images/stock-images/currency-eth.png' className='img-fluid' alt='Icon' />
                                                      </span>
                                                    </div>
                                                  </td> */}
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
              {/* <div className='btn-box'>
                                  <button type='button' className='btn secondary-btn'>Download All Deposits</button>
                                </div> */}
            </div>
          </div>
          )
        : (
          <div
            className='tab-pane fade show active'
            role='tabpanel'
            aria-labelledby='pills-depositsBanking-tab'
          >
            <div className='content-box'>
              <div className='table-wrap'>
                <div className='table-responsive'>
                  <table className='table table-striped table-default'>
                    <colgroup>
                      <col span='5' className='w-130' />
                    </colgroup>
                    <thead>
                      <tr>
                        <th scope='col'>Transaction ID</th>
                        <th scope='col'>Time</th>
                        <th scope='col'>Amount</th>
                        <th scope='col'>Status</th>
                        <th scope='col'>Comment</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions?.rows?.length > 0
                        ? (
                            transactions?.rows?.map((item) => {
                              const currencyCode = allCurrencies
                                .find((currency) => currency.id === item.currencyId)
                                ?.code.toLowerCase()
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
                                      <span className='text'>
                                        {moment(item.updatedAt).format(
                                          'MMM DD YYYY, h:mm:ss a'
                                        )}
                                      </span>
                                    </div>
                                  </td>
                                  <td>
                                    <div className='text-box justify-content-end'>
                                      <span className='text'>{item?.amount}</span>
                                      <span className='icon'>
                                        <img
                                          src={`/assets/images/currency/currency-${currencyCode}.png`}
                                          className='img-fluid'
                                          alt='Icon'
                                        />
                                      </span>
                                    </div>
                                  </td>
                                  <td>
                                    <div className='text-box justify-content-end'>
                                      <span className='text'>{item.status}</span>
                                    </div>
                                  </td>
                                  <td>
                                    <div className='text-box justify-content-end'>
                                      <span className='text'>
                                        {item.comments || 'No comment added'}
                                      </span>
                                    </div>
                                  </td>
                                  {/* <td>
                                                    <div className='text-box justify-content-end'>
                                                      <span className='text'>-1250.000000</span>
                                                      <span className='icon'>
                                                        <img src='/assets/images/stock-images/currency-eth.png' className='img-fluid' alt='Icon' />
                                                      </span>
                                                    </div>
                                                  </td> */}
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
          )}
    </>
  )
}

export default TransactionTable

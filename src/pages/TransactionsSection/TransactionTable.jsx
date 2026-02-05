import moment from 'moment'
import Loader from '../../components/Loader'
import { LOADER } from '../../utils/constants'
import { ChipsIcon, NoteIcon } from '../../icons'
import { formatWalletAmount, getTransactionStatusClass } from '../../utils/common-functions'

const TransactionTable = ({ currentTabInfo, tabSymbols, TRANSACTION_MODE_TABS, transactions, allCurrencies, transactionLoading, handleTabCryptoCurrency }) => {
  const isDepositTable = currentTabInfo.selectedType === tabSymbols.DEPOSIT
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
                      <col span={isDepositTable ? '5' : '4'} className='table-head-width' />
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
                        {
                        isDepositTable &&
                         (
                           <th scope='col' className='justify-content-center'>
                             Amount In USD
                           </th>
                         )
                        }
                        <th scope='col' className='justify-content-center'>
                          Status
                        </th>
                        {/* <th scope='col' className='text-end'>More Details</th> */}
                      </tr>
                    </thead>
                    <tbody>
                      {transactions?.rows?.length > 0
                        ? (
                            transactions?.rows?.map((item) => {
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
                                    {
                                    (item?.paymentGatewayTxnId && isDepositTable) && (
                                      <div className='text-box justify-content-center'>
                                        <div className='d-flex justify-content-center gap-2'>
                                          <span className='text'>
                                            {formatWalletAmount(item?.moreDetails?.goldCoin || 0)}
                                          </span>
                                          <span className='icon'>
                                            <ChipsIcon />
                                          </span>
                                        </div>
                                        +
                                        <div className='d-flex justify-content-center gap-2'>
                                          {'FREE '}
                                          <span className='text'>
                                            {formatWalletAmount(item?.moreDetails?.sweepCoin || 0)}
                                          </span>
                                          <span className='icon'>
                                            <NoteIcon />
                                          </span>
                                        </div>
                                      </div>
                                    )
                                  }
                                    {
                                    !isDepositTable && (
                                      <div className='text-box justify-content-center'>
                                        <span className='text'>
                                          {`$ ${item?.amount?.toFixed(2)}`}
                                        </span>
                                      </div>
                                    )
                                  }
                                  </td>
                                  {
                                  isDepositTable &&
                                   (
                                     <td>
                                       <div className='text-box justify-content-center'>
                                         <span className='text'>
                                           {`$ ${item?.chargedAmount?.toFixed(2)}`}
                                         </span>
                                       </div>
                                     </td>
                                   )
                                  }
                                  <td>
                                    <div className='text-box justify-content-center streamer-status-wrapper'>
                                      <span className={`text streamer-badge badge text-white ${getTransactionStatusClass(item?.status)}`}>{item.status?.toUpperCase()}</span>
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
                                    <div className='text-box justify-content-end streamer-status-wrapper'>
                                      <span className={`text streamer-badge badge text-white ${getTransactionStatusClass(item?.status)}`}>{item.status?.toUpperCase()}</span>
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

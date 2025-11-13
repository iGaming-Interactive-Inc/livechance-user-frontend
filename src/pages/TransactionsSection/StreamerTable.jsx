import moment from 'moment'
import './streamerTable.scss'
import Loader from '../../components/Loader'
import { LOADER } from '../../utils/constants'

const StreamerTable = ({ transactionLoading }) => {
  const streamerTransactions = [
    {
      id: 1001,
      Type: 'STREAM',
      Time: '2025-11-06T10:29:04.772Z',
      Amount: '20.00',
      Status: 'Completed'
    },
    {
      id: 1002,
      Type: 'STREAM',
      Time: '2025-11-06T10:29:04.772Z',
      Amount: '20.00',
      Status: 'Pending'
    },
    {
      id: 1003,
      Type: 'TIP',
      Time: '2025-11-06T10:29:04.772Z',
      Amount: '20.00',
      Status: 'Failed'
    },
    {
      id: 1004,
      Type: 'TIP',
      Time: '2025-11-06T10:29:04.772Z',
      Amount: '20.00',
      Status: 'Completed'
    },
    {
      id: 1005,
      Type: 'SUBSCRIPTION',
      Time: '2025-11-06T10:29:04.772Z',
      Amount: '5.99',
      Status: 'Completed'
    },
    {
      id: 1006,
      Type: 'TIP',
      Time: '2025-11-06T10:29:04.772Z',
      Amount: '10.00',
      Status: 'Pending'
    },
    {
      id: 1007,
      Type: 'STREAM',
      Time: '2025-11-06T10:29:04.772Z',
      Amount: '35.00',
      Status: 'Failed'
    },
    {
      id: 1008,
      Type: 'PURCHASE',
      Time: '2025-11-06T10:29:04.772Z',
      Amount: '12.50',
      Status: 'Completed'
    }
  ]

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
                <col span='4' className='table-head-width' />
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
                </tr>
              </thead>
              <tbody>
                {streamerTransactions?.length > 0
                  ? (
                      streamerTransactions?.map((item) => {
                        return (
                          <tr key={item?.id}>
                            <td>
                              <div className='text-box'>
                                <span className='text'>{item?.Type}</span>
                              </div>
                            </td>
                            <td>
                              <div className='text-box'>
                                <span className='text'>
                                  {moment(item.Time).format(
                                    'MMM DD YYYY, h:mm:ss a'
                                  )}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className='text-box justify-content-center'>
                                <span className='text'>
                                  {item?.Amount}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className='text-box justify-content-center streamer-status-wrapper'>
                                <span className={`text streamer-badge badge text-white ${item.Status?.toLowerCase()}`}>{item.Status}</span>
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
export default StreamerTable

import moment from 'moment'
import Loader from '../../../../../components/Loader'
import { LOADER } from '../../../../../utils/constants'
import useRoundDetailsHook from './useRoundDetailsHook'
import './_roundDetailsTable.scss'

const RoundDetailsTable = ({ meetingId }) => {
  const { roundDetails, isRoundDetailsLoading } = useRoundDetailsHook(meetingId)
  return (
    <div className='round-details-table-wrapper'>
      <div className='table-wrap'>
        <div className='table-responsive'>
          <table className='table table-striped table-default'>
            <thead>
              <tr>
                <th scope='col' className='text-start'>Timestamp</th>
                <th scope='col'>Amount</th>
                <th scope='col'>Multiplier</th>
                <th scope='col'>Result</th>
              </tr>
            </thead>
            <tbody>
              {roundDetails?.rows?.length > 0
                ? (
                    roundDetails?.rows?.map((item) => {
                      return (
                        <tr key={item?.id}>
                          <td className='text-start'>
                            <div className='text-box justify-content-start'>
                              {moment(item.createdAt).format(
                                'MMM DD YYYY, h:mm:ss a'
                              )}
                            </div>
                          </td>
                          <td>
                            <div className='text-box'>
                              <span className='text'>{item?.bets[0]?.betAmount}</span>
                            </div>
                          </td>
                          <td>
                            <div className='text-box justify-content-end'>
                              <span className='text'>
                                {item?.multiplier || ''}
                              </span>
                            </div>
                          </td>
                          <td>
                            <div className='text-box justify-content-end streamer-status-wrapper'>
                              <span className='text'>{item?.winningNumber}</span>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )
                : (
                  <tr className='text-center'>
                    <td colSpan='6'>
                      {isRoundDetailsLoading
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
  )
}

export default RoundDetailsTable

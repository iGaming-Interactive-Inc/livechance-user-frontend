import { useEffect, useState } from 'react'

import moment from 'moment'
import { useDispatch, useSelector } from 'react-redux'
import { useToast } from '../../../../../components/CustomAddToast'
import { setShowCrashGameHistoryModal } from '../../../../../redux-store/redux-slices/Games/crashGame'
import { setRoundData } from '../../../../../redux-store/redux-slices/Users/user'
import { getAllRoundHistory } from '../../../../../redux-store/redux/thunk/Games/crashGame'
import { getAuthToken } from '../../../../../utils/common-services/cookie.services'
import './GameHistoryModal.scss'

const CrashGameHistoryModal = () => {
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const [offset, setOffset] = useState(10)
  const isLoggedIn = getAuthToken()
  const LIMIT = 10

  const { allRoundHistoryData } = useSelector(state => state?.crashGame)

  const handleClose = () => {
    dispatch(setShowCrashGameHistoryModal(false))
  }

  const handleNextRecords = () => {
    setOffset(prevState => (prevState + LIMIT))
  }

  const handlePrevRecords = () => {
    setOffset(prevState => (prevState - LIMIT))
  }

  useEffect(() => {
    dispatch(getAllRoundHistory({ addToast, offset: offset.toString(), limit: LIMIT.toString() }))
  }, [offset])

  return (
    <>
      <div
        className='modal fade show'
        style={{ display: 'block' }} id='roundHistoryModal'
        onClick={() => handleClose()}
      >
        <div className='modal-dialog modal-lg modal-dialog-centered'>
          <div
            className='modal-content overflow-hidden'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='modal-header py-3 border-0 px-4'>
              <h5 className='modal-title fs-5 text-white ms-2'>Crash History</h5>
              <button
                type='button'
                className='btn-close btn-close-white small'
                onClick={() => {
                  handleClose()
                }}
              />
            </div>
            <div className='modal-body p-0'>

              {/* Leaderboard table */}
              <div className='leaderboard-container container text-white p-3'>
                {/* table start */}
                <table className='table history-table mb-0'>
                  <thead>
                    <tr>
                      <th scope='col'>Time</th>
                      <th scope='col'>Multiplier</th>
                      <th scope='col'>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allRoundHistoryData?.data?.map(data =>
                      <tr key={data?.id}>
                        <td>{moment.utc(data?.createdAt).format('h:mm A')} {moment.utc(data?.createdAt).format('MM/DD/YYYY')}  </td>
                        <td className='fw-bold table-data-success'>{data?.crashRate}x</td>
                        <td className='fw-bold'>
                          <span
                            role='button'
                            onClick={() => {
                              if (isLoggedIn) {
                                dispatch(setShowCrashGameHistoryModal(false))
                                dispatch(setRoundData(data))
                              }
                            }}
                          >View
                          </span>
                        </td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan='3' className='text-center'>
                        <button
                          disabled={offset === 10}
                          type='button'
                          className='bg-transparent border-0 text-muted me-3 fw-bold'
                          onClick={() => {
                            handlePrevRecords()
                          }}
                        >
                          Previous
                        </button>
                        <button
                          type='button'
                          disabled={allRoundHistoryData?.count >= (offset - 10)}
                          className='bg-transparent border-0 fw-bold'
                          onClick={() => {
                            handleNextRecords()
                          }}
                        >
                          Next
                        </button>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default CrashGameHistoryModal

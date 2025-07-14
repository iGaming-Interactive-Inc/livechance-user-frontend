import './HostTipModal.scss'
import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useToasts } from 'react-toast-notifications'

import { TickIcon } from '../../../../../../../icons'
import { getHostId, getLiveStreamingId } from '../../../../../../../utils/common-functions'
import { sendHostTip } from '../../../../../../../redux-store/redux/thunk/Games/atomicRouletteGame'

const HostTipModal = ({ closeHostBoard, hostBoard }) => {
  const { addToast } = useToasts()
  const dispatch = useDispatch()
  const [tipAmount, setTipAmount] = useState(1)
  const [tipSuccessMsg, setTipSuccessMsg] = useState(false)
  const { liveStreamingListing } = useSelector((state) => state.atomicRouletteGame)

  const hostId = getHostId()
  const liveStreamId = getLiveStreamingId()

  const liveStreamUser = Array.isArray(liveStreamingListing?.result)
    ? liveStreamingListing.result.reduce((foundUser, item) => {
        if (foundUser) return foundUser
        const hasMatchingStream = item.liveStreams?.some(
          (stream) => stream?.meetingId === liveStreamId
        )
        return hasMatchingStream ? item : null
      }, null)
    : null

  const userName = liveStreamUser?.userName || 'Host'

  const handleSendTip = () => {
    if (tipAmount > 0) {
      const payload = {
        hostId,
        tipAmount,
        liveStreamId
      }
      dispatch(sendHostTip({ payload, addToast }))
      setTipSuccessMsg(true)
      setTimeout(() => {
        setTipSuccessMsg(false)
        closeHostBoard()
      }, 2000)
    } else {
      addToast('Please provide tip amount', { appearance: 'error' })
    }
  }
  return (
    <section className='tip-section-bg'>
      {!tipSuccessMsg
        ? (
          <>
            <div className='d-flex justify-content-center position-relative'>
              <h2>TIP</h2>
            </div>

            <div className='d-flex justify-content-between content align-items-center'>
              <p>Tip Amount</p>
              <div className='position-relative'>
                <input type='number' value={tipAmount} onChange={(e) => setTipAmount(e.target.value)} />
                <div className='position-absolute dollar-sign'>$</div>
              </div>
            </div>

            <div className='sent-tip'>
              <button onClick={handleSendTip} disabled={tipAmount <= 0}>Send Tip</button>
            </div>
          </>
          )
        : (
          <>
            <div className='d-flex justify-content-center position-relative'>
              <TickIcon />
            </div>
            <div className='d-flex justify-content-center position-relative flex-column align-items-center content-success'>
              <h3>
                Tip Successfully Sent
              </h3>
              <h5>
                to
              </h5>
              <h3>
                {userName}
              </h3>
            </div>
          </>
          )}
    </section>
  )
}

export default HostTipModal

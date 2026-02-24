import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { useToast } from '../../../../../../../components/CustomAddToast'
import { ChipsIcon, ClosedIcn } from '../../../../../../../icons'
import { sendHostTip } from '../../../../../../../redux-store/redux/thunk/Games/atomicRouletteGame'
import { getHostId, getLiveStreamingId } from '../../../../utils/common-functions'

const HostTipModal = () => {
  const { addToast } = useToast()
  const dispatch = useDispatch()
  const [tipAmount, setTipAmount] = useState(1)
  const [tipSuccessMsg, setTipSuccessMsg] = useState(false)
  const [showTipModal, setShowTipModal] = useState(false)
  const { streamProfile } = useSelector((state) => state.atomicRouletteGame)

  const hostId = getHostId(streamProfile?.user?.id)
  const liveStreamId = getLiveStreamingId(streamProfile?.stream?.meetingId)

  const handleSendTip = () => {
    if (tipAmount > 0) {
      const payload = {
        hostId,
        tipAmount,
        liveStreamId,
        currencyId: '2' // selectedWallet?.currencyId
      }
      dispatch(sendHostTip({ payload, addToast }))
      setTipSuccessMsg(true)
      setTimeout(() => {
        setTipSuccessMsg(false)
        setShowTipModal(!showTipModal)
      }, 2000)
    } else {
      addToast({ message: 'Please provide tip amount', appearance: 'error' })
    }
  }

  return (
    <div className='tip-section'>
      {/* <button className='tip-button' onClick={() => setShowTipModal(!showTipModal)}>
        TIP
      </button> */}
      {showTipModal && (
        !tipSuccessMsg
          ? (
            <div className='tip-host-model'>
              <div className='host-model-heading'>
                <p>
                  Tip host
                </p>
                <button className='hot-model-close' onClick={() => setShowTipModal(!showTipModal)}>
                  ESC <ClosedIcn />
                </button>
              </div>

              <div className='tip-amt-section'>
                <label>
                  Tip Amount
                </label>
                <input type='number' value={tipAmount} onChange={(e) => setTipAmount(e.target.value)} />
              </div>
              <button className='share-tip-button' onClick={handleSendTip}>
                Share Tip
              </button>
            </div>
            )
          : (
            <div className='tip-success-model'>
              <p className='amount'>
                {tipAmount}
                <span className='icon-bg'>
                  <ChipsIcon />
                </span>
              </p>
              <small>
                Tip Successfully sent to:
              </small>
              <p className='user-name'>
                Host
              </p>
            </div>
            )
      )}
    </div>

  )
}

export default HostTipModal

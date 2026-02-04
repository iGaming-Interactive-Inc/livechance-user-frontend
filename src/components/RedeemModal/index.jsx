import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import CommonPopup from '../CommonPopup'
import RedeemPagePopup from '../GamePopupContent/RedeemPagePopup'
import { loadBreezeCashPayoutPage } from '../../redux-store/redux/thunk/BreezeCash/BreezeCash'

const RedeemModal = ({ show, onClose, redeemAmount, currencyCode = 'USD', title = 'Redeem' }) => {
  const dispatch = useDispatch()
  const { breezeCashDetails } = useSelector((state) => state.breezeCash)

  useEffect(() => {
    if (show && redeemAmount >= 0) {
      const payload = {
        currencyCode,
        amount: Number(redeemAmount).toFixed(2)
      }
      dispatch(loadBreezeCashPayoutPage({ payload }))
    }
  }, [show, redeemAmount, currencyCode, dispatch])

  useEffect(() => {
    if (!show) return

    const handleMessage = (event) => {
      if (event.data === 'APP_OPENED_IN_IFRAME') {
        onClose()
      }
    }

    window.addEventListener('message', handleMessage)

    return () => {
      window.removeEventListener('message', handleMessage)
    }
  }, [onClose, show])

  if (!show) return null

  return (
    <CommonPopup
      closeOnOutsideClick
      modalCloseHandler={onClose}
      id='breeze_cash_popup'
      modalContentClass='purchase-modal-body'
      classes='fairnessModal'
    >
      {redeemAmount !== undefined
        ? (
            breezeCashDetails
              ? (
                <RedeemPagePopup />
                )
              : (
                <div className='text-center w-100 my-4'>
                  <p>Loading redeem page...</p>
                </div>
                )
          )
        : (
          <div className='text-center w-100 my-4'>
            <p>Invalid redeem amount.</p>
          </div>
          )}
    </CommonPopup>
  )
}

export default RedeemModal

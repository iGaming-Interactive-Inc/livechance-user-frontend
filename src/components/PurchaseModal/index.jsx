import { useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import CommonPopup from '../CommonPopup'
import PurchasePagePopup from '../GamePopupContent/PurchasePagePopup'
import { loadBreezeCashPurchasePage } from '../../redux-store/redux/thunk/BreezeCash/BreezeCash'
import { clearBreezeCashDetails } from '../../redux-store/redux-slices/BreezeCash/breezeCash.slice'

const PurchaseModal = ({ show, onClose, onSuccess, pkg, currencyCode = 'USD', title = 'Checkout' }) => {
  const dispatch = useDispatch()
  const { breezeCashDetails, loading } = useSelector((state) => state.breezeCash)

  const handleClose = useCallback(() => {
    dispatch(clearBreezeCashDetails())
    onClose && onClose()
  }, [dispatch, onClose])

  useEffect(() => {
    if (show && pkg) {
      const payload = {
        currencyCode,
        amount: Number(pkg?.amountInUsd) * 100,
        packageId: +pkg?.id
      }
      dispatch(loadBreezeCashPurchasePage({ payload }))
    }
  }, [show, pkg, currencyCode, dispatch])

  if (!show) return null

  return (
    <CommonPopup
      modalCloseHandler={handleClose}
      id='breeze_cash_popup'
      modalContentClass='purchase-modal-body'
      classes='fairnessModal'
      closeOnOutsideClick
    >
      {/* {title && ( */}
      {/*  <div className='popup-header'> */}
      {/*    <h2>{title}</h2> */}
      {/*  </div> */}
      {/* )} */}
      {pkg
        ? (
            (loading || !breezeCashDetails)
              ? (
                <div className='text-center w-100 my-4'>
                  <p>Loading checkout...</p>
                </div>
                )
              : (
                <PurchasePagePopup onPaid={() => { handleClose(); onSuccess && onSuccess() }} />
                )
          )
        : (
          <div className='text-center w-100 my-4'>
            <p>Invalid package selection.</p>
          </div>
          )}
    </CommonPopup>
  )
}

export default PurchaseModal

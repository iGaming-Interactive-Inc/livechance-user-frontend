import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import CommonPopup from '../CommonPopup'
import PurchasePagePopup from '../GamePopupContent/PurchasePagePopup'
import { loadBreezeCashPurchasePage } from '../../redux-store/redux/thunk/BreezeCash/BreezeCash'

const PurchaseModal = ({ show, onClose, pkg, currencyCode = 'USD', title = 'Checkout' }) => {
  const dispatch = useDispatch()
  const { breezeCashDetails } = useSelector((state) => state.breezeCash)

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
      modalCloseHandler={onClose}
      id='breeze_cash_popup'
      modalContentClass='purchase-modal-body'
      classes='fairnessModal'
    >
      {/* {title && ( */}
      {/*  <div className='popup-header'> */}
      {/*    <h2>{title}</h2> */}
      {/*  </div> */}
      {/* )} */}
      {pkg
        ? (
            breezeCashDetails
              ? (
                <PurchasePagePopup />
                )
              : (
                <div className='text-center w-100 my-4'>
                  <p>Loading checkout...</p>
                </div>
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

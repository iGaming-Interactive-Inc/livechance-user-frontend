import { useDispatch, useSelector } from 'react-redux'
import './purchasePage.scss'

import { BreezePaymentPage } from '@breeze.cash/ui'
import { breezeCashDepositCallBack } from '../../redux-store/redux/thunk/BreezeCash/BreezeCash'

const PurchasePagePopup = ({ setPaymentPage }) => {
  const dispatch = useDispatch()
  const { breezeCashDetails } = useSelector((state) => state.breezeCash)
  console.log('✌️breezeCashDetails --->', breezeCashDetails)

  if (!breezeCashDetails) return null

  return (
    <BreezePaymentPage
      pageId={breezeCashDetails?.data?.data?.id}
      clientSecret={breezeCashDetails?.data?.data?.clientSecret}
      onPaymentStatusChange={(status) => {
        console.log('✌️ Payment Status --->', status)
        const payload = {
          pageId: breezeCashDetails?.data?.data?.id,
          status: status,
          amount: breezeCashDetails?.data?.data?.amount,
          ...(status === 'PAID' ? { type: 'PAYMENT_SUCCEEDED' } : {})
        }
        dispatch(breezeCashDepositCallBack({ payload }))
        // if (status === 'PAID') {
        //   window.location.reload()
        // }
      }}
    />
  )
}

export default PurchasePagePopup

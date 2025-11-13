import { useDispatch, useSelector } from 'react-redux'
import './purchasePage.scss'

import { BreezePaymentPage } from '@breeze.cash/ui'
import { breezeCashDepositCallBack } from '../../redux-store/redux/thunk/BreezeCash/BreezeCash'

const PurchasePagePopup = ({ setPaymentPage, onPaid }) => {
  const dispatch = useDispatch()
  const { breezeCashDetails } = useSelector((state) => state.breezeCash)

  if (!breezeCashDetails) return null

  const pageId = breezeCashDetails?.data?.data?.id
  const clientSecret = breezeCashDetails?.data?.data?.clientSecret
  const amount = breezeCashDetails?.data?.data?.amount

  return (
    <BreezePaymentPage
      key={pageId}
      pageId={pageId}
      clientSecret={clientSecret}
      onPaymentStatusChange={(status) => {
        console.log('✌️ Payment Status --->', status)
        if (status === 'PAID') {
          const payload = {
            data: {
              pageId,
              status,
              amount,
            },
            ...(status === 'PAID' ? { type: 'PAYMENT_SUCCEEDED' } : {})
          }
          dispatch(breezeCashDepositCallBack({ payload }))
          onPaid && onPaid()
        }
      }}
    />
  )
}

export default PurchasePagePopup

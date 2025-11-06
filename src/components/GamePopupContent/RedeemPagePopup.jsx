import { useDispatch, useSelector } from 'react-redux'
import './purchasePage.scss'

import { BreezePaymentPage } from '@breeze.cash/ui'
import { breezeCashDepositCallBack } from '../../redux-store/redux/thunk/BreezeCash/BreezeCash'

const RedeemPagePopup = () => {
  const dispatch = useDispatch()
  const { breezeCashDetails } = useSelector((state) => state.breezeCash)

  if (!breezeCashDetails) return null

  return (
    <BreezePaymentPage
      pageId={breezeCashDetails?.data?.data?.id}
      clientSecret={breezeCashDetails?.data?.data?.clientSecret}
      onPaymentStatusChange={(status) => {
        const payload = {
          pageId: breezeCashDetails?.data?.data?.id,
          status: status,
          amount: breezeCashDetails?.data?.data?.amount
        }
        dispatch(breezeCashDepositCallBack({ payload }))
      }}
    />
  )
}

export default RedeemPagePopup

import { useDispatch, useSelector } from 'react-redux'
import './purchasePage.scss'

import { BreezePaymentPage } from '@breeze.cash/ui'
import { breezeCashDepositCallBack } from '../../redux-store/redux/thunk/BreezeCash/BreezeCash'

const RedeemPagePopup = () => {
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
        const payload = {
          pageId,
          status: status,
          amount
        }
        dispatch(breezeCashDepositCallBack({ payload }))
      }}
    />
  )
}

export default RedeemPagePopup

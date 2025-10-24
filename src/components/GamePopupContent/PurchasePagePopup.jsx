import { useSelector } from 'react-redux'
import './purchasePage.scss'

import { BreezePaymentPage } from '@breeze.cash/ui'

const PurchasePagePopup = ({ setPaymentPage }) => {
  const { breezeCashDetails } = useSelector((state) => state.breezeCash)

  if (!breezeCashDetails) return null

  return (
    <BreezePaymentPage
      pageId={breezeCashDetails?.data?.data?.id}
      clientSecret={breezeCashDetails?.data?.data?.clientSecret}
      onPaymentStatusChange={(status) => {
        console.log('✌️ Payment Status --->', status)
        if (status === 'PAID') {
          window.location.reload()
        }
      }}
    />
  )
}

export default PurchasePagePopup

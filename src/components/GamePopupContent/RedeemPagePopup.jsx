import { useSelector } from 'react-redux'
import './purchasePage.scss'

const RedeemPagePopup = () => {
  const { breezeCashDetails } = useSelector((state) => state.breezeCash)

  if (!breezeCashDetails) {
    return (
      <div className='text-center w-100 my-4'>
        <p>Loading redeem page...</p>
      </div>
    )
  }

  // Use the payout URL returned by create-payout-page
  const url = breezeCashDetails?.data?.data?.url

  if (!url) {
    return (
      <div className='text-center w-100 my-4'>
        <p>Unable to load payout page.</p>
      </div>
    )
  }

  return (
    <iframe
      title='BreezeCash Payout'
      src={url}
      // Allowlist common capabilities used by hosted payment pages
      allow='payment *; clipboard-write *; accelerometer; autoplay; camera; gyroscope; encrypted-media; microphone'
      onLoad={() => {
        window.addEventListener('message', (event) => {
          if (event.origin === new URL(url).origin) {
            // Handle message from iframe here
            console.log('Message received from iframe:', event.data)
          }
        })
      }}
    />
  )
}

export default RedeemPagePopup

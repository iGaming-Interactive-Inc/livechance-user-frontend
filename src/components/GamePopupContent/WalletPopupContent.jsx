import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

// import { useHistory } from 'react-router-dom'

import { ChipsIcon, NoteIcon, PlusIcon } from '../../icons'
import { loadBreezeCashPurchasePage } from '../../redux-store/redux/thunk/BreezeCash/BreezeCash'
import PurchasePagePopup from './PurchasePagePopup'

const coinData = [
  {
    amount: '10K',
    price: '$10',
    free: 'Free 10.10'
  },
  {
    amount: '20K',
    price: '$20',
    free: 'Free 20.20'
  },
  {
    amount: '30K',
    price: '$30',
    free: 'Free 30.30'
  },
  {
    amount: '40K',
    price: '$10',
    free: 'Free 10.10'
  },
  {
    amount: '50K',
    price: '$20',
    free: 'Free 20.20'
  },
  {
    amount: '60K',
    price: '$30',
    free: 'Free 30.30'
  }
]
const WalletPopupContent = ({ setWalletPopup }) => {
  const dispatch = useDispatch()
  const [paymentPage, setPaymentPage] = useState(false)
  const { allCurrencies } = useSelector((state) => state.gameSetting)
  const { user } = useSelector((state) => state.user)
  const [selectedCurrency, setSelectedCurrency] = useState(null)

  useEffect(() => {
    // filter out crypto currencies and map with user wallet's respective currency also set initial selected currency
    if (allCurrencies?.length && user?.wallets?.length) {
      const currencies = {}
      allCurrencies?.forEach((curr) => {
        if (!curr?.isFiat) {
          currencies[curr?.code] = user?.wallets?.find(wallet => wallet?.currencyId === curr?.id)
        }
      })
      if (currencies && currencies[Object.keys(currencies)[0]]) setSelectedCurrency(selectedCurrency ? currencies[selectedCurrency?.currency?.code] : currencies[Object.keys(currencies)[0]])
    }
  }, [allCurrencies, user?.wallets])

  const handlePurchasePage = () => {
    setPaymentPage(true)
    const payload = {
      currencyCode: 'USD',
      amount: 110
    }
    dispatch(loadBreezeCashPurchasePage({ payload }))
  }

  useEffect(() => {
    return () => {
      setPaymentPage(false)
    }
  }, [])

  if (paymentPage) {
    return (
      <PurchasePagePopup
        setPaymentPage={setPaymentPage}
      />
    )
  }
  return (
    <>
      <div>
        <div>
          <p>
            Purchase BlueChips
          </p>
        </div>
        <div className='d-flex justify-content-between wallet-bundle-section flex-column flex-lg-row'>
          <p>
            Select the amount you would like to purchase and <br /> proceed to check out. 100% secure.
          </p>

          <ul className='d-flex list-unstyled mb-0 align-items-center gap-3 p-3'>
            <li className='d-flex gap-2 align-items-center'>
              <span>
                1
              </span>
              Choose Bundle
            </li>

            <li className='d-flex gap-2 align-items-center'>
              <span>
                2
              </span>
              Checkout on next page
            </li>
          </ul>
        </div>

        <div className='coin-group-parent mt-3'>
          {coinData.map((item, index) => (
            <div className='coin-group position-relative' key={index}>
              <div className='coin-wrapper'>
                <div className='large-coin position-relative'>
                  <ChipsIcon />
                  <p className='amount position-absolute'>{item.amount}</p>
                </div>
              </div>

              <div className='group-bottom'>
                <h4>{item.price}</h4>
                <p>
                  {item.free}
                  <NoteIcon />
                </p>
              </div>

              <div className='position-absolute top-0 end-0'>
                <button className='pulse-icon'>
                  <PlusIcon />
                </button>
              </div>
              <div className='p-4 gap-3 position-absolute inset-0 group-overlay h-100 w-100 d-flex justify-content-center align-items-center flex-column'>
                <div className='d-flex gap-4'>
                  <span className='d-flex gap-2 align-items-center'>
                    10K
                    <ChipsIcon />
                  </span>
                  <span className='d-flex gap-2 align-items-center'>
                    10
                    <NoteIcon />
                  </span>
                </div>

                <div className='d-flex flex-column'>
                  <span>
                    Price:
                  </span>
                  <h5 className='m-0'>
                    $10
                  </h5>
                </div>

                <div className='buy-button w-100'>
                  <button className='common-btn w-100' onClick={() => handlePurchasePage()}>
                    Buy
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

export default WalletPopupContent

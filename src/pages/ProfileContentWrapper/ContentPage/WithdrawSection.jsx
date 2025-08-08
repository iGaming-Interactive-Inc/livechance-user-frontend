import { useEffect, useState } from 'react'
import 'react-phone-input-2/lib/style.css'
import { useDispatch, useSelector } from 'react-redux'
import WithdrawCard from '../../../components/WithdrawCard'
import { getWithdrawRequest } from '../../../redux-store/redux/thunk/Users/User'
import { MIN_WITHDRAW_AMOUNT } from '../../../utils/constants'

import { useTranslation } from 'react-i18next'
import { useToast } from '../../../components/CustomAddToast'

const WithdrawSection = () => {
  const { user } = useSelector((state) => state.user)

  const [selectedWalletInfo, setSelectedWalletInfo] = useState(null)
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [withdrawAddress, setWithdrawAddress] = useState('')
  const [withdrawRequestData, setWithdrawRequestData] = useState(null)
  const { t } = useTranslation('transaction')
  const dispatch = useDispatch()
  const { addToast } = useToast()

  useEffect(() => {
    // Refetch user and history data after withdraw placed
    if (withdrawRequestData?.status === 'pending') {
      addToast({ message: t('withdraw.withdrawPending'), appearance: 'success' })
      setWithdrawAmount('')
      setWithdrawAddress('')
    }
  }, [withdrawRequestData])

  const handleWithdrawRequest = async () => {
    if (selectedWalletInfo) {
      if (withdrawAmount && withdrawAddress) {
        if (selectedWalletInfo.amount >= parseFloat(withdrawAmount)) {
          if (parseFloat(withdrawAmount) >= MIN_WITHDRAW_AMOUNT) {
            try {
              const params = {
                withdrawalAmount: parseFloat(withdrawAmount),
                walletId: parseInt(selectedWalletInfo.id),
                withdrawalAddress: withdrawAddress
              }
              // dispatch(setLoader(true))
              dispatch(getWithdrawRequest({ params, addToast, setWithdrawRequestData }))
            } catch (e) {
              addToast({ message: e.message, appearance: 'error' })
            }
          } else {
            addToast({ message: t('withdraw.minAmount', { min: MIN_WITHDRAW_AMOUNT }), appearance: 'error' })
          }
        } else {
          addToast({ message: t('withdraw.noBalance'), appearance: 'error' })
        }
      } else {
        addToast({ message: t('withdraw.enterFields'), appearance: 'error' })
      }
    } else {
      addToast({ message: t('withdraw.selectWallet'), appearance: 'error' })
    }
  }

  const getUserWallets = () => {
    return user.wallets.map((wallet, index) => (

      !wallet.currency.isFiat && (
        <WithdrawCard
          wallet={wallet}
          setSelectedWallet={setSelectedWalletInfo}
          setWithdrawAmount={setWithdrawAmount}
          setWithdrawAddress={setWithdrawAddress}
          withdrawAmount={withdrawAmount}
          withdrawAddress={withdrawAddress}
        />
      // </div>
      )

    ))
  }
  return (
    <div className='profile-details-card'>

      <img src='/assets/images/stock-images/my-profile-bg-details-top.png' className='img-fluid mx-auto d-block bg-top' alt='My Profile Details BG' />
      <img src='/assets/images/stock-images/my-profile-bg-details-center.png' className='img-fluid mx-auto d-block bg-center' alt='My Profile Details BG' />
      <img src='/assets/images/stock-images/my-profile-bg-details-bottom.png' className='img-fluid mx-auto d-block bg-bottom' alt='My Profile Details BG' />

      <div className='content-box'>
        <div className='upper-details-box'>
          <div className='basic-details-box'>
            <h1 className='section-title'>{t('withdraw.title')}</h1>
            <p className='pera-text text-center mb-4'>
              {t('withdraw.sub-title')}
            </p>
            <div className='row justify-content-center'>
              <div className='col-lg-12 col-sm-12'>
                <div className='accordion-box'>
                  <div
                    className='accordion accordion-flush'
                    id='accordionWithdraw'
                  >
                    {user && getUserWallets()}
                  </div>
                </div>
              </div>
              <div className='col-lg-8 col-sm-10 mt-5 mb-3'>
                <button
                  className='btn mainBtn w-100'
                  onClick={() => handleWithdrawRequest()}
                >
                  {t('withdraw.withdrawBtn')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WithdrawSection

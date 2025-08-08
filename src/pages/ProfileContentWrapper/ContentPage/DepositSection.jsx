import { useEffect } from 'react'
import 'react-phone-input-2/lib/style.css'
import { useDispatch, useSelector } from 'react-redux'
import currencyList from '../../../utils/currency.json'

import QRCode from 'qrcode.react'
import { useTranslation } from 'react-i18next'
import { useToast } from '../../../components/CustomAddToast'
import { generateWalletAddress } from '../../../redux-store/redux/thunk/Users/User'
import { copyToClipboard } from '../../../utils/helper'

const DepositSection = () => {
  const { user, selectedWallet } = useSelector(state => state.user)
  const { addToast } = useToast()
  const dispatch = useDispatch()
  const { t } = useTranslation('transaction')

  const handleCopyCode = e => {
    const isCopySuccessfull = copyToClipboard(e)
    if (!isCopySuccessfull) { return addToast({ message: t('deposit.copyNotSupported'), appearance: 'error' }) }

    addToast({ message: t('deposit.copied'), appearance: 'success' })
    return null
  }

  useEffect(() => {
    if (selectedWallet && !selectedWallet?.walletAddress) {
      const params = {
        currencyCode: selectedWallet.currency.code,
        currencyId: Number(selectedWallet.currency.id)
      }
      dispatch(generateWalletAddress({ params }))
    }
  }, [user, selectedWallet])

  const generateAddress = (wallet) => {
    if (!wallet?.walletAddress) {
      const params = {
        currencyCode: wallet.currency.code,
        currencyId: Number(wallet.currency.id)
      }
      dispatch(generateWalletAddress({ params }))
    }
  }
  const getUserWallets = () => {
    return user.wallets.map((wallet, index) => (
      <div className='accordion-item' key={`flush-collapse${index}`}>
        <h2 className='accordion-header' id='flush-headingOne'>
          <button
            className='accordion-button collapsed'
            type='button'
            data-bs-toggle='collapse'
            data-bs-target={`#flush-collapse${index}`}
            aria-expanded='true'
            aria-controls={`flush-collapse${index}`}
            onClick={() => generateAddress(wallet)}
          >
            <div className='img-box'>
              <img
                src={currencyList[wallet.currency.code.toLowerCase()]?.coinImg}
                className='img-fluid'
                alt='Currency Img'
              />
            </div>
            <div className='d-flex justify-content-between w-100'>
              <span className='text'>{wallet.currency.code}</span>
              <span className='figure-text'>{wallet.amount}</span>
            </div>
          </button>
        </h2>
        <div
          id={`flush-collapse${index}`}
          className='accordion-collapse collapse'
          aria-labelledby='flush-headingOne'
          data-bs-parent='#accordionDeposit'
        >
          <div className='accordion-body'>
            <div className='row'>
              <div className='col-lg-9 col-sm-8 d-flex justify-content-center flex-column'>
                <div className='input-group btnAfter mb-3'>
                  <input
                    type='text'
                    className='form-control form-icon form-copy'
                    placeholder='Refer Link'
                    aria-describedby='button-addon1'
                    value={wallet?.walletAddress}
                  />
                  <button
                    type='button'
                    className='addonBtn cursor-pointer'
                    id='button-addon1'
                  >
                    <img
                      src='/assets/images/svg/icon-copy.svg'
                      className='img-fluid '
                      alt='Copy Icon'
                      onClick={e => handleCopyCode(wallet?.walletAddress)}
                    />
                  </button>
                </div>
              </div>
              <div className='col-lg-3 col-sm-4'>
                {wallet?.walletAddress && (
                  <div className='qr-code-box'>
                    <div className='qr-code'>
                      <QRCode value={wallet?.walletAddress} />{' '}
                    </div>
                  </div>

                )}
              </div>
              <div className='col-lg-12 col-sm-12'>
                <ul className='list-text-box'>
                  <li className='list-text'>
                    Only send {wallet.currency.code} to this address
                  </li>
                  <li className='list-text'>
                    {t('deposit.warningText')}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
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
            <h1 className='section-title'>{t('deposit.title')}</h1>
            <p className='pera-text text-center mb-4'>
              {t('deposit.sub-title')}
            </p>
            <div className='row justify-content-center'>
              <div className='col-lg-12 col-sm-12'>
                <div className='accordion-box'>
                  <div
                    className='accordion accordion-flush'
                    id='accordionDeposit'
                  >
                    {user && getUserWallets()}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DepositSection

import { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'

import { ChipsIcon, NoteIcon, PlusIcon } from '../../icons'
import { formatPrice, showChipsInFormat } from '../../utils/helper'
import PurchaseModal from '../PurchaseModal'
import { fetchUserInformation } from '../../redux-store/redux/thunk/Users/User'
import { setFirstBonusPurchasedFlag } from '../../utils/common-services/cookie.services'
import { ROUTE_PATHS } from '../../utils/constants'

// coinData replaced by API-driven packages
const WalletPopupContent = ({ setWalletPopup }) => {
  const { t } = useTranslation('home')
  const { allCurrencies } = useSelector((state) => state.gameSetting)
  const { user } = useSelector((state) => state.user)
  const { list: packages = [] } = useSelector(state => state.purchase)
  const [selectedCurrency, setSelectedCurrency] = useState(null)
  const [showPurchaseModal, setShowPurchaseModal] = useState(false)
  const dispatch = useDispatch()
  const [selectedPkg, setSelectedPkg] = useState(null)
  const history = useHistory()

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

  const handlePurchasePage = (pkg) => {
    setSelectedPkg(pkg)
    setShowPurchaseModal(true)
  }

  const filteredPackages = packages.filter(pkg => !pkg?.moreDetails?.firstPurchaseBonusPackage && !pkg?.moreDetails?.limitedTimeOffer)

  const handlePlayForFree = useCallback((e) => {
    e.preventDefault()
    try {
      const modalEl = document.getElementById('walletModal')
      if (modalEl && window?.bootstrap?.Modal) {
        // Hide if shown
        const instance = window.bootstrap.Modal.getInstance(modalEl) || new window.bootstrap.Modal(modalEl)
        instance.hide()
      } else {
        // Fallback: click on any close button available
        const closeBtn = document.querySelector("#walletModal [data-bs-dismiss='modal'], #walletModal .btn-close")
        if (closeBtn) closeBtn.click()
      }
    } catch (_) {}
    // Also update React state so popup content can reset
    setWalletPopup && setWalletPopup(false)
    history.push(ROUTE_PATHS.GET_COINS)
  }, [history, setWalletPopup])
  return (
    <>
      <div>
        <div>
          <p>
            {t('getCoins.purchaseBlueChips')} <span className='mx-1'>{t('common.or')}</span>
            <a
              href={ROUTE_PATHS.GET_COINS}
              onClick={handlePlayForFree}
              style={{ color: 'var(--buttonBg)', fontWeight: 700, textDecoration: 'underline' }}
            >
              {t('getCoins.playForFree')}
            </a>
          </p>
        </div>
        <div className='d-flex justify-content-between align-items-end wallet-bundle-section flex-column flex-lg-row'>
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
          {filteredPackages.length > 0
            ? (
                filteredPackages.map((pkg, index) => (
                  <div className='coin-group position-relative' key={pkg.id || index}>
                    <div className='coin-wrapper'>
                      <div className='large-coin position-relative'>
                        <ChipsIcon />
                        <p className='amount position-absolute'>{showChipsInFormat(pkg.goldCoin)}</p>
                      </div>
                    </div>

                    <div className='group-bottom'>
                      <h4>${formatPrice(pkg.amountInUsd, false, 2)}</h4>
                      <p>
                        Free {pkg.sweepCoin}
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
                          {showChipsInFormat(pkg.goldCoin)}
                          <ChipsIcon />
                        </span>
                        <span className='d-flex gap-2 align-items-center'>
                          {pkg.sweepCoin}
                          <NoteIcon />
                        </span>
                      </div>

                      <div className='d-flex flex-column'>
                        <span>
                          Price:
                        </span>
                        <h5 className='m-0'>
                          ${formatPrice(pkg.amountInUsd, false, 2)}
                        </h5>
                      </div>

                      <div className='buy-button w-100'>
                        <button className='common-btn w-100' onClick={() => handlePurchasePage(pkg)}>
                          Buy
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )
            : (
              <p className='text-center w-100 no-package-available'>No packages available.</p>
              )}
        </div>
      </div>
      <PurchaseModal
        show={showPurchaseModal}
        onClose={() => setShowPurchaseModal(false)}
        onSuccess={() => {
          // Close the Bootstrap modal reliably instead of relying solely on React state
          try {
            const closeBtn = document.querySelector("#walletModal [data-bs-dismiss='modal'], #walletModal .btn-close")
            if (closeBtn) {
              closeBtn.click()
            }
          } catch (e) {
            console.error('Error closing Wallet modal:', e)
          } finally {
            dispatch(fetchUserInformation())
            setFirstBonusPurchasedFlag()
            setWalletPopup && setWalletPopup(false)
          }
        }}
        pkg={selectedPkg}
        currencyCode='USD'
        title='Checkout'
      />
    </>
  )
}

export default WalletPopupContent

import React, { useEffect, useState } from 'react'

import './firstPurchaseBonusPopup.scss'
import { CommonButton } from '../../CustomButton'
import CommonPopup from '../../CommonPopup'
import { isMobile } from 'react-device-detect'
import { formatWalletAmount } from '../../../utils/common-functions'
import { useSelector } from 'react-redux'
import PurchaseModal from '../../PurchaseModal'

const FirstPurchaseBonusPopup = ({ onCancel = () => {}, onPurchaseSuccess = () => {} }) => {
  const { list: packages = [] } = useSelector(state => state.purchase)

  const [firstPurchaseBonusData, setFirstPurchaseBonusData] = useState(null)
  const [showPurchaseModal, setShowPurchaseModal] = useState(false)
  const [selectedPkg, setSelectedPkg] = useState(null)

  const formatAbbreviatedNumber = (value) => {
    if (value === null || value === undefined) return '0'
    const num = Number(value)
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M'
    if (num >= 1_000) return (num / 1_000).toFixed(1).replace(/\.0$/, '') + 'k'
    return num.toString()
  }
  useEffect(() => {
    // Find the first purchase bonus package in the packages array
    const firstPurchasePackage = packages.find(pkg => pkg?.moreDetails?.firstPurchaseBonusPackage)

    // If the package exists, set the bonus data
    if (firstPurchasePackage) {
      setFirstPurchaseBonusData({
        newPrice: parseFloat(firstPurchasePackage.amountInUsd), // You can adjust this logic if needed for different newPrice
        chips: parseFloat(firstPurchasePackage.goldCoin),
        cash: parseFloat(firstPurchasePackage.sweepCoin)
      })
      setSelectedPkg(firstPurchasePackage)
    }
  }, [packages])

  if (!firstPurchaseBonusData) {
    return null
  }
  const {
    oldPrice = 30.00,
    newPrice = 20.00,
    chips = '',
    cash = ''
  } = firstPurchaseBonusData

  const handlePurchasePage = () => {
    if (selectedPkg) {
      setShowPurchaseModal(true)
    }
  }

  return (
    <CommonPopup
      modalBodyClasses='first-purchase-bonus-popup'
      hideCloseButton
      showHeader={false}
      modalCloseHandler={onCancel}
      closeOnOutsideClick
      classes='first-purchase-bonus-popup-wrapper'
    >
      <button
        type='button'
        className='bonus-popup-close-btn'
        onClick={onCancel}
        aria-label='Close'
      >
        &times;
      </button>
      <div className='first-purchase-graphic-mobile d-block d-md-none'>
        <div className='bonus-background'>
          <img src='/assets/images/background/firstPurchaseGraphicMobile.png' className='first-purchase-graphic' alt='bonus backgruond' />
        </div>
      </div>
      <div className='bonus-container'>
        <div className='first-purchase-card-left-section'>
          <div className='bonus-card-left-top-section'>
            <div className='top-section-content'>
              <div className='bonus-header'>
                <div className='bonus-title'>First Purchase Offer</div>
                <div className='bonus-subtitle'>
                  <span className='old-price'>${oldPrice.toFixed(2)}</span>
                  <svg xmlns='http://www.w3.org/2000/svg' width='20' height='9' viewBox='0 0 20 9' fill='none'>
                    <path d='M20 4.33008L12.5 -4.80214e-05L12.5 8.66021L20 4.33008ZM0 4.33008L-6.55671e-08 5.08008L13.25 5.08008L13.25 4.33008L13.25 3.58008L6.55671e-08 3.58008L0 4.33008Z' fill='white' />
                  </svg>
                  <span className='discounted-price'>${newPrice.toFixed(2)}</span>
                </div>
              </div>
              <div className='bonus-values'>
                <div className='bonus-item blue-chip'>
                  <div className='bonus-value'>{formatAbbreviatedNumber(chips)}</div>
                  <div className='bonus-icon'>
                    <img src='/assets/images/common/bluechip-glow-icon.png' className='clue-chip-32x' alt='blue-chip' />
                  </div>
                </div>
                <div className='bonus-item live-cash'>
                  <div className='bonus-free'>FREE</div>
                  <div className='bonus-value'>{(isMobile ? formatWalletAmount(cash?.toFixed(2)) : cash?.toFixed(2))}</div>
                  <div className='bonus-icon'>
                    <img src='/assets/images/common/livecash.png' className='live-cash-32x' alt='live-cash' />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <CommonButton
            label='Claim Now'
            variant='primary'
            className='bonus-button'
            onClick={handlePurchasePage}
          />
        </div>
        <div className='first-bonus-card-right-section d-none d-md-block'>
          <div className='bonus-background'>
            <img src='/assets/images/background/firstPurchaseGraphic.png' className='first-purchase-graphic' alt='bonus backgruond' />
          </div>
        </div>
      </div>

      {/* Purchase modal for checkout */}
      <PurchaseModal
        show={showPurchaseModal}
        onClose={() => {
          setShowPurchaseModal(false)
          onCancel()
        }}
        onSuccess={() => { onPurchaseSuccess() }}
        pkg={selectedPkg}
        currencyCode='USD'
        title='Checkout'
      />
    </CommonPopup>
  )
}

export default FirstPurchaseBonusPopup

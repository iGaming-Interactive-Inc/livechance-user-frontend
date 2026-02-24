import React, { useState } from 'react'

import './limitedTimeOfferPopup.scss'
import { CommonButton } from '../../CustomButton'
import CommonPopup from '../../CommonPopup'
import PurchaseModal from '../../PurchaseModal'
import { useSelector } from 'react-redux'

const LimitedTimeOfferPopup = ({ onCancel = () => {}, onPurchaseSuccess = () => {} }) => {
  const { list: packages = [] } = useSelector(state => state.purchase)

  const [showPurchaseModal, setShowPurchaseModal] = useState(false)
  const [selectedPkg, setSelectedPkg] = useState(null)

  // Use first purchase bonus package (same source) or first available package
  const targetPkg = packages.find(pkg => pkg?.moreDetails?.firstPurchaseBonusPackage) || packages[0]

  const handlePurchasePage = () => {
    if (targetPkg) {
      setSelectedPkg(targetPkg)
      setShowPurchaseModal(true)
    }
  }

  return (
    <CommonPopup
      modalBodyClasses='limited-time-offer-popup'
      hideCloseButton
      showHeader={false}
      modalCloseHandler={onCancel}
      closeOnOutsideClick
      classes='limited-time-offer-popup-wrapper'
    >
      <button
        type='button'
        className='bonus-popup-close-btn'
        onClick={onCancel}
        aria-label='Close'
      >
        &times;
      </button>
      <div className='limited-time-graphic-mobile d-block d-md-none'>
        <div className='bonus-background'>
          <img src='/assets/images/background/firstPurchaseGraphicMobile.png' className='limited-time-graphic' alt='bonus background' />
        </div>
      </div>
      <div className='bonus-container'>
        <div className='limited-time-card-left-section'>
          <div className='bonus-card-left-top-section'>
            <div className='top-section-content'>
              <div className='bonus-header'>
                <div className='bonus-title'>Limited Time Offer</div>
                <div className='bonus-subtitle'>
                  <span className='old-price'>$30.00</span>
                  <svg xmlns='http://www.w3.org/2000/svg' width='20' height='9' viewBox='0 0 20 9' fill='none'>
                    <path d='M20 4.33008L12.5 -4.80214e-05L12.5 8.66021L20 4.33008ZM0 4.33008L-6.55671e-08 5.08008L13.25 5.08008L13.25 4.33008L13.25 3.58008L6.55671e-08 3.58008L0 4.33008Z' fill='white' />
                  </svg>
                  <span className='discounted-price'>$10.00</span>
                </div>
              </div>
              <div className='bonus-values'>
                <div className='bonus-item blue-chip'>
                  <div className='bonus-value'>30k</div>
                  <div className='bonus-icon'>
                    <img src='/assets/images/common/bluechip-glow-icon.png' className='clue-chip-32x' alt='blue-chip' />
                  </div>
                </div>
                <div className='bonus-item live-cash'>
                  <div className='bonus-free'>FREE</div>
                  <div className='bonus-value'>$27</div>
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
        <div className='limited-time-card-right-section d-none d-md-block'>
          <div className='bonus-background'>
            <img src='/assets/images/background/firstPurchaseGraphic.png' className='limited-time-graphic' alt='bonus background' />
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

export default LimitedTimeOfferPopup

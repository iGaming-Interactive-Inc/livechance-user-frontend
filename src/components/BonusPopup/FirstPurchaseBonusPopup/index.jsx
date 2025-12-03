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
      <div className='bonus-container'>
        <div className='first-purchase-bonus-card'>
          <div className='bonus-header'>
            <div className='bonus-title'>First Purchase Offer</div>

            <div className='price-section'>
              <span className='old-price'>${oldPrice.toFixed(2)}</span>
              <span className='arrow-icon'>→</span>
              <span className='new-price'>${newPrice.toFixed(2)}</span>
            </div>

            <div className='bonus-values'>
              <div className='bonus-item'>
                <div className='bonus-value'>
                  {formatAbbreviatedNumber(chips)}
                </div>
                <div className='bonus-icon'>
                  <img
                    src='/assets/images/common/bluechip-glow-icon.png'
                    className='chip-32x'
                    alt='blue-chip'
                  />
                </div>
              </div>
              <div className='bonus-item'>
                <div className='bonus-value'>
                  {isMobile ? formatWalletAmount(cash?.toFixed(2)) : cash?.toFixed(2)}
                </div>
                <div className='bonus-icon'>
                  <img
                    src='/assets/images/common/livecash.png'
                    className='cash-32x'
                    alt='live-cash'
                  />
                </div>
              </div>
            </div>
          </div>

          <div className='bonus-background'>
            {/* Floating money bills */}
            <div className='floating-money money-1'>
              <img
                src='/assets/images/common/money-bill.png'
                alt='money'
                style={{ width: '80px', transform: 'rotate(-15deg)' }}
              />
            </div>
            <div className='floating-money money-2'>
              <img
                src='/assets/images/common/money-bill.png'
                alt='money'
                style={{ width: '70px', transform: 'rotate(20deg)' }}
              />
            </div>
            <div className='floating-money money-3'>
              <img
                src='/assets/images/common/money-bill.png'
                alt='money'
                style={{ width: '90px', transform: 'rotate(-10deg)' }}
              />
            </div>
            <div className='floating-money money-4'>
              <img
                src='/assets/images/common/money-bill.png'
                alt='money'
                style={{ width: '75px', transform: 'rotate(25deg)' }}
              />
            </div>

            <div className='bonus-background'>
              <img src='/assets/images/background/firstBonusCardBg.png' className='bonus-card-bg' alt='bonus backgruond' />
            </div>
          </div>

          <CommonButton
            label='Claim Now'
            variant='primary'
            className='bonus-button'
            onClick={handlePurchasePage}
          />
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

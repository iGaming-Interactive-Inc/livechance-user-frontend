import React from 'react'

import './firstPurchaseBonusPopup.scss'
import { CommonButton } from '../../CustomButton'
import CommonPopup from '../../CommonPopup'
import { isMobile } from 'react-device-detect'
import { formatWalletAmount } from '../../../utils/common-functions'

const FirstPurchaseBonusPopup = ({
  bonusData = {},
  onCancel = () => {},
  onAccept = () => {}
}) => {
  const {
    oldPrice = 20.00,
    newPrice = 30.00,
    chips = 10000,
    cash = 3.00
  } = bonusData

  return (
    <CommonPopup
      modalBodyClasses='first-purchase-bonus-popup'
      hideCloseButton
      showHeader={false}
      modalCloseHandler={onCancel}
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
                  {isMobile ? formatWalletAmount(chips?.toFixed(2)) : chips?.toFixed(0)}k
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
            label="Let's Play"
            variant='primary'
            className='bonus-button'
            onClick={onAccept || onCancel}
          />
        </div>
      </div>
    </CommonPopup>
  )
}

export default FirstPurchaseBonusPopup

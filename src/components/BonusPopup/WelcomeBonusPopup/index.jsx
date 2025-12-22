import React from 'react'

import './welcomeBonusPopup.scss'
import { CommonButton } from '../../CustomButton'
import CommonPopup from '../../CommonPopup'
import { isMobile } from 'react-device-detect'
import { formatWalletAmount } from '../../../utils/common-functions'

const WelcomeBonusPopup = ({ welcomeBonus = {}, onCancel = () => {} }) => {
  const { bonus: { joiningBonusAmount = 0, joiningBonusChips = 0 } = {} } = welcomeBonus
  return (
    <CommonPopup
      modalBodyClasses='first-bonus-popup'
      hideCloseButton
      showHeader={false}
      modalCloseHandler={onCancel}
      classes='first-bonus-popup-wrapper'
    >
      <div className='first-bonus-graphic-mobile d-block d-md-none'>
        <div className='bonus-background'>
          <img src='/assets/images/background/firstPurchaseGraphicMobile.png' className='first-purchase-graphic' alt='bonus backgruond' />
        </div>
      </div>
      <div className='bonus-container'>
        <div className='first-bonus-card-left-section'>
          <div className='bonus-card-left-top-section'>
            <div className='top-section-content'>
              <div className='bonus-header'>
                <div className='bonus-title'>Welcome Bonus</div>
                <div className='bonus-subtitle'>
                  Here is your welcome bonus to get started:
                </div>
              </div>
              <div className='bonus-values'>
                <div className='bonus-item blue-chip'>
                  <div className='bonus-value'>{isMobile ? formatWalletAmount(joiningBonusChips?.toFixed(2)) : joiningBonusChips?.toFixed(2)}</div>
                  <div className='bonus-icon'>
                    <img src='/assets/images/common/bluechip-glow-icon.png' className='clue-chip-32x' alt='blue-chip' />
                  </div>
                </div>
                <div className='bonus-item live-cash'>
                  <div className='bonus-value'>{(isMobile ? formatWalletAmount(joiningBonusAmount?.toFixed(2)) : joiningBonusAmount?.toFixed(2))}</div>
                  <div className='bonus-icon'>
                    {/* <LiveCashWithGlowIcon /> */}
                    <img src='/assets/images/common/livecash.png' className='live-cash-32x' alt='live-cash' />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <CommonButton
            label='Let’s Play'
            variant='primary'
            className='bonus-button'
            onClick={onCancel}
          />
        </div>
        <div className='first-bonus-card-right-section d-none d-md-block'>
          <div className='bonus-background'>
            <img src='/assets/images/background/firstPurchaseGraphic1.png' className='first-purchase-graphic' alt='bonus backgruond' />
          </div>
        </div>
      </div>
    </CommonPopup>
  )
}

export default WelcomeBonusPopup

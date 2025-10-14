import React from 'react'

import './firstBonusPopup.scss'
import { CommonButton } from '../../CustomButton'
import CommonPopup from '../../CommonPopup'

const FirstBonusPopup = ({ bonusData, onCancel = () => {} }) => {
  return (
    <CommonPopup
      modalBodyClasses='first-bonus-popup'
      hideCloseButton
      showHeader={false}
      onCancel={onCancel}
      classes='first-bonus-popup-wrapper'
    >
      <div className='bonus-container'>
        <div className='first-bonus-card'>
          <div className='bonus-header'>
            <div className='bonus-title'>Welcome Bonus</div>
            <div className='bonus-subtitle'>
              Here is your welcome bonus to get started:
            </div>
            <div className='bonus-values'>
              <div className='bonus-item'>
                <div className='bonus-value'>10k</div>
                <div className='bonus-icon'>
                  <img src='/assets/images/common/bluechip.png' className='clue-chip-32x' alt='blue-chip' />
                </div>
              </div>
              <div className='bonus-item'>
                <div className='bonus-value'>3.00</div>
                <div className='bonus-icon'>
                  {/* <LiveCashWithGlowIcon /> */}
                  <img src='/assets/images/common/livecash.png' className='live-cash-32x' alt='live-cash' />
                </div>
              </div>
            </div>
          </div>

          <div className='bonus-background'>
            {/* Placeholder images and background elements */}
            {/* <img src="https://placehold.co/15x14" alt="" className="img-1" /> */}
            {/* <img src="https://placehold.co/25x15" alt="" className="img-2" /> */}
            <img src='/assets/images/background/firstBonusCardBg.png' className='bonus-card-bg' alt='bonus backgruond' />
            {/* Add remaining <img> tags with proper classNames and styling in CSS */}
          </div>

          <CommonButton
            label='Let’s Play'
            variant='primary'
            className='bonus-button'
          />
        </div>
      </div>
    </CommonPopup>
  )
}

export default FirstBonusPopup

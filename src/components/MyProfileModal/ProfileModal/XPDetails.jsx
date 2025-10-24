import React from 'react'

const XPDetails = () => {
  return (
    <div class='xp-earn'>
      <div class='xp-left-section'>
        <div class='section-title'>Earn XP and Level Up</div>
        <div>
          <div class='xp-info'>1 xp per 100.00 Bluechips played</div>
          <div class='xp-info'>10 xp per 1 LiveCash played</div>
        </div>
      </div>
      <div class='xp-right-section'>
        <div class='xp-stats-bluechips'>
          <img src='/assets/images/common/bluechip-glow-icon.png' className='clue-chip-32x' alt='blue-chip' />
          <div class='stats-text'>
            <span class='stats-number'>270k</span> played
          </div>
        </div>
        <div class='xp-stats-livecash'>
          <img src='/assets/images/common/livecash.png' className='live-cash-32x' alt='live-cash' />
          <div class='stats-text'>
            <span class='stats-number'>27</span> played
          </div>
        </div>
      </div>
    </div>
  )
}
export default XPDetails

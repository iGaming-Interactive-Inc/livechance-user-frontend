import React from 'react'
import { formatWalletAmount } from '../../../utils/common-functions'

const XPDetails = ({ user }) => {
  return (
    <div className='xp-earn'>
      <div className='xp-left-section'>
        <div className='section-title'>Earn XP and Level Up</div>
        <div>
          <div className='xp-info'>1 XP per 100.00 BlueChips played</div>
          <div className='xp-info'>10 XP per 1 LiveCash played</div>
        </div>
      </div>
      <div className='xp-right-section'>
        <div className='xp-stats-bluechips'>
          <img src='/assets/images/common/bluechip-glow-icon.png' className='clue-chip-32x' alt='blue-chip' />
          <div className='stats-text'>
            <span className='stats-number'>{user?.totalBets?.totalGCBets ? formatWalletAmount(user?.totalBets?.totalGCBets) : 0}</span> played
          </div>
        </div>
        <div className='xp-stats-livecash'>
          <img src='/assets/images/common/livecash.png' className='live-cash-32x' alt='live-cash' />
          <div className='stats-text'>
            <span className='stats-number'>{user?.totalBets?.totalSCBets ? formatWalletAmount(user?.totalBets?.totalSCBets) : 0}</span> played
          </div>
        </div>
      </div>
    </div>
  )
}
export default XPDetails

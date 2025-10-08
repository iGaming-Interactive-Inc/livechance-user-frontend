import React from 'react'

import './_profileModal.scss'
import XPDetails from './XPDetails'
import ReferralDetails from './ReferralDetails'
import RedeemBalanceSection from './RedeemBalanceSection'
import LevelUpRewards from './LevelUpRewards'
import PersonalDetails from './PersonalDetails'

const ProfileModal = ({ user }) => {
  return (
    <div className='profile-modal-wrapper'>
      <PersonalDetails user={user} />
      <XPDetails />
      <ReferralDetails user={user} />
      <RedeemBalanceSection user={user} />
      <LevelUpRewards />
      <div className='logout-section'>
        <button className='logout-button'>Logout</button>
      </div>
    </div>
  )
}

export default ProfileModal

import React from 'react'
import { useDispatch } from 'react-redux'
import { useHistory } from 'react-router-dom'

import './_profileModal.scss'
import XPDetails from './XPDetails'
import ReferralDetails from './ReferralDetails'
import RedeemBalanceSection from './RedeemBalanceSection'
import LevelUpRewards from './LevelUpRewards'
import PersonalDetails from './PersonalDetails'
import { useTranslation } from 'react-i18next'
import { userLogout } from '../../../redux-store/redux/thunk/Auth/Auth'
import { useToast } from '../../CustomAddToast'

const ProfileModal = ({ user, setShowProfilePopup, onRedeem, setShowChangePasswordPopup }) => {
  const { t } = useTranslation('profile')
  const dispatch = useDispatch()
  const history = useHistory()
  const { addToast } = useToast()

  const handleLogout = () => {
    dispatch(userLogout({ history, addToast }))
    setShowProfilePopup(false)
  }

  return (
    <div className='profile-modal-wrapper'>
      <PersonalDetails user={user} setShowChangePasswordPopup={setShowChangePasswordPopup} handleLogout={handleLogout} />
      <XPDetails user={user} />
      <ReferralDetails user={user} />
      <RedeemBalanceSection user={user} onRedeem={onRedeem} />
      <LevelUpRewards user={user} />
      <div className='logout-section'>
        <button className='logout-button' onClick={handleLogout}>
          {t('profileSideNavigator.LogOut')}
        </button>
      </div>
    </div>
  )
}

export default ProfileModal

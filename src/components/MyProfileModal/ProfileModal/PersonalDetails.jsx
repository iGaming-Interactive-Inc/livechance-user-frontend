import XPProgressBar from '../../common/XPProgressBar'
import LevelIcon from '../../common/LevelIcon'
import React, { useState } from 'react'
import { EllipsisVerticalIcon } from '../../../icons'

const PersonalDetails = ({ user, setShowChangePasswordPopup, handleLogout }) => {
  const { currentXp, level, nextLevelXp } = user
  const [showOptions, setShowOptions] = useState(false)

  return (
    <div className='personal-details'>
      <LevelIcon level={Number(level)} />
      <div className='flex-1'>
        <div className='d-flex align-items-center position-relative'>
          <div className='username'>{user?.userName || ''}</div>
          <div className='my-profile-more-option-wrapper'>
            <div className='options-btn' onClick={() => setShowOptions(!showOptions)}>
              <EllipsisVerticalIcon />
            </div>
            {showOptions && (
              <div className='options-dropdown'>
                <button
                  className='option-item'
                  onClick={() => {
                    setShowChangePasswordPopup(true)
                    setShowOptions(false)
                  }}
                >
                  Change Password
                </button>
                <button
                  className='option-item'
                  onClick={() => {
                    handleLogout()
                    setShowOptions(false)
                  }}
                >
                  Log Out
                </button>
              </div>
            )}
          </div>
        </div>
        <XPProgressBar currentXP={currentXp} maxXP={nextLevelXp} />
      </div>
    </div>
  )
}

export default PersonalDetails

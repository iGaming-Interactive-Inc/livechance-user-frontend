import React from 'react'
import './_myProfileModal.scss'

import ProfileModal from './ProfileModal'
import CommonPopup from '../CommonPopup'

const MyProfileModal = ({ showModal, onClose, user = {} }) => {
  if (!showModal) return null
  return (
    <CommonPopup
      modalCloseHandler={onClose}
      id='my-profile-modal'
      modalBodyClasses='my-profile-body'
      modalDialogClass='my-profile-dialog'
      modalContentClass='my-profile-content'
    >
      <ProfileModal user={user} />
    </CommonPopup>
  )
}

export default MyProfileModal

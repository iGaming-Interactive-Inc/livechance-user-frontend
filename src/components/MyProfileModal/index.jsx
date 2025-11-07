import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import './_myProfileModal.scss'

import ProfileModal from './ProfileModal'
import CommonPopup from '../CommonPopup'
import { fetchUserInformation } from '../../redux-store/redux/thunk/Users/User'
import RedeemModal from '../RedeemModal'

const MyProfileModal = ({ showModal, setShowProfilePopup, onClose, user = {} }) => {
  const dispatch = useDispatch()
  const storeUser = useSelector(state => state.user?.user)
  const [isLoading, setIsLoading] = useState(false)
  const [showRedeemModal, setShowRedeemModal] = useState(false)
  const [redeemAmount, setRedeemAmount] = useState(0)

  const handleRedeem = (amount) => {
    setRedeemAmount(amount.toFixed(2) || 0)
    setShowRedeemModal(true)
  }

  // When the modal opens (component mounts), refetch user details for fresh data
  useEffect(() => {
    if (!showModal) return
    let isMounted = true
    setIsLoading(true)
    dispatch(fetchUserInformation())
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })
    return () => { isMounted = false }
  }, [showModal, dispatch])

  if (!showModal) return null

  const resolvedUser = storeUser || user || {}

  return (
    <CommonPopup
      modalCloseHandler={onClose}
      id='my-profile-modal'
      modalBodyClasses='my-profile-body'
      modalDialogClass='my-profile-dialog'
      modalContentClass='my-profile-content'
    >
      {isLoading && (
        <div className='modal-loader-overlay' data-testid='my-profile-loader'>
          <div className='spinner-border text-light' role='status'>
            <span className='sr-only'>Loading...</span>
          </div>
        </div>
      )}
      <ProfileModal user={resolvedUser} setShowProfilePopup={setShowProfilePopup} onRedeem={handleRedeem} />
      <RedeemModal show={showRedeemModal} onClose={() => setShowRedeemModal(false)} redeemAmount={redeemAmount} />
    </CommonPopup>
  )
}

export default MyProfileModal

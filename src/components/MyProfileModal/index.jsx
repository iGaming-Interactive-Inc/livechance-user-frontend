import React, { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import './_myProfileModal.scss'

import ProfileModal from './ProfileModal'
import CommonPopup from '../CommonPopup'
import { fetchUserInformation } from '../../redux-store/redux/thunk/Users/User'
import RedeemModal from '../RedeemModal'
import { useToast } from '../CustomAddToast'
import { getRedemptionEligibilityService } from '../../network/services/redemption.service'
import Icon from '../Icon'
import ChangePasswordModal from '../ChangePasswordModal'
import { resetSignalCloseRedeemModal } from '../../redux-store/redux-slices/BreezeCash/breezeCash.slice'
// import { useHistory } from 'react-router-dom'
// import { KYC_LEVELS, KYC_STATUS, ROUTE_PATHS } from '../../utils/constants'
// import { setSumsubKycLevelName } from '../../redux-store/redux-slices/sumsub.slice'

const MyProfileModal = ({ showModal, setShowProfilePopup, onClose, user = {} }) => {
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const storeUser = useSelector(state => state.user?.user)
  const [isLoading, setIsLoading] = useState(false)
  const [showRedeemModal, setShowRedeemModal] = useState(false)
  const [redeemAmount, setRedeemAmount] = useState(0)
  const closeRedeemModalSignal = useSelector(state => state.breezeCash?.closeRedeemModalSignal || 0)
  const [redemptionEligibilityResponse, setRedemptionEligibilityResponse] = useState(null)
  const [showChangePasswordPopup, setShowChangePasswordPopup] = useState(false)
  // const history = useHistory()

  // Amount entry popup state
  const [showAmountPopup, setShowAmountPopup] = useState(false)
  const [amountInput, setAmountInput] = useState('')
  const [eligibilityLimits, setEligibilityLimits] = useState({ min: 0, max: 0 })
  const [eligibilityLoading, setEligibilityLoading] = useState(false)

  const amountError = useMemo(() => {
    const { min, max } = eligibilityLimits || {}
    if (min > max) return 'Redemption not available right now. Please try later.'
    if (amountInput === '') return ''
    const num = Number(amountInput)
    if (Number.isNaN(num)) return 'Enter a valid number'
    if (!/^\d+(\.\d{0,2})?$/.test(String(amountInput))) return 'Max two decimal places allowed'
    if (num < min) return `Minimum redeem amount is ${min.toFixed(2)}`
    if (num > max) return `Maximum redeem amount is ${max.toFixed(2)}`
    return ''
  }, [amountInput, eligibilityLimits])

  const handleRedeem = async () => {
    try {
      setEligibilityLoading(true)
      const { isEligible, minimumRequired, redeemableBalance } = redemptionEligibilityResponse || {}
      if (!isEligible) {
        addToast && addToast({ message: 'You are not eligible for the redemption', appearance: 'error' })
        return
      }
      const min = Number(minimumRequired || 0)
      const max = Math.min(Number(redeemableBalance || 0), 5000)
      setEligibilityLimits({ min, max })
      // Prefill amount with min, clamped to max
      const prefill = Math.min(Math.max(min, 0), max)
      setAmountInput(prefill ? prefill.toFixed(2) : '')
      setShowAmountPopup(true)
      dispatch(resetSignalCloseRedeemModal())
    } catch (e) {
      // Errors are already handled by interceptor toaster; optionally add a fallback
      !e && addToast && addToast({ message: 'Failed to check eligibility', appearance: 'error' })
    } finally {
      setEligibilityLoading(false)
    }
  }

  const submitAmount = () => {
    if (amountError) return
    const val = Number(amountInput)
    // if (storeUser && storeUser?.sumsubKycStatus) {
    //   const requiredKycLevel = storeUser?.redeemedAmount >= 600 || val >= 600 ? KYC_LEVELS.ADVANCED : KYC_LEVELS.BASIC
    //   const kycStatus = requiredKycLevel === KYC_LEVELS.ADVANCED
    //     ? storeUser?.sumsubKycStatus?.advancedKyc
    //     : storeUser?.sumsubKycStatus?.basicKyc
    //   if (kycStatus !== KYC_STATUS.COMPLETED) {
    //     dispatch(setSumsubKycLevelName(requiredKycLevel))
    //     history.push(ROUTE_PATHS.KYC)
    //     onClose()
    //     return
    //   }
    // }
    setRedeemAmount(Number.isFinite(val) ? Number(val.toFixed(2)) : 0)
    setShowAmountPopup(false)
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

  // Close Redeem modal when wallet socket signals payout closure
  useEffect(() => {
    if (showRedeemModal && closeRedeemModalSignal) {
      setShowRedeemModal(false)
    }
  }, [closeRedeemModalSignal, showRedeemModal])

  if (!showModal) return null

  const resolvedUser = storeUser || user || {}

  useEffect(async () => {
    const res = await getRedemptionEligibilityService()
    if (res) {
      setRedemptionEligibilityResponse(res)
    }
  }, [])

  return (
    <CommonPopup
      closeOnOutsideClick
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
      <ProfileModal
        user={resolvedUser}
        setShowProfilePopup={setShowProfilePopup}
        onRedeem={handleRedeem}
        setShowChangePasswordPopup={setShowChangePasswordPopup}
      />

      {/* Change Password Popup */}
      {showChangePasswordPopup && (
        <CommonPopup
          modalCloseHandler={() => setShowChangePasswordPopup(false)}
          id='change-password-popup'
          modalDialogClass='change-password-dialog'
          modalContentClass='purchase-modal-body'
          classes='fairnessModal'
        >
          <ChangePasswordModal setShowProfilePopup={setShowProfilePopup} setShowChangePasswordPopup={setShowChangePasswordPopup} />
        </CommonPopup>
      )}

      {/* Amount Entry Popup */}
      {showAmountPopup && (
        <CommonPopup
          modalCloseHandler={() => setShowAmountPopup(false)}
          id='redeem-amount-popup'
          modalDialogClass='redeem-amount-dialog'
          modalContentClass='purchase-modal-body'
          classes='fairnessModal'
        >
          <div className='redeem-amount-form w-100 my-2'>
            <h5 className='popup-title mb-2'>Redeem Amount</h5>

            <label htmlFor='redeem-amount-input' className='form-label'>Redeem Amount:</label>
            <div className='input-group amount-input-group mb-1'>
              <input
                id='redeem-amount-input'
                type='number'
                className='form-control amount-input'
                value={amountInput}
                onChange={(e) => {
                  const v = e.target.value
                  const cleaned = v.replace(/[^0-9.]/g, '')
                  const parts = cleaned.split('.')
                  const normalized = parts.length > 1 ? `${parts[0]}.${parts[1].slice(0, 2)}` : parts[0]
                  setAmountInput(normalized)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !amountError && !eligibilityLoading) {
                    submitAmount()
                  }
                }}
                min={eligibilityLimits.min}
                max={eligibilityLimits.max}
                step='0.01'
                placeholder={eligibilityLimits.min.toFixed(2)}
                inputMode='decimal'
                aria-label='Redemption amount'
              />
            </div>
            <div className='d-flex justify-content-end align-items-center'>
              <p className='mb-0 text-end redeem-balance-text'>
                Redeemable balance:
                <span className='balance-amount'>{eligibilityLimits.max.toFixed(2)}</span>
                <Icon name='live-cash' height='17' width='20' />
              </p>
            </div>

            {amountError && <div className='error-text mt-1'>{amountError}</div>}

            <div className='actions d-flex flex-column gap-2 mt-4'>
              <button className='btn btn-primary' disabled={!!amountError || eligibilityLoading} onClick={submitAmount}>
                {eligibilityLoading ? 'Please wait...' : 'Redeem'}
              </button>
              <button className='btn go-back-btn' onClick={() => setShowAmountPopup(false)}>Close</button>
            </div>
          </div>
        </CommonPopup>
      )}

      <RedeemModal show={showRedeemModal} onClose={() => setShowRedeemModal(false)} redeemAmount={redeemAmount} />
    </CommonPopup>
  )
}

export default MyProfileModal

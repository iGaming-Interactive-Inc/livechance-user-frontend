import React, { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import './_myProfileModal.scss'

import ProfileModal from './ProfileModal'
import CommonPopup from '../CommonPopup'
import { fetchUserInformation } from '../../redux-store/redux/thunk/Users/User'
import RedeemModal from '../RedeemModal'
import { useToast } from '../CustomAddToast'
import { getRedemptionEligibilityService } from '../../network/services/redemption.service'

const MyProfileModal = ({ showModal, setShowProfilePopup, onClose, user = {} }) => {
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const storeUser = useSelector(state => state.user?.user)
  const [isLoading, setIsLoading] = useState(false)
  const [showRedeemModal, setShowRedeemModal] = useState(false)
  const [redeemAmount, setRedeemAmount] = useState(0)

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
      const res = await getRedemptionEligibilityService()
      const { isEligible, minimumRequired, redeemableBalance } = res || {}
      if (!isEligible) {
        addToast && addToast({ message: 'You are not eligible for the redemption', appearance: 'error' })
        return
      }
      const min = Number(minimumRequired || 0)
      const max = Number(redeemableBalance || 0)
      setEligibilityLimits({ min, max })
      // Prefill amount with min, clamped to max
      const prefill = Math.min(Math.max(min, 0), max)
      setAmountInput(prefill ? prefill.toFixed(2) : '')
      setShowAmountPopup(true)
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

      {/* Amount Entry Popup */}
      {showAmountPopup && (
        <CommonPopup
          modalCloseHandler={() => setShowAmountPopup(false)}
          id='redeem-amount-popup'
          modalContentClass='purchase-modal-body'
          classes='fairnessModal'
        >
          <div className='w-100 my-2'>
            <h5 className='mb-3'>Enter redemption amount</h5>
            <div className='mb-2 text-muted' style={{ fontSize: '0.9rem' }}>
              Min: {eligibilityLimits.min.toFixed(2)} | Max: {eligibilityLimits.max.toFixed(2)}
            </div>
            <div className='d-flex align-items-center gap-2'>
              <input
                type='number'
                className='form-control'
                value={amountInput}
                onChange={(e) => {
                  // enforce two decimals visually
                  const v = e.target.value
                  const cleaned = v.replace(/[^0-9.]/g, '')
                  const parts = cleaned.split('.')
                  const normalized = parts.length > 1 ? `${parts[0]}.${parts[1].slice(0, 2)}` : parts[0]
                  setAmountInput(normalized)
                }}
                min={eligibilityLimits.min}
                max={eligibilityLimits.max}
                step='0.01'
                placeholder={eligibilityLimits.min.toFixed(2)}
              />
              {/* <button className='btn btn-outline-secondary' onClick={() => setAmountInput(eligibilityLimits.max.toFixed(2))}>Max</button> */}
            </div>
            {amountError && <div className='text-danger mt-2' style={{ fontSize: '0.9rem' }}>{amountError}</div>}
            <div className='d-flex flex-column justify-content-end gap-2 mt-3'>
              <button className='btn btn-primary' disabled={!!amountError || eligibilityLoading} onClick={submitAmount}>
                {eligibilityLoading ? 'Please wait...' : 'Continue'}
              </button>
              <button className='btn go-back-btn' onClick={() => setShowAmountPopup(false)}>Go Back</button>
            </div>
          </div>
        </CommonPopup>
      )}

      <RedeemModal show={showRedeemModal} onClose={() => setShowRedeemModal(false)} redeemAmount={redeemAmount} />
    </CommonPopup>
  )
}

export default MyProfileModal

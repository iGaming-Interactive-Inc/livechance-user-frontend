import React, { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import CommonPopup from '../../../CommonPopup'
import './referral-details-popup.scss'
import { fetchUserReferralDetails } from '../../../../redux-store/redux/thunk/Users/User'

// Small helper component to render a progress bar
const ProgressBar = ({ value = 0, max = 1000 }) => {
  const pct = Math.max(0, Math.min(100, (Number(value) / Number(max || 1)) * 100))
  return (
    <div className='referral-details-popup__progress' aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} role='progressbar'>
      <div className='referral-details-popup__progress-bg' />
      <div className={`referral-details-popup__progress-bar ${Number(value) >= Number(max) ? 'referral-details-popup__progress-bar-complete' : ''}`} style={{ width: `${pct}%` }} />
    </div>
  )
}

/*
  ReferralDetailsPopup
  Props:
    - show: boolean
    - onClose: function
    - referrals: Array<{
        name: string,
        returned?: number, // how many returned friends (0-1000 scale as per design text "x/1000")
        target?: number,   // default 1000
        chips?: string|number, // e.g., '12k'
        cash?: string|number   // e.g., '16'
      }>
    - totals: { totalReturned?: number, totalEarned?: number }
*/
const ReferralDetailsPopup = ({ show, onClose, referrals = [], totals = {} }) => {
  const dispatch = useDispatch()
  const { data: referralData } = useSelector(state => state.user.referralDetails || { data: null, loading: false })

  // Fetch referral details from backend when popup is shown using Redux thunk
  useEffect(() => {
    if (show) {
      dispatch(fetchUserReferralDetails())
    }
  }, [show, dispatch])

  const referredUsers = Array.isArray(referralData?.referredUsers) ? referralData.referredUsers : []
  const mappedFromApi = referredUsers.map(user => ({
    name: user?.userName || `User ${user?.id ?? ''}`,
    returned: Number(user?.transactionsCount || 0),
    target: 1000,
    cash: Number(user?.commissionTotal || 0),
    totalPurchase: user?.totalPurchase || '0'
  }))

  const sourceReferrals = mappedFromApi.length ? mappedFromApi : referrals

  const computedTotals = useMemo(() => {
    if (referralData) {
      return {
        totalReturned: Array.isArray(referralData?.referredUsers) ? referralData.referredUsers.length : 0,
        totalEarned: Number(referralData?.summary?.totalReferralCommission || 0)
      }
    }

    const totalReturned = totals?.totalReturned ?? sourceReferrals.length
    // Sum of cash numbers if numeric
    const totalEarned = totals?.totalEarned ?? sourceReferrals.reduce((acc, r) => {
      const n = Number(String(r.cash || 0).replace(/[^0-9.]/g, ''))
      return acc + (Number.isFinite(n) ? n : 0)
    }, 0)
    return { totalReturned, totalEarned }
  }, [referralData, sourceReferrals, totals])

  if (!show) return null

  return (
    <CommonPopup
      modalCloseHandler={onClose}
      id='referral-details-popup'
      modalDialogClass='referral-details-popup__dialog'
      modalContentClass='referral-details-popup__content'
      modalBodyClasses='referral-details-popup'
    >
      <h3 className='referral-details-popup__title'>Referral details</h3>
      <div className='referral-details-popup__totals'>
        <div className='referral-details-popup__total'>
          <span className='referral-details-popup__total-label'>Total referred:</span>
          <span className='referral-details-popup__total-value'>{computedTotals.totalReturned}</span>
        </div>
        <div className='referral-details-popup__total'>
          <span className='referral-details-popup__total-label'>Total earned:</span>
          <span className='referral-details-popup__total-value'>{computedTotals.totalEarned?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
      </div>

      <div className='referral-details-popup__list'>
        {sourceReferrals.map((item, idx) => {
          return (
            <div className='referral-details-popup__row' key={`${item.name}-${idx}`}>
              <div className='referral-details-popup__name'>{item.name}</div>
              <div className='referral-details-popup__return'>
                <span className='referral-details-popup__return-text'>
                  {Number(item.totalPurchase ?? 0) / 100}/{Number(item.target ?? 1000)}
                </span>
                <ProgressBar value={Number(item.totalPurchase ?? 0) / 100} max={Number(item.target ?? 1000)} />
              </div>
              <div className='referral-details-popup__metrics'>
                <div className='referral-details-popup__metric'>
                  <span className='referral-details-popup__metric-value'>{item.cash}</span>
                  <img src='/assets/images/common/livecash.png' alt='cash' className='referral-details-popup__metric-icon' />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className='referral-details-popup__actions'>
        <button className='referral-details-popup__close' onClick={onClose}>Close</button>
      </div>
    </CommonPopup>
  )
}

export default ReferralDetailsPopup

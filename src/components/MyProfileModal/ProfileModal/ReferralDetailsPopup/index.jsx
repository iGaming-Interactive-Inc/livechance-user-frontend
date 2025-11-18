import React, { useMemo } from 'react'
import CommonPopup from '../../../CommonPopup'
import './referral-details-popup.scss'

// Small helper component to render a progress bar
const ProgressBar = ({ value = 0, max = 1000 }) => {
  const pct = Math.max(0, Math.min(100, (Number(value) / Number(max || 1)) * 100))
  return (
    <div className='referral-details-popup__progress' aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} role='progressbar'>
      <div className='referral-details-popup__progress-bg' />
      <div className='referral-details-popup__progress-bar' style={{ width: `${pct}%` }} />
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
  const normalized = useMemo(() => {
    if (!Array.isArray(referrals) || referrals.length === 0) {
      // Fallback sample list so UI still appears during integration
      return [
        { name: 'Player X', returned: 1000, target: 1000, chips: '12k', cash: '16' },
        { name: 'Player X', returned: 200, target: 1000, chips: '12k', cash: '16' },
        { name: 'Diane Chambers', returned: 200, target: 1000, chips: '12k', cash: '16' },
        { name: 'Geoffrey Butler', returned: 200, target: 1000, chips: '12k', cash: '16' },
        { name: 'Ross Geller', returned: 200, target: 1000, chips: '12k', cash: '16' },
        { name: 'Chandler Bing', returned: 200, target: 1000, chips: '12k', cash: '16' }
      ]
    }
    return referrals
  }, [referrals])

  const computedTotals = useMemo(() => {
    const totalReturned = totals?.totalReturned ?? normalized.length
    // Sum of cash numbers if numeric
    const totalEarned = totals?.totalEarned ?? normalized.reduce((acc, r) => {
      const n = Number(String(r.cash || 0).replace(/[^0-9.]/g, ''))
      return acc + (Number.isFinite(n) ? n : 0)
    }, 0)
    return { totalReturned, totalEarned }
  }, [normalized, totals])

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
          <span className='referral-details-popup__total-label'>Total returned:</span>
          <span className='referral-details-popup__total-value'>{computedTotals.totalReturned}</span>
        </div>
        <div className='referral-details-popup__total'>
          <span className='referral-details-popup__total-label'>Total earned:</span>
          <span className='referral-details-popup__total-value'>{computedTotals.totalEarned?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
      </div>

      <div className='referral-details-popup__list'>
        {normalized.map((item, idx) => (
          <div className='referral-details-popup__row' key={`${item.name}-${idx}`}>
            <div className='referral-details-popup__name'>{item.name}</div>
            <div className='referral-details-popup__return'>
              <span className='referral-details-popup__return-text'>
                {Number(item.returned ?? 0)}/{Number(item.target ?? 1000)}
              </span>
              <ProgressBar value={Number(item.returned ?? 0)} max={Number(item.target ?? 1000)} />
            </div>
            <div className='referral-details-popup__metrics'>
              <div className='referral-details-popup__metric'>
                <span className='referral-details-popup__metric-value'>{item.chips}</span>
                <img src='/assets/images/common/bluechip-glow-icon.png' alt='chip' className='referral-details-popup__metric-icon' />
              </div>
              <div className='referral-details-popup__metric'>
                <span className='referral-details-popup__metric-value'>{item.cash}</span>
                <img src='/assets/images/common/live-cash-glow.png' alt='cash' className='referral-details-popup__metric-icon' />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className='referral-details-popup__actions'>
        <button className='referral-details-popup__close' onClick={onClose}>Close</button>
      </div>
    </CommonPopup>
  )
}

export default ReferralDetailsPopup

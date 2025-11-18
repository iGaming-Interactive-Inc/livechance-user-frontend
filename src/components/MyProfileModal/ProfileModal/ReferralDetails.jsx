import IconCopyToClipBoard from './IconCopyToClipBoard'
import { copyToClipboard } from '../../../utils/helper'
import { useTranslation } from 'react-i18next'
import { useToast } from '../../CustomAddToast'
import { InfoTooltipIcon } from '../../../icons'
import React, { useState } from 'react'
import Tooltip from 'rc-tooltip'
import ReferralDetailsPopup from './ReferralDetailsPopup'

const ReferralDetails = ({ user }) => {
  const { t } = useTranslation('profile')
  const { addToast } = useToast()
  const [showPopup, setShowPopup] = useState(false)
  const referralLink = `${window.location.origin}/invite/${user?.referralCode || user?.userName}`

  const handleOnReferralLinkCopy = () => {
    const isSuccess = copyToClipboard(referralLink)

    if (!isSuccess) return addToast({ message: t('referral.referralLinkCopyFailed'), appearance: 'error' })

    addToast({ message: t('referral.referralLinkCopySuccessful'), appearance: 'success' })
    return null
  }

  const overlayText = 'Share and earn. Use this referral link to invite friends to play. The more you share, the more you earn. Earn 5% of your friends purchases up to $1000 purchased per friend.'

  // Map any available referral data from user if present
  const referrals = Array.isArray(user?.referrals)
    ? user.referrals.map(r => ({
        name: r?.name || r?.userName || 'Player',
        returned: Number(r?.returned || r?.progress || 0),
        target: Number(r?.target || 1000),
        chips: r?.chips || '12k',
        cash: r?.cash || '16'
      }))
    : []

  const totals = {
    totalReturned: user?.referralsTotalReturned,
    totalEarned: user?.referralsTotalEarned
  }

  return (
    <div className='referral-section'>
      <div className='section-title'>
        {t('referral.title')}
        <Tooltip
          overlay={overlayText}
          placement='topLeft'
          destroyTooltipOnHide
          overlayStyle={{ maxWidth: 260, whiteSpace: 'normal', wordBreak: 'break-word' }}
          getTooltipContainer={() => document.getElementById('my-profile-modal') || document.body}
        >
          <span className='cursor-pointer'><InfoTooltipIcon /></span>
        </Tooltip>
      </div>
      <div className='referral-link-container' onClick={handleOnReferralLinkCopy}>
        <div className='referral-link-text'>
          <span className='ref-code'>{referralLink}</span>
        </div>
        <IconCopyToClipBoard />
      </div>
      <div className='view-referrals' onClick={() => setShowPopup(true)}>{t('referral.viewReferrals')}</div>
      <div className='referral-note'>
        {t('referral.note')}
      </div>

      <ReferralDetailsPopup show={showPopup} onClose={() => setShowPopup(false)} referrals={referrals} totals={totals} />
    </div>
  )
}

export default ReferralDetails

import IconCopyToClipBoard from './IconCopyToClipBoard'
import { copyToClipboard } from '../../../utils/helper'
import { useTranslation } from 'react-i18next'
import { useToast } from '../../CustomAddToast'
import { InfoTooltipIcon } from '../../../icons'
import React from 'react'
import Tooltip from 'rc-tooltip'

const ReferralDetails = ({ user }) => {
  const { t } = useTranslation('profile')
  const { addToast } = useToast()
  const referralLink = `${window.location.origin}/invite/${user?.referralCode || user?.userName}`

  const handleOnReferralLinkCopy = () => {
    const isSuccess = copyToClipboard(referralLink)

    if (!isSuccess) return addToast({ message: t('referral.referralLinkCopyFailed'), appearance: 'error' })

    addToast({ message: t('referral.referralLinkCopySuccessful'), appearance: 'success' })
    return null
  }

  const overlayText = 'Share and earn. Use this referral link to invite friends to play. The more you share, the more you earn. Earn 5% of your friends purchases up to $1000 purchased per friend.'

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
      <div className='view-referrals'>{t('referral.viewReferrals')}</div>
      <div className='referral-note'>
        {t('referral.note')}
      </div>
    </div>
  )
}

export default ReferralDetails

import IconCopyToClipBoard from './IconCopyToClipBoard'
import { copyToClipboard } from '../../../utils/helper'
import { useTranslation } from 'react-i18next'
import { useToast } from '../../CustomAddToast'
import { InfoTooltipIcon } from '../../../icons'
import React from 'react'

const ReferralDetails = ({ user }) => {
  const { t } = useTranslation('profile')
  const { addToast } = useToast()
  const referralLink = `${window.location.origin}/invite/${user?.referrerCode || user?.userName}`

  const handleOnReferralLinkCopy = () => {
    const isSuccess = copyToClipboard(referralLink)

    if (!isSuccess) return addToast({ message: t('referral.referralLinkCopyFailed'), appearance: 'error' })

    addToast({ message: t('referral.referralLinkCopySuccessful'), appearance: 'success' })
    return null
  }

  return (
    <div className='referral-section'>
      <div className='section-title'>
        {t('referral.title')}
        <InfoTooltipIcon />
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

import IconCopyToClipBoard from './IconCopyToClipBoard'

const ReferralDetails = ({ user }) => {
  return (
    <div class='referral-section'>
      <div class='section-title'>Referral link</div>
      <div class='referral-link-container'>
        <div class='referral-link-text'>
          <span>www.livechance.com/invite/</span>
          <span class='ref-code'>{user?.referrerCode || user?.userName}</span>
        </div>
        <IconCopyToClipBoard />
      </div>
      <div class='view-referrals'>View Referrals</div>
      <div class='referral-note'>
        8% on your friends purchases, up to 1000 each
      </div>
    </div>
  )
}

export default ReferralDetails

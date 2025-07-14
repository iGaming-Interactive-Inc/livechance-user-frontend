import React from 'react'
import { useSelector } from 'react-redux'
import { useToasts } from 'react-toast-notifications'
import { useTranslation } from 'react-i18next'
import { copyToClipboard } from '../../../utils/helper'

const ReferralSection = () => {
  const { user, activeReferralBonus } = useSelector((state) => state.user)
  const { addToast } = useToasts()
  const { t } = useTranslation('transaction')

  const handleCopyCode = (e) => {
    const isCopySuccessfull = copyToClipboard(user?.referralCode)
    if (!isCopySuccessfull) return addToast(t('deposit.copyNotSupported'), { appearance: 'error' })

    addToast(t('deposit.copied'), { appearance: 'success' })
    return null
  }
  return (
    <div className='profile-details-card'>

      <img src='/assets/images/stock-images/my-profile-bg-details-top.png' className='img-fluid mx-auto d-block bg-top' alt='My Profile Details BG' />
      <img src='/assets/images/stock-images/my-profile-bg-details-center.png' className='img-fluid mx-auto d-block bg-center' alt='My Profile Details BG' />
      <img src='/assets/images/stock-images/my-profile-bg-details-bottom.png' className='img-fluid mx-auto d-block bg-bottom' alt='My Profile Details BG' />

      <div className='content-box'>
        <div className='upper-details-box'>
          <div className='basic-details-box'>
            <h1 className='section-title'>{t('referral.title')}</h1>
            <div className='referral-header-box'>
              <div className='row'>
                <div className='col-lg-9 col-sm-8'>
                  <div className='text-box'>
                    <p className='referral-subtext'>
                      {t('referral.sub-title')}
                    </p>
                    <h1 className='referral-main-text'>
                      {activeReferralBonus ? activeReferralBonus?.title : t('referral.earn')}
                    </h1>
                  </div>
                </div>
                <div className='col-lg-3 col-sm-4'>
                  <img
                    src='/assets/images/stock-images/referral-money-bag.png'
                    className='img-fluid mx-auto d-block money-bag-img'
                    alt='Referral Money Bag'
                  />
                </div>
              </div>
              <div className='total-reward-box'>
                <div className='total-reward'>
                  <div className='img-box'>
                    <img
                      src='/assets/images/svg/icon-rupee.svg'
                      className='img-fluid'
                      alt='Rupee Img'
                    />
                  </div>
                  <div className='text-box'>
                    <p className='referral-subtext'>{t('referral.TotalRewards')}</p>
                    <h1 className='referral-main-text'>{activeReferralBonus ? activeReferralBonus?.amount : '$300'}</h1>
                  </div>
                </div>
                <button className='nextBtn'>
                  <img
                    src='/assets/images/svg/next.svg'
                    className='img-fluid mx-auto d-block'
                    alt='Next Icon'
                  />
                </button>
              </div>
            </div>
            <div className='row justify-content-center'>
              <div className='col-lg-10 col-sm-12'>
                <div className='text-box'>
                  <p className='pera-text text-center mb-4'>
                    {t('referral.referAndEarn')}
                  </p>
                  <p className='pera-text text-center mb-4'>
                    {activeReferralBonus ? activeReferralBonus?.desc : t('referral.referPara')}
                  </p>
                </div>
              </div>
              <div className='col-lg-8 col-sm-10 mt-4'>
                <div className='input-group btnAfter'>
                  <input
                    type='text'
                    className='form-control form-icon form-copy'
                    placeholder={t('referral.ReferLink')}
                    aria-describedby='button-addon1'
                    value={user?.referralCode}
                  />
                  <button
                    type='button'
                    className='addonBtn'
                    id='button-addon1'
                  >

                    <img
                      src='/assets/images/svg/icon-copy.svg'
                      className='img-fluid'
                      onClick={() => handleCopyCode()}
                      alt='Copy  icon'
                    />
                  </button>
                </div>
              </div>
              <div className='col-lg-8 col-sm-10 mt-5 mb-3'>
                <button
                  onClick={() => handleCopyCode()}
                  className='btn mainBtn w-100'
                >
                  {t('referral.CopyReferralCode')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReferralSection

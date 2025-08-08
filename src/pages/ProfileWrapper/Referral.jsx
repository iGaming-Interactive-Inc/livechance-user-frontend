import { memo, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { copyToClipboard } from '../../utils/helper'

import { useTranslation } from 'react-i18next'
import { useToast } from '../../components/CustomAddToast'
import { generateReferralCode } from '../../redux-store/redux/thunk/Users/User'

function Referral (props) {
  const { user } = useSelector((state) => state.user)
  const { addToast } = useToast()
  const { t } = useTranslation('transaction')
  const dispatch = useDispatch()
  useEffect(() => {
    // Set user to redux
    if (user && !user.referralCode) {
      dispatch(generateReferralCode({ addToast }))
    }
  }, [user])

  const handleCopyCode = (e) => {
    const isCopySuccessfull = copyToClipboard(`${window.location.origin}/signUp?referral=${user?.referralCode}`)
    if (!isCopySuccessfull) return addToast({ message: t('deposit.copyNotSupported'), appearance: 'error' })

    addToast({ message: t('deposit.copied'), appearance: 'success' })
    return null
  }

  return (
    <div className='lower-details-box'>
      <div className='basic-details-box d-flex justify-content-center align-items-center flex-column'>
        <label className='form-label mb-3'>{t('transaction.referFriend')}</label>
        <div className='input-group btnAfter mb-3'>
          <input
            type='text'
            className='form-control form-icon form-copy'
            placeholder='Refer Link'
            aria-describedby='button-addon1'
            value={`${window.location.origin}/signUp?referral=${user?.referralCode}`}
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

    </div>

  )
}

export default memo(Referral)

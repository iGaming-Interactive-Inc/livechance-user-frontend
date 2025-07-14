import React, { useCallback } from 'react'
import Tooltip from 'rc-tooltip'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
// import { balanceCoins, dailybonus, rewardGiftBox, weeklybonus, referralBonus } from 'components/ui-kit/Icons/png/index'
// import { claimAccumulatedBonus } from 'redux-thunk/thunk/bonus.thunk'
// import { formatPrice } from 'utils/helperFunctions.utils'
import { BONUS_TYPES } from '../../../../utils/constants'
import { CalendawhiteIcon, InfoIcon } from '../../../../icons'
import { formatPrice } from '../../../../utils/helper'
import { settlementCommission, claimAccumulatedBonus } from '../../../../redux-store/redux/thunk/bonus.thunk'

const RewardCard = ({ bonus }) => {
  const { t } = useTranslation()
  const dispatch = useDispatch()

  const handleClaim = (bonusType) => {
    if (bonusType === BONUS_TYPES.REFERRAL) {
      dispatch(settlementCommission())
    } else {
      dispatch(claimAccumulatedBonus({ bonusType }))
    }
  }

  const getBonusIcon = useCallback((title) => {
    switch (title) {
      case BONUS_TYPES.CASHBACK:
        return 'https://metaversity-dev-storage.s3.amazonaws.com/images/wallet-balance-coins.webp'
      case BONUS_TYPES.OTHER:
        return 'https://metaversity-dev-storage.s3.amazonaws.com/assets/Icons/png/rewards-giftbox.webp'
      case BONUS_TYPES.REFERRAL:
        return 'https://metaversity-dev-storage.s3.amazonaws.com/images/referral-bonus.webp'
      default:
        return 'https://metaversity-dev-storage.s3.amazonaws.com/images/wallet-balance-coins.webp'
    }
  }, [])

  const getUpdatedTitle = useCallback((title) => {
    if (title === BONUS_TYPES.OTHER) {
      return 'Special bonus'
    }
    if (title !== BONUS_TYPES.CASHBACK) {
      return `${title} bonus`
    }
    return title
  }, [])

  return (
    <div className='rollback-card'>
      <div className='reward-rank-header d-flex align-items-center justify-content-between w-100'>
        <h4 className='m-0 text-uppercase'>{getUpdatedTitle(bonus?.bonusType)}</h4>
        <Tooltip
          placement='left'
          trigger={['hover']}
          overlayStyle={{ fontSize: '0.7rem', maxWidth: '280px' }}
          overlay={
            <div>
              {bonus?.termsAndConditions}
            </div>
            }
        >
          <InfoIcon />
        </Tooltip>
      </div>
      <div className='reward-category-icon'>
        <img src={getBonusIcon(bonus?.bonusType)} />
      </div>
      <button
        type='button'
        className='btn btn-secondary w-100'
        disabled={!bonus?.bonusAmount || +bonus?.bonusAmount === 0}
        onClick={() => handleClaim(bonus?.bonusType)}
      >
        <span className='text-nowrap d-flex align-items-center'>
          <CalendawhiteIcon />
          <span className='rollback-card-button-text'>{+bonus?.bonusAmount > 0 ? `${t('claim')} $${bonus?.bonusAmount ? formatPrice((bonus?.bonusAmount)) : '0'}` : t('claim')}</span>
        </span>
      </button>
    </div>
  )
}

export default React.memo(RewardCard)

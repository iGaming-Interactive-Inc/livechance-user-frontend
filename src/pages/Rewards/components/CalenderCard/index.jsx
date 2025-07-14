import React, { useCallback } from 'react'
import Tooltip from 'rc-tooltip'
import { useTranslation } from 'react-i18next'
import { capitalize, startCase } from 'lodash'
// import { balanceCoins, dollarImg } from 'components/ui-kit/Icons/png/index'
// import { getPrecision, toUtcTime } from 'utils/helperFunctions.utils'
// import { AccountVerificationProgressIcon, RewardRejectIcon, RewardsTickIcon } from 'components/ui-kit/Icons/svg/index'
import { BONUS_STATUS, BONUS_TYPES } from '../../../../utils/constants'
import { getPrecision, toUtcTime } from '../../../../utils/helper'

const CalenderCard = (props) => {
  const { onClick, bonus } = props
  const { t } = useTranslation()

  const getIcon = useCallback((status) => {
    switch (status) {
      case BONUS_STATUS.READY_TO_CLAIM:
        return (
          <span className='rewards-coin'>$</span>
          // <img src={dollarImg} alt='balanceCoins' className='rewards-coin' width={25} />
        )

        // case BONUS_STATUS.CLAIMED:
        //   return <RewardsTickIcon className='reward-claim' />

        // case BONUS_STATUS.ACTIVE:
        //   return <AccountVerificationProgressIcon className='reward-progress' />

        // case BONUS_STATUS.EXPIRED:
        // case BONUS_STATUS.CANCELLED:
        //   return <RewardRejectIcon className='reward-reject' />

      default:
        break
    }
  }, [onClick])

  const getClassName = useCallback((status) => {
    switch (status) {
      case BONUS_STATUS.READY_TO_CLAIM:
        return 'text-warning'

      case BONUS_STATUS.CLAIMED:
        return 'text-success'

      case BONUS_STATUS.EXPIRED:
      case BONUS_STATUS.CANCELLED:
        return 'text-danger'

      default:
        break
    }
  }, [])

  return (
    <Tooltip
      placement='top'
      trigger={['hover']}
      overlayStyle={{
        fontSize: '0.7rem'
      }}
      overlay={
        <div className='d-flex flex-column'>
          <div>{t('amount')}: <b className={getClassName(bonus?.status)}>${getPrecision(bonus?.bonusAmount, 2)}</b></div>
          <div>{t('type')}: <b>{bonus?.bonusType === BONUS_TYPES.WEEKLY_SPLITTED ? t('weekly') : capitalize(bonus?.bonusType)}</b></div>
          <div>{t('status')}: <b className={getClassName(bonus?.status)}>{startCase(bonus?.status)}</b></div>
          <div>{t('expiresAt')}: <b>{toUtcTime(bonus?.expiresAt)}</b></div>
        </div>
        }
    >
      <div
        className='cursor-pointer'
        onClick={onClick}
      >
        {getIcon(bonus?.status)}
      </div>
    </Tooltip>
  )
}

export default CalenderCard

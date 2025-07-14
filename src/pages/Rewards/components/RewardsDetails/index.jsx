import React, { useCallback, useMemo } from 'react'
import { useSelector } from 'react-redux'
import { startCase } from 'lodash'
// import {
//   cashbackSmall,
//   dailybonusSmall,
//   rewardGiftBox,
//   totalreward, weeklybonusSmall
// } from 'components/ui-kit/Icons/png/index'
// import { formatPrice, getPrecision } from 'utils/helperFunctions.utils'
import './RewardDetails.scss'
import CommonPopup from '../../../../components/CommonPopup'
import { formatPrice, getPrecision } from '../../../../utils/helper'

const RewardsDetails = ({ setShowRewardsDetails }) => {
  const { totalRewards } = useSelector(state => state.bonus)

  const rewardItems = useMemo(() => ({
    totalDailyBonus: 'Daily',
    totalWeeklyBonus: 'Weekly',
    totalCashback: 'Cashback',
    otherBonuses: 'Special'
  })
  , [])

  const getIcon = useCallback((bonusType) => {
    switch (bonusType) {
      // case 'totalDailyBonus':
      // return dailybonusSmall
      // case 'totalWeeklyBonus':
      // return weeklybonusSmall
      // case 'totalCashback':
      // return cashbackSmall
      // case 'otherBonuses':
      // return rewardGiftBox
      default:
        break
    }
  }, [])

  const getPercentage = useCallback((rewardValue) => {
    return ((+rewardValue) / (+totalRewards?.totalRewarded)) * 100
  }, [totalRewards?.totalRewarded])

  return (
    <CommonPopup
      classes='rewards-detail-popup-dialog'
      modalCloseHandler={() => {
        setShowRewardsDetails(false)
      }}
      id='rewards-details-popup'
    >
      <div className='rewards-popup-wrap'>
        <h4>
          REWARDS DETAILS
        </h4>
        <div className='d-flex flex-column flex-lg-row gap-4 flex-row align-items-center'>
          <div className='rewards-img'>
            <div className='img-box text-center mb-2'>
              {/* <img width={60} height={60} src={totalreward} /> */}
            </div>
            <div>
              <div className='text-nowrap img-text'>Total Rewarded</div>
              <div className='text-center rewarded-value'>${getPrecision(totalRewards?.totalRewarded, 2) || '0.00'}</div>
            </div>
          </div>
          <div className='rewards-item d-flex flex-column p-2 w-100'>
            {Object.keys(totalRewards)?.length > 0 &&
              Object.keys(totalRewards)
                ?.filter(element => (element in rewardItems))
                ?.map?.(key => {
                  const percentage = formatPrice(getPrecision(getPercentage(totalRewards[key]), 2))
                  console.log('percentage', key, percentage)

                  return (
                    <div key={key} className='reward-card d-flex justify-content-center justify-content-lg-start align-items-center d-flex'>
                      <img src={getIcon(key)} height={24} width={24} />
                      <div className='reward-title text-nowrap'>
                        {startCase(rewardItems[key])}
                      </div>
                      <div className='progress'>
                        <div
                          className='progress-bar'
                          role='progressbar'
                          aria-valuenow={`${totalRewards[key]}`}
                          aria-valuemin='0'
                          aria-valuemax={`${totalRewards?.totalRewarded || 10000}`}
                          style={{
                            width: `${percentage}%`
                          }}
                        />
                      </div>
                      <div className='amount'>
                        ${formatPrice(getPrecision(totalRewards[key], 2))}
                      </div>
                      <div className='percentage'>
                        {Number(percentage) || 0}%
                      </div>
                    </div>
                  )
                })}
          </div>
        </div>
      </div>
    </CommonPopup>
  )
}

export default React.memo(RewardsDetails)

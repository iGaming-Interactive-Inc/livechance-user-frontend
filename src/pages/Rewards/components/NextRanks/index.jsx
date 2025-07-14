import React from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { getPrecision } from '../../../../utils/helper'
// import { getPrecision } from 'utils/helperFunctions.utils'
// import RankItem from 'components/ui-kit/RankItem'

const NextRanks = ({ setShowAllRanksModal }) => {
  const { user } = useSelector(state => state.user)
  const { totalRewards } = useSelector(state => state.bonus) // allRanksDetails
  const { t } = useTranslation()

  return (

    <div className='reward-rank-card d-flex justify-content-between w-100'>
      <div className='reward-rank-left'>
        <div>
          <h4 className='text-uppercase'>{t('yourRank')}</h4>
          <p className='rank-title' style={{ color: user?.userRank?.moreDetails?.color }}>
            {user?.userRank?.rank || 'You don\'t have a rank yet'}
          </p>
        </div>
        <div className='reward-rank-chart my-1'>
          <img src={user?.userRank?.imageLogo} alt='Graph' />
        </div>
        <div>
          <div className='progress'>
            <div
              className='progress-bar'
              data-bg-color={user?.userRank?.moreDetails?.color}
              role='progressbar'
              aria-valuenow={`${totalRewards?.totalWager}`}
              aria-valuemin='0'
              aria-valuemax={`${user?.nextRankingLevels?.[0]?.wagerRequirement || 10000}`}
              style={{
                width: `${(((+totalRewards?.totalWager) / (+user?.nextRankingLevels?.[0]?.wagerRequirement)) * 100)}%`,
                '--data-bg-color': user?.userRank?.moreDetails?.color
              }}
            />
          </div>
          <p className='mt-2'>
            <span>${getPrecision(+totalRewards?.totalWager, 2) || '0.00'}</span>
            / ${user?.nextRankingLevels?.[0]?.wagerRequirement || '0.00'} Wagered
          </p>
        </div>

      </div>
      <div className='reward-rank-right'>
        <div className='reward-rank-header d-flex align-items-center justify-content-between mb-4 lh-1'>
          <h4 className='m-0 text-capitalize'>{t('nextRanks')}</h4>
          <a href='javascript:void(0);' onClick={() => setShowAllRanksModal(true)}>{t('allRanks')}</a>
        </div>
        {/* <div className='all-ranks-wrap'>
          {(user?.nextRankingLevels?.length > 0) && user?.nextRankingLevels
            ?.slice(0, 3)
            ?.map((rank, index) =>
              <RankItem
                key={rank.id}
                image={rank?.imageLogo}
                rank={rank?.rank}
                color={rank?.moreDetails?.color}
                totalWager={totalRewards?.totalWager}
                wagerRequirement={rank?.wagerRequirement}
                locked={index > 0}
                unlocked={false}
                active={index === 0}
              />
            )}
        </div> */}
      </div>
    </div>
  )
}

export default NextRanks

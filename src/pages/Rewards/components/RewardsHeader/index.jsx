import React from 'react'
import { plus } from 'number-precision'
// import { AffiliateCardFour } from 'components/ui-kit/Icons/png/index'
import { useSelector } from 'react-redux'
import { formatPrice } from '../../../../utils/helper'

const RewardsHeader = ({ setShowRewardsDetails }) => {
  const { totalRewards } = useSelector(state => state.bonus)

  return (
    <section className='total-section mb-4'>
      <div className='theme-card'>
        <div className='total-content-card total-reward'>
          <div className='total-content-card-icon'>
            <img src='https://metaversity-dev-storage.s3.amazonaws.com/assets/Icons/png/affiliate-card-4.webp' alt='' />
            <div className='total-content-card-right'>
              <h4>Total Rewarded</h4>
              <p>${formatPrice((+totalRewards?.totalRewarded)) || '0.00'}</p>
            </div>
          </div>
        </div>
        <div className='row w-100'>
          <div className='col-6 col-sm-3 justify-content-center text-sm-center total-content-card d-flex align-items-start'>
            <h4 className='w-100'>Registration</h4>
            <p className='w-100'>${formatPrice(+totalRewards?.registrationBonus) || '0.00'}</p>
          </div>
          <div className='col-6 col-sm-3 total-content-card d-flex text-sm-center justify-content-center align-items-start'>
            <h4 className='w-100'>Deposit</h4>
            <p className='w-100'>${formatPrice(+totalRewards?.depositBonus) || '0.00'}</p>
          </div>
          <div className='col-6 col-sm-3 total-content-card d-flex text-sm-center justify-content-center align-items-start'>
            <h4 className='w-100'>Cashback</h4>
            <p className='w-100'>${formatPrice(plus(+totalRewards?.totalCashback)) || '0.00'}</p>
          </div>
          <div className='col-6 col-sm-3 total-content-card d-flex text-sm-center justify-content-center align-items-start'>
            <h4 className='w-100'>Others</h4>
            <p className='w-100'>${formatPrice(+totalRewards?.otherBonuses) || '0.00'}</p>
          </div>
        </div>

        {/* <div className='total-content-card total-content-card-details'>
          <button
            type='button'
            className='btn btn-primary'
            onClick={() => setShowRewardsDetails(true)}
          >
            Details
          </button>
        </div> */}
      </div>
    </section>
  )
}

export default React.memo(RewardsHeader)

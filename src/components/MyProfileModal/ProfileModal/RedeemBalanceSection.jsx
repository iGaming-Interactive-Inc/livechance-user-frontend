import Icon from '../../Icon'
import { InfoTooltipIcon } from '../../../icons'
import React from 'react'

const RedeemBalanceSection = ({ user }) => {
  const redeemableBalance = user?.wallets?.find(w => w.currencyId === '1')?.scCoin?.wsc || 0

  return (
    <div className='redeem-balance-section'>
      <div className='section-title'>
        <label>Redeemable Balance</label>
        <InfoTooltipIcon />
      </div>
      <div className='redeemer-details-bottom-section'>
        <div className='d-flex align-items-center gap-3'>
          <Icon name='live-cash' />
          <div className='balance-value'>
            {redeemableBalance.toFixed(2)}
          </div>
        </div>
        <button className='redeem-button'>REDEEM</button>
      </div>
    </div>
  )
}
export default RedeemBalanceSection

import Icon from '../../Icon'
import { InfoTooltipIcon } from '../../../icons'
import React from 'react'
import Tooltip from 'rc-tooltip'

const RedeemBalanceSection = ({ user, onRedeem }) => {
  const redeemableBalance = user?.wallets?.find(w => w.currencyId === '1')?.scCoin?.wsc || 0

  const overlayText = 'This is your redeemable balance. Newly purchased LiveCash must be played at least 1x before being redeemed. LiveCash earned through bonuses must be be played through their specified requirement before being redeemed.'

  return (
    <div className='redeem-balance-section'>
      <div className='section-title'>
        <label>Redeemable Balance</label>
        <Tooltip
          overlay={overlayText}
          placement='top'
          destroyTooltipOnHide
          overlayStyle={{ maxWidth: 260, whiteSpace: 'normal', wordBreak: 'break-word' }}
          getTooltipContainer={() => document.getElementById('my-profile-modal')}
        >
          <span className='cursor-pointer'><InfoTooltipIcon /></span>
        </Tooltip>
      </div>
      <div className='redeemer-details-bottom-section'>
        <div className='d-flex justify-content-between w-100 align-items-center'>
          <div className='d-flex align-items-center balance-container'>
            <Icon name='live-cash' />
            <div className='balance-value'>
              {redeemableBalance.toFixed(2)}
            </div>
          </div>
          <button className='redeem-button' disabled={redeemableBalance < 100} onClick={() => onRedeem && onRedeem(redeemableBalance)}>REDEEM</button>
        </div>
        <div className='min-max-redeem-balance'>
          <p>Min: 100 | Max: 5000</p>
          <p>Daily Redemption Limit is 5000</p>
        </div>
      </div>
    </div>
  )
}
export default RedeemBalanceSection

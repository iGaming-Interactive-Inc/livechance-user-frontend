import Icon from '../../Icon'
import { isMobile } from 'react-device-detect'
import { formatWalletAmount, getAmountByCurrencyCode } from '../../../utils/common-functions'
import { CURRENCY_CODE } from '../../../utils/constants'

const RedeemBalanceSection = ({ user }) => {
  return (
    <div className='redeem-balance-section'>
      <div className='section-title'>Redeemable Balance</div>
      <div className='redeemer-details-bottom-section'>
        <div className='d-flex align-items-center gap-3'>
          <Icon name='live-cash' />
          <div className='balance-value'>
            {user?.wallets ? (isMobile ? formatWalletAmount(getAmountByCurrencyCode(user?.wallets, CURRENCY_CODE.USD).toFixed(2)) : getAmountByCurrencyCode(user?.wallets, CURRENCY_CODE.USD).toFixed(2)) : 0.00}
          </div>
        </div>
        <button className='redeem-button'>REDEEM</button>
      </div>
    </div>
  )
}
export default RedeemBalanceSection

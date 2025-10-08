import Icon from '../../Icon'
import { isMobile } from 'react-device-detect'
import { formatWalletAmount, getAmountByCurrencyCode } from '../../../utils/common-functions'
import { CURRENCY_CODE } from '../../../utils/constants'

const RedeemBalanceSection = ({ user }) => {
  return (
    <div class='redeem-balance-section'>
      <div class='section-title'>Redeemable Balance</div>
      <div className='redeemer-details-bottom-section'>
        <Icon name='live-cash' />
        <div class='balance-value'>
          {user?.wallets ? (isMobile ? formatWalletAmount(getAmountByCurrencyCode(user?.wallets, CURRENCY_CODE.USD).toFixed(2)) : getAmountByCurrencyCode(user?.wallets, CURRENCY_CODE.USD).toFixed(2)) : 0.00}
        </div>
        <button class='redeem-button'>REDEEM</button>
      </div>
    </div>
  )
}
export default RedeemBalanceSection

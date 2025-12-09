import { isMobile } from 'react-device-detect'
import { formatWalletAmount } from '../../utils/common-functions'
import { ChipsIcon, NoteIcon } from '../../icons'
import './currencySelector.scss'

const CurrencySelector = ({ handleCurrencyChange = () => {}, activeCurrency = null, scAmount = 0, gcAmount = 0, isWallets }) => {
  return (
    <div className='d-flex gap-2 align-items-center currency-selector-wrapper'>
      <ul className=' list-unstyled d-flex m-0 p-0'>
        <li
          className={`d-flex align-items-center blue-chip ${activeCurrency === '2' ? 'activeIndex-1' : ''}`}
          onClick={() => handleCurrencyChange('2')}
        >
          {isMobile ? formatWalletAmount(gcAmount) : gcAmount?.toFixed(2)}
          <div className='icon-bg'>
            <ChipsIcon />
          </div>
        </li>
        <li
          className={`d-flex align-items-center live-cash ${activeCurrency === '1' ? 'activeIndex' : ''}`}
          onClick={() => handleCurrencyChange('1')}
        >
          {isMobile ? formatWalletAmount(scAmount) : scAmount?.toFixed(2)}
          <div className='icon-bg2'>
            <NoteIcon />
          </div>
        </li>

      </ul>
    </div>
  )
}

export default CurrencySelector

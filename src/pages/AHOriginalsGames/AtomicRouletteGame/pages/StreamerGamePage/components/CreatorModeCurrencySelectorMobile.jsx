import React from 'react'
import CurrencySelector from '../../../../../../components/CurrencySelector'

const CreatorModeCurrencySelectorMobile = React.memo(({
  isCreatorModeEnabled,
  activeCurrency,
  handleCurrencyChange,
  scAmount,
  gcAmount
}) => {
  return (
    <div className='right-top-section'>
      {
      isCreatorModeEnabled && (
        <div className='d-flex justify-content-between align-items-center creator-mode-title-wrapper'>
          <div className='creator-mode-title'>CreatorMode</div>
          <CurrencySelector
            activeCurrency={activeCurrency}
            handleCurrencyChange={handleCurrencyChange}
            scAmount={scAmount}
            gcAmount={gcAmount}
          />
        </div>
      )
    }
    </div>
  )
})

export default CreatorModeCurrencySelectorMobile

import CurrencySelector from '../../../../../../components/CurrencySelector'
import React from 'react'

const CreatorModeCurrencySelector = React.memo(function CreatorModeCurrencySelector({
  isCreatorModeEnabled,
  activeCurrency,
  handleCurrencyChange,
  scAmount,
  gcAmount
}) {
  if (!isCreatorModeEnabled) return null

  return (
    <div className='creator-mode-left-section d-lg-none'>
      <div className='d-flex justify-content-between align-items-center creator-mode-title-wrapper'>
        <div className='creator-mode-title'>CreatorMode</div>
        <CurrencySelector
          activeCurrency={activeCurrency}
          handleCurrencyChange={handleCurrencyChange}
          scAmount={scAmount}
          gcAmount={gcAmount}
        />
      </div>
    </div>
  )
})

export default CreatorModeCurrencySelector

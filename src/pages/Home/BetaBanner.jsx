import React from 'react'

const BetaBanner = () => {
  return (
    <section className='beta-banner' role='status' aria-live='polite'>
      <div className='custom-wrapper'>
        <p className='beta-banner__text'>
          <span className='beta-mode-text'>We are in BETA mode.</span> <strong>Limits are set lower for now and new features are coming very soon.</strong>
        </p>
      </div>
    </section>
  )
}

export default BetaBanner

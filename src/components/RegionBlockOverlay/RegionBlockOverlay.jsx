import React, { useEffect, useState } from 'react'
import './RegionBlockOverlay.scss'
import TermsOfServiceModal from '../LegalPopups/TermsOfServiceModal'

const INCLUDED_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'Colorado', 'Delaware',
  'District of Columbia', 'Florida', 'Illinois', 'Indiana', 'Kansas',
  'Kentucky', 'Maine', 'Massachusetts', 'Minnesota', 'Missouri',
  'New Hampshire', 'New Mexico', 'North Carolina', 'Oklahoma', 'Oregon',
  'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
  'Texas', 'Utah', 'Virginia', 'West Virginia', 'Wisconsin', 'Wyoming'
]

const EXCLUDED_STATES = [
  'Connecticut', 'Georgia', 'Hawaii', 'Idaho', 'Iowa', 'Louisiana',
  'Maryland', 'Michigan', 'Mississippi', 'Montana', 'Nebraska', 'Nevada',
  'New Jersey', 'New York', 'North Dakota', 'Ohio', 'Tennessee',
  'Vermont', 'Washington', 'California'
]

const RegionBlockOverlay = () => {
  const [showTos, setShowTos] = useState(false)

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  return (
    <div className='region-block-overlay'>
      <div className='region-block-content'>
        {/* Logo */}
        <div className='logo-section'>
          <img src='/assets/images/logo/logo.svg' alt='LiveChance' className='logo-img' />
        </div>

        {/* Location Message Box */}
        <div className='location-message-box'>
          <p>
            Please make sure your <strong>browser location is on</strong>
            <br />
            and you are located in one of our Included states
          </p>
        </div>

        {/* Map + States Section */}
        <div className='map-states-section'>
          <div className='map-container'>
            <img src='/assets/images/common/us-map.svg' alt='US Map' className='map-img' />
          </div>

          <div className='states-container'>
            {/* Included States */}
            <div className='states-group'>
              <span className='states-badge'>INCLUDED STATES</span>
              <p className='states-list'>{INCLUDED_STATES.join(', ')}</p>
            </div>

            {/* Excluded States */}
            <div className='states-group'>
              <span className='excluded-states-badge'>EXCLUDED STATES</span>
              <p className='states-list'>{EXCLUDED_STATES.join(', ')}</p>
            </div>

            {/* Footer */}
            <div className='footer-links'>
              <p className='mistake-text'>Think we made a mistake?</p>
              <div className='links'>
                <a
                  href='#tos'
                  className='footer-link'
                  onClick={(e) => { e.preventDefault(); setShowTos(true) }}
                >
                  Terms &amp; Conditions
                </a>
                <span className='divider'>|</span>
                <a href='mailto:support@livechance.com' className='footer-link'>
                  support@livechance.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Legal Modal */}
      <TermsOfServiceModal show={showTos} onClose={() => setShowTos(false)} />
    </div>
  )
}

export default RegionBlockOverlay

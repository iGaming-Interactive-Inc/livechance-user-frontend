import React, { useEffect, useState } from 'react'
import './RegionBlockOverlay.scss'
import { RedirectIcon } from '../../icons'
import TermsOfServiceModal from '../LegalPopups/TermsOfServiceModal'
import PrivacyPolicyModal from '../LegalPopups/PrivacyPolicyModal'
import RulesModal from '../LegalPopups/RulesModal'

const RegionBlockOverlay = () => {
  const [showTos, setShowTos] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [showRules, setShowRules] = useState(false)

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
        <div className='logo-section'>
          <img src='/assets/images/logo/logo.svg' alt='LiveChance' className='logo-img' />
        </div>

        <h1 className='restricted-title'>LiveChance is not currently available in your region.</h1>

        <div className='info-container'>
          <div className='map-section'>
            <div className='map-placeholder'>
              <img src='/assets/images/common/us-map.png' alt='US Map' className='map-img' />
            </div>
          </div>

          <div className='details-section'>
            <div className='states-list included'>
              <div className='tag'>Included States</div>
              <p className='states-text'>
                Alabama, Alaska, Arizona, Arkansas, Colorado, Delaware, District of Columbia, Florida, Illinois, Indiana, Kansas, Kentucky, Maine, Massachusetts, Minnesota, Missouri, New Hampshire, New Mexico, North Carolina, Oklahoma, Oregon, Pennsylvania, Rhode Island, South Carolina, South Dakota, Texas, Utah, Virginia, West Virginia, Wisconsin, Wyoming
              </p>
            </div>

            <div className='states-list excluded'>
              <div className='tag'>Excluded States</div>
              <p className='states-text'>
                Connecticut, Georgia, Hawaii, Idaho, Iowa, Louisiana, Maryland, Michigan, Mississippi, Montana, Nebraska, Nevada, New Jersey, New York, North Dakota, Ohio, Tennessee, Vermont, Washington, California
              </p>
            </div>

            <div className='cta-card'>
              <div className='cta-content'>
                <h3>Still want to stream and play?</h3>
                <p>Visit LiveChance for live-streamed skill games</p>
              </div>
              <a href='https://livechance.us' target='_blank' rel='noreferrer' className='cta-button'>
                <RedirectIcon className='button-icon' href='https://livechance.us/' />
                Go to LiveChance.us
              </a>
            </div>

            <div className='footer-links'>
              <p className='mistake-text'>Think we made a mistake?</p>
              <div className='links'>
                <a href='#tos' className='footer-link' onClick={(e) => { e.preventDefault(); setShowTos(true) }}>Terms & Conditions</a>
                <span className='divider' />
                <a href='#privacy' className='footer-link' onClick={(e) => { e.preventDefault(); setShowPrivacy(true) }}>Privacy Policy</a>
                <span className='divider' />
                <a href='#rules' className='footer-link' onClick={(e) => { e.preventDefault(); setShowRules(true) }}>Official Rules</a>
                <span className='divider' />
                <a href='mailto:support@livechance.com' className='footer-link'>support@livechance.com</a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Legal Modals */}
      <TermsOfServiceModal show={showTos} onClose={() => setShowTos(false)} />
      <PrivacyPolicyModal show={showPrivacy} onClose={() => setShowPrivacy(false)} />
      <RulesModal show={showRules} onClose={() => setShowRules(false)} />
    </div>
  )
}

export default RegionBlockOverlay

import React from 'react'
import { useTranslation } from 'react-i18next'
import './footer.scss'

const Footer = () => {
  const { t } = useTranslation('home')
  const copyRightYear = new Date().getFullYear()

  return (
    <footer className='footer-section'>
      <div className='footer-wrapper'>
        <a href='#' className='footer-logo-box'>
          <img src='/assets/images/logo/logo.svg' className='img-fluid d-block' alt='Brand-logo' />
        </a>

        <p
          className='pera-text text-left mb-4 mb-sm-0 mt-4'
        >
          At LiveChance, it is ALWAYS FREE to enter or win our games. <br />
          No Purchase Necessary. Void where prohibited by law. <br />
          You must be 21+ to register or log into this platform.<br />
        </p>

        <p className='pera-text text-left'>&copy; {`${copyRightYear} ${t('footer.copyright')}`}</p>

      </div>
    </footer>
  )
}

export default Footer

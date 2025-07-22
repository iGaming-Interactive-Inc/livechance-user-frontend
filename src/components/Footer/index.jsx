import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getAllSiteinfo } from '../../redux-store/redux/thunk/gameSetting'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import './footer.scss'

const Footer = () => {
  const dispatch = useDispatch()
  const { t } = useTranslation('home')
  const { siteInfo } = useSelector(state => state.gameSetting)
  const copyRightYear = new Date().getFullYear()

  useEffect(() => {
    if (!siteInfo) { dispatch(getAllSiteinfo()) }
  }, [])

  return (
    <footer className='footer-section'>
      <div className='footer-wrapper'>
        <a href='#' className='footer-logo-box'>
          <img src='/assets/images/logo/logo.svg' className='img-fluid d-block mx-auto' alt='Beand-logo' />
        </a>

        <p className='pera-text d-sm-block d-none text-center my-4'>&copy; {`${copyRightYear} ${t('footer.copyright')}`}</p>

        <div className='site-info-container mb-2 justify-content-center gap-3 d-flex'>
          {siteInfo?.map(info => (
            <span key={info?.id} className='footer-quick-links'>
              <Link to={`site-info/${info?.slug}`} className='site-info-title'>{info?.title}</Link>
            </span>
          ))}
        </div>

        <p className='pera-text text-center mb-0'>LiveChance offers an electrifying gaming experience with a diverse selection of classic and modern casino games. Dive into the thrill of real-time action, from traditional card games to cutting-edge slots. Our user-friendly app ensures seamless navigation, while exclusive bonuses and promotions elevate the excitement. Join us for an immersive journey into the world of AfterHours Casino – where the fun never stops!</p>

        <p className='pera-text d-sm-none  d-block mb-5'>&copy; {`${copyRightYear} ${t('footer.copyright')}`}</p>
      </div>
    </footer>
  )
}

export default Footer

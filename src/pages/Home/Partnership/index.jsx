import React from 'react'
import './partnership.scss'
import { NavLink } from 'react-router-dom/cjs/react-router-dom'
import { PartnerProgramsTabs } from '../../../utils/constants'
import { FireIcon, GraphUpIcn } from '../../../icons'

const Partnership = () => {
  return (
    <div className='main-container'>
      <div className='partnership-section'>
        <div className='container'>
          <h2 className='subtitle'>
            <FireIcon className='fire-icn' />
            For affiliates and early investors
          </h2>
          <h1 className='title'>Partnerships</h1>

          <div className='card-wrappers'>
            <div className='partnership-card'>
              <GraphUpIcn />
              <h3 className='partnership-card-title'>Become an affiliate</h3>
              <p className='title-para'>
                Get paid to drive traffic to our site.
                Simple and easy setup.
              </p>

              <NavLink to={`/user/become-partner/${PartnerProgramsTabs[1].path}`} className='btn secondary-btn-color' onClick={() => {}}>
                Submit Form
              </NavLink>
            </div>

            <div className='partnership-card is-investor-card'>
              <GraphUpIcn />
              <h3 className='partnership-card-title'>Become an early investor</h3>
              <p className='title-para'>Get paid to drive traffic to our site.
                Simple and easy setup.
              </p>

              <NavLink to={`/user/become-partner/${PartnerProgramsTabs[0].path}`} className='btn secondary-btn-color'>
                Submit Form
              </NavLink>
            </div>
          </div>

          <p className='partnership-offering-para'>
            LiveChance offers an electrifying gaming experience with a diverse selection of classic and modern casino games. Dive into the thrill of real-time action, from traditional card games to cutting-edge slots. Our user-friendly platform ensures seamless navigation, while exclusive bonuses and promotions elevate the excitement. Join us for an immersive journey into the world of LiveChance – where the fun never stops!
          </p>
        </div>
      </div>
    </div>
  )
}

export default Partnership

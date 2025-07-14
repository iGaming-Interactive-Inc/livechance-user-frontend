import React from 'react'
import './style.scss'
import { MaintenanceCodeIcn } from '../../icons'

const MaintenancePage = () => {
  return (
    <main className='main-section'>
      <div className='maintenance-wrapper'>
        <div className='maintenance-card'>
          <MaintenanceCodeIcn className='maintenance-code-icn' />
          <img className='maintenace-img' src='../../../../assets/images/png/maintenace-img.png' alt='thumbnails' />
          <article className='maintenance-title-wrapp'>
            <h1>Sorry, we are down for maintenance.</h1>
            <p>We should be back shortly, refresh the page.</p>
          </article>

          <button className='btn secondary-btn-color w-100'>Refresh page</button>
        </div>
      </div>
    </main>
  )
}

export default MaintenancePage

import React from 'react'

const HotKeysContent = () => {
  return (
    <>
      <div className='content-wrap'>
        <div className='content-box'>
          <ul className='list-group'>
            <li className='list-group-item d-flex justify-content-between align-items-center py-1 px-0'>
              <span className='text me-3'>Make a bet</span>
              <span className='hotkeys'>space</span>
            </li>
            <li className='list-group-item d-flex justify-content-between align-items-center py-1 px-0'>
              <span className='text me-3'>Double bet amount</span>
              <span className='hotkeys'>s</span>
            </li>
            <li className='list-group-item d-flex justify-content-between align-items-center py-1 px-0'>
              <span className='text me-3'>Halve bet amount</span>
              <span className='hotkeys'>a</span>
            </li>
            <li className='list-group-item d-flex justify-content-between align-items-center py-1 px-0'>
              <span className='text me-3'>Zero bet amount</span>
              <span className='hotkeys'>d</span>
            </li>
            <li className='list-group-item d-flex justify-content-between align-items-center py-1 px-0'>
              <span className='text me-3'>Hit</span>
              <span className='hotkeys'>q</span>
            </li>
            <li className='list-group-item d-flex justify-content-between align-items-center py-1 px-0'>
              <span className='text me-3'>Stand</span>
              <span className='hotkeys'>w</span>
            </li>
            <li className='list-group-item d-flex justify-content-between align-items-center py-1 px-0'>
              <span className='text me-3'>Split</span>
              <span className='hotkeys'>e</span>
            </li>
            <li className='list-group-item d-flex justify-content-between align-items-center py-1 px-0'>
              <span className='text me-3'>Double</span>
              <span className='hotkeys'>r</span>
            </li>
            <li className='list-group-item d-flex justify-content-between align-items-center py-1 px-0'>
              <span className='text me-3'>Accept insurance</span>
              <span className='hotkeys'>t</span>
            </li>
            <li className='list-group-item d-flex justify-content-between align-items-center py-1 px-0'>
              <span className='text me-3'>No insurance</span>
              <span className='hotkeys'>y</span>
            </li>
          </ul>
          <div className='note-text-box'>
            <p className='pera-text'>When the hotkeys are enabled, they will remain on for all games until disabled. Despite some games sharing similar key binds, it's always advised to confirm what key interactions are set for each game.</p>
          </div>
        </div>
      </div>
      <div className='body-footer-box'>
        <div className='form-check'>
          <input type='checkbox' className='form-check-input' id='hotkeysEnabledCheckbox' name='hotkeysEnabled' role='button' />
          <label className='form-check-label' htmlFor='hotkeysEnabledCheckbox'>Hotkeys Enabled</label>
        </div>
      </div>
    </>
  )
}

export default HotKeysContent

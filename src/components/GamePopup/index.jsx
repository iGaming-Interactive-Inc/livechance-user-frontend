import React from 'react'
import { ClosedIcn, UserCircleIcn } from '../../icons'

const GamePopup = ({ id, handleClose, title, modalContentClass, handleCloseModal, children, className }) => {
  return (
    <div className={`modal fade ${className}`} id={id} aria-hidden='true' onClick={() => modalContentClass && handleCloseModal()}>
      <div
        className='modal-dialog modal-fullscreen-sm-down modal-dialog-scrollable'
      >
        <div className={`modal-content ${modalContentClass || ''}`}>
          <div className='modal-header'>
            <div className='modal-brand'>
              <img src='/assets/images/logo/logo-1.png' alt='brand' />
            </div>

            <button
              type='button'
              className='btn-close'
              data-bs-dismiss='modal'
              aria-label='Close'
              onClick={handleClose}
            >
              <ClosedIcn />
            </button>
          </div>
          <div className='modal-body'>
            <h5 className='modal-title' id='exampleModalLabel'>
              <UserCircleIcn />
              {title}
            </h5>

            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

export default GamePopup

import { ClosedIcn } from '../../icons'

const GamePopup = ({ id, handleClose, title, modalContentClass, handleCloseModal, children, className }) => {
  return (
    <div className={`modal fade ${className}`} id={id} aria-hidden='true' onClick={() => modalContentClass && handleCloseModal()}>
      <div
        className='modal-dialog modal-dialog-centered modal-fullscreen-sm-down modal-dialog-scrollable'
        // Prevent clicks inside the dialog from bubbling to the backdrop wrapper
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`modal-content ${modalContentClass || ''}`}
          // Extra safety: stop propagation on content as well
          onClick={(e) => e.stopPropagation()}
        >
          <div className='modal-header'>
            <div className='modal-brand'>
              <img src='/assets/images/logo/logo.svg' alt='brand logo' />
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

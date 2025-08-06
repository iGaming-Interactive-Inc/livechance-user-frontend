import React from 'react'

const iconClassMap = {
  success: '/assets/images/success.svg',
  error: '/assets/images/error.svg',
  warning: '/assets/images/warning.svg',
  badRequest: '/assets/images/bad-request.svg'
}

const CustomAddToast = ({
  message,
  iconType = 'success', // Bootstrap icon type
  SubMessage,
  customIconUrl = 'success' // If provided, overrides iconType
}) => {
  return (
    <div
      className='custom-toast show'
      role='alert'
    >
      <div className='d-flex'>
        <div className='d-flex align-items-start'>
          {customIconUrl
            ? (
              <img
                src={`${iconClassMap[customIconUrl]}`}
                alt='icon'
                className='me-2'
                style={{ width: '32px', height: '32px' }}
              />
              )
            : (
              <i className={`bi ${iconClassMap[iconType]} me-2 fs-5`} />
              )}
          <div>
            <div className='main-message'>{message}</div>
            {SubMessage && <div className='sub-message'>{SubMessage}</div>}
          </div>
        </div>
        <button
          type='button'
          className='ms-auto close-modal'
          data-bs-dismiss='toast'
          aria-label='Close'
        >
          <img src='/assets/images/close.svg' alt='close icon' />
        </button>
      </div>
    </div>
  )
}

export default CustomAddToast

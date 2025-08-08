const iconClassMap = {
  success: '/assets/images/success.svg',
  error: '/assets/images/error.svg',
  warning: '/assets/images/warning.svg',
  badRequest: '/assets/images/bad-request.svg'
}

const CustomAddToast = ({
  message,
  appearance, // 'success', 'error', 'warning', 'badRequest'
  SubMessage,
  onClose // Callback when the toast is closed
}) => {
  return (
    <div
      className='custom-toast show'
      role='alert'
      id=''
    >
      <div className='d-flex'>
        <div className='d-flex align-items-start'>
          {/* Displaying the icon based on the appearance type */}
          <img
            src={`${iconClassMap[appearance]}`}
            alt='icon'
            className='me-2'
            style={{ width: '32px', height: '32px' }}
          />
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
          onClick={onClose} // Trigger the onClose callback when the close button is clicked
        >
          <img src='/assets/images/close.svg' alt='close icon' />
        </button>
      </div>
    </div>
  )
}

export default CustomAddToast

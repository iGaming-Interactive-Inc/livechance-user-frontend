import './commonmodal.scss'

const CommonModal = ({ fairnessModal, footer, show, onClose, title, children, onConfirm, confirmText = 'OK', cancelText = 'Cancel', showHeader = true, closeOnOutsideClick = true }) => {
  if (!show) return null

  return (
    <div className={`modal-overlay ${fairnessModal ? ' fairnessModal' : ''}`} onClick={closeOnOutsideClick ? onClose : undefined}>
      <div className='modal-box' onClick={(e) => e.stopPropagation()}>
        {
          showHeader && (
            <div className='modal-header border-0'>
              <h2>{title}</h2>
              <button className='close-button' onClick={onClose}>
                <img src='/assets/images/close.svg' alt='close-icon' />

              </button>
            </div>
          )
        }
        <div className='modal-body'>{children}</div>
        {!footer &&
          <div className='modal-footer'>
            <button className='modal-button cancel' onClick={onClose}>{cancelText}</button>
            <button className='modal-button confirm' onClick={onConfirm}>{confirmText}</button>
          </div>}
      </div>
    </div>
  )
}

export default CommonModal

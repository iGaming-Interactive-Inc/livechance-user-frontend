import Tooltip from 'rc-tooltip'
import React, { useEffect } from 'react'
import { CloseIcon } from '../../icons'

/**
 * Common popup component for modal dialogs
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render in modal body
 * @param {Function} props.modalCloseHandler - Function to handle modal close
 * @param {string} [props.classes] - Additional CSS classes for modal
 * @param {string} [props.id] - ID attribute for modal
 * @param {string} [props.modalBodyClasses] - Additional CSS classes for modal body
 * @param {string} [props.modalDialogClass] - Additional CSS classes for modal dialog
 * @param {string} [props.modalContentClass] - Additional CSS classes for modal content
 * @param {boolean} [props.hideCloseButton=false] - Whether to hide the close button
 * @param {boolean} [props.closeOnOutsideClick=false] - Whether clicking outside closes modal
 * @param {string} [props.headerImage=false] - URL of header image to display
 * @returns {JSX.Element} Modal component
 */
const CommonPopup = (props) => {
  const {
    children,
    modalCloseHandler,
    classes,
    id,
    modalBodyClasses,
    modalDialogClass,
    modalContentClass,
    hideCloseButton,
    closeOnOutsideClick = false,
    headerImage = false
  } = props
  useEffect(() => {
    const body = document.body
    body?.classList.add('overflowHidden')
    return () => {
      body?.classList.remove('overflowHidden')
    }
  }, [])

  return (
    <div
      className={`modal fade show ${classes || ''}`}
      style={{ display: 'block' }}
      id={id}
      onClick={closeOnOutsideClick ? modalCloseHandler : undefined}
    >
      <div className={`modal-dialog modal-dialog-centered ${modalDialogClass || ''}`}>
        <div
          className={`modal-content ${modalContentClass || ''}`}
          onClick={(e) => e.stopPropagation()}
        >
          {
            headerImage && (
              <div className='modal-header custom-modal-header'>
                <img
                  src={headerImage}
                  alt='modal-header-image'
                  className='modal-header-image'
                />
              </div>
            )
          }
          <button
            type='button'
            className='btn-close esc-btn button-close'
          >
            ESC
          </button>

          {!hideCloseButton &&
            <Tooltip
              placement='bottomRight'
              trigger={['hover']}
              overlayStyle={{ fontSize: '0.7rem', zIndex: 9999 }}
              overlay={<span>Close</span>}
              showArrow={false}
            >
              <button
                type='button'
                className='btn-close  button-close'
                onClick={() => {
                  modalCloseHandler()
                }}
              >
                <CloseIcon />
              </button>
            </Tooltip>}
          <div className={`modal-body ${modalBodyClasses || ''}`}>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CommonPopup

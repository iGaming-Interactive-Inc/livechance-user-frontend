import Tooltip from 'rc-tooltip'
import React, { useEffect } from 'react'
import { CloseIcon } from '../../icons'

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
    headerImage = false,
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
              <div className="modal-header custom-modal-header">
                <img
                  src={headerImage}
                  alt="modal-header-image"
                  className="modal-header-image"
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

import { useRef, useEffect } from 'react'
import { ClosedIcn } from '../../icons'

const GamePopup = ({ id, handleClose, title, modalContentClass, children, className }) => {
  const modalRef = useRef(null)
  const classNameRef = useRef(className)
  const mouseDownTarget = useRef(null)

  // Keep classNameRef in sync so event-listener / observer closures always
  // read the latest value without needing to re-register.
  classNameRef.current = className

  // ── React-controlled modals (handleClose provided) ──────────────────
  // Bootstrap 5 (loaded 3× with jQuery) attaches its own event listeners
  // to .modal elements.  These can fire hide() during browser-autofill
  // interactions or focus changes, removing the "show" class from the DOM
  // without React knowing.  Two defences:
  //
  //  1. Dispose any Bootstrap Modal instance so its listeners are removed.
  //  2. MutationObserver: if "show" is stripped while React says it should
  //     be there, add it back immediately.
  useEffect(() => {
    const el = modalRef.current
    if (!el || !handleClose) return

    const isVisible = classNameRef.current?.includes('show')
    if (!isVisible) return

    // 1. Dispose existing Bootstrap Modal instance (removes all internal
    //    event listeners Bootstrap attached to this element).
    try {
      const bsModal = window.bootstrap?.Modal?.getInstance(el)
      if (bsModal) {
        bsModal.dispose()
      }
    } catch (_) { /* bootstrap global may not exist */ }

    // Also clean up stale Bootstrap artifacts (backdrop, body scroll-lock)
    document.querySelectorAll('.modal-backdrop').forEach(b => b.remove())
    document.body.classList.remove('modal-open')
    document.body.style.removeProperty('overflow')
    document.body.style.removeProperty('padding-right')

    // 2. MutationObserver – if anything removes the "show" class while
    //    React state still says the modal should be visible, restore it.
    const observer = new MutationObserver(() => {
      if (classNameRef.current?.includes('show') && !el.classList.contains('show')) {
        el.classList.add('show')
        el.style.display = 'block'
      }
    })
    observer.observe(el, { attributes: true, attributeFilter: ['class', 'style'] })

    return () => observer.disconnect()
  }, [className, handleClose])

  // Clean up Bootstrap artifacts when a React-controlled modal closes.
  useEffect(() => {
    if (!handleClose) return
    const isVisible = className?.includes('show')
    // We rely on the MutationObserver effect above to clean up on open;
    // here we clean up on close by checking the DOM directly.
    if (!isVisible) {
      document.querySelectorAll('.modal-backdrop').forEach(b => b.remove())
      document.body.classList.remove('modal-open')
      document.body.style.removeProperty('overflow')
      document.body.style.removeProperty('padding-right')
    }
  }, [className, handleClose])

  // ── Click-outside-to-close (mousedown + click) ─────────────────────
  // Track where mousedown started so we only close when both mousedown
  // AND click land on the backdrop itself.  This prevents browser autofill
  // popups (rendered outside the DOM) from triggering a close.
  const handleMouseDown = (e) => {
    if (e.target === e.currentTarget) {
      mouseDownTarget.current = e.target
    }
  }

  const handleClick = (e) => {
    if (
      handleClose &&
      e.target === e.currentTarget &&
      mouseDownTarget.current === e.currentTarget
    ) {
      handleClose()
    }
    mouseDownTarget.current = null
  }

  return (
    <div
      ref={modalRef}
      className={`modal fade ${className}`}
      id={id}
      aria-hidden='true'
      data-bs-backdrop='static'
      data-bs-keyboard='false'
      onMouseDown={handleMouseDown}
      onClick={handleClick}
    >
      <div
        className='modal-dialog modal-dialog-centered modal-fullscreen-sm-down modal-dialog-scrollable'
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`modal-content ${modalContentClass || ''}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className='modal-header'>
            <div className='modal-brand'>
              <img src='/assets/images/logo/logo.svg' alt='brand logo' />
            </div>

            <button
              type='button'
              className='btn-close'
              {...(!handleClose && { 'data-bs-dismiss': 'modal' })}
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

import { createContext, useCallback, useContext, useState } from 'react'
import { createPortal } from 'react-dom'
import CustomAddToast from './CustomAddToast'

// Initializing a context for the toast notifications
const ReactCustomToaster = createContext()
export const useToast = () => useContext(ReactCustomToaster)

export const CustomToastWrapper = ({ children, autoDismiss = true, delay = 5000, maxToasts = 3 }) => {
  const [toasts, setToasts] = useState([])
  // Generate unique IDs for each toast
  const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }, [])

  const addToast = useCallback((toastData) => {
    const id = generateId()
    const toast = {
      id,
      ...toastData,
      autoDismiss: toastData.autoDismiss ?? autoDismiss,
      delay: toastData.delay ?? delay
    }

    setToasts(prev => {
      const updated = [toast, ...prev] // new toast on top
      return updated.length > maxToasts ? updated.slice(0, maxToasts) : updated
    })

    if (toast.autoDismiss) {
      setTimeout(() => {
        removeToast(id)
      }, toast.delay)
    }
  }, [autoDismiss, delay, maxToasts, removeToast])

  return (
    <ReactCustomToaster.Provider value={{ addToast }}>
      {children}
      {createPortal(
        <div className='toast-container position-fixed top-0 end-0 p-3 d-flex flex-column gap-2' style={{ zIndex: 10000 }}>
          {toasts.map(toast => (
            <CustomAddToast key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
          ))}
        </div>,
        document.body
      )}
    </ReactCustomToaster.Provider>
  )
}

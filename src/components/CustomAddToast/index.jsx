import { createContext, useCallback, useContext, useState } from 'react'
import { createPortal } from 'react-dom'
import CustomAddToast from './CustomAddToast'

// Initializing a context for the toast notifications
const ReactCustomToaster = createContext()
export const useToast = () => useContext(ReactCustomToaster)

export const CustomToastProvider = ({ children, autoDismiss = true, delay = 5000 }) => {
  const [toasts, setToasts] = useState([])
  // Generate unique IDs for each toast
  const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

  const addToast = useCallback((toastData) => {
    const id = generateId()
    const toast = {
      id,
      ...toastData,
      autoDismiss: toastData.autoDismiss ?? autoDismiss,
      delay: toastData.delay ?? delay
    }
    setToasts(prev => [...prev, toast])

    if (toast.autoDismiss) {
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id))
      }, toast.delay)
    }
  }, [autoDismiss, delay])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }, [])

  return (
    <ReactCustomToaster.Provider value={{ addToast }}>
      {children}
      {createPortal(
        <div className='toast-container position-fixed top-0 end-0 p-3' style={{ zIndex: 9999 }}>
          {toasts.map(toast => (
            <CustomAddToast key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
          ))}
        </div>,
        document.body
      )}
    </ReactCustomToaster.Provider>
  )
}

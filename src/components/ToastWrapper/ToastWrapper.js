import { useToasts } from 'react-toast-notifications'
import { useEffect } from 'react'
import { setToastFunction } from '../../utils/common-services/toaster.services'

const ToastWrapper = () => {
  const { addToast } = useToasts()

  useEffect(() => {
    setToastFunction(addToast) // Set the global toast function
  }, [addToast])

  return null
}

export default ToastWrapper

import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useToasts } from 'react-toast-notifications'

import { TOASTER_TYPE } from '../../utils/constants'
import { handleToaster } from '../../redux-store/redux-slices/toasterSlice'

export const AppToaster = () => {
  const { toasterMessage, toasterType } = useSelector(state => state.toaster)
  const dispatch = useDispatch()
  const { addToast } = useToasts()

  useEffect(() => {
    if (toasterMessage) {
      addToast(toasterMessage, { appearance: toasterType })
    }
    return () => {
      dispatch(
        handleToaster({
          // openToaster: true,
          toasterMessage: '',
          toasterType: TOASTER_TYPE.success
        })
      )
    }
  }, [toasterMessage])
  return <></>
}

export default AppToaster

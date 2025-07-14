import { handleToaster } from '../../redux-store/redux-slices/toasterSlice.js'
import { TOASTER_TYPE } from '../../utils/constants/index.js'

export const openSuccessToaster = (dispatch, message) => {
  dispatch(
    handleToaster({
      openToaster: true,
      toasterMessage: message,
      toasterType: TOASTER_TYPE.success
    })
  )
}

export const openErrorToaster = (dispatch, message) => {
  dispatch(
    handleToaster({
      openToaster: true,
      toasterMessage: message,
      toasterType: TOASTER_TYPE.error
    })
  )
}

export const openWarningToaster = (dispatch, message) => {
  dispatch(
    handleToaster({
      openToaster: true,
      toasterMessage: message,
      toasterType: TOASTER_TYPE.warning
    })
  )
}

export const openInfoToaster = (dispatch, message, icon) => {
  dispatch(
    handleToaster({
      openToaster: true,
      toasterMessage: message,
      toasterType: TOASTER_TYPE.info
    })
  )
}

// Toast with custom component
let addToastFunction = null

export const setToastFunction = (fn) => {
  addToastFunction = fn
}
export const showToast = (message, subMessage, appearance, autoDismiss = false) => {
  if (addToastFunction) {
    addToastFunction(
      <div>
        <strong>{message}</strong>
        <p className='toaster-submsg'>{subMessage}</p>
      </div>,
      { appearance, autoDismiss }
    )
  }
}

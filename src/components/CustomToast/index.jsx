import React from 'react'
import { DefaultToast } from 'react-toast-notifications'

const CustomToast = ({ appearance, children, ...props }) => {
  return (
    <DefaultToast {...props}>
      <div style={{ background: appearance === 'error' ? 'red' : 'green' }}>
        {children}
      </div>
    </DefaultToast>
  )
}

export default CustomToast

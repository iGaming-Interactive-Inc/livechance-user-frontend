import React from 'react'
// import PropTypes from 'prop-types'
import './commonbutton.scss' // optional for styling

export const CommonButton = ({
  label,
  onClick,
  variant = 'primary',
  type = 'button',
  disabled = false,
  className = 'border-0 w-100',
  goLive,
  walletIcon,
  styles
}) => {
  let variantClass = ''

  switch (variant) {
    case 'primary':
      variantClass = 'primary'
      break
    case 'secondary':
      variantClass = 'secondary'
      break
    case 'outline':
      variantClass = 'outline'
      break
    case 'danger':
      variantClass = 'danger'
      break
    case 'live':
      variantClass = 'live'
      break
    default:
      variantClass = 'default'
      break
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`common-button ${variantClass} ${className} ${disabled ? 'disabled' : ''
        }`}
      style={styles}
    >
      {goLive &&
        <img src='/assets/images/live-icon.svg' alt='go live' className='me-2' />}
      {walletIcon &&
        // <img src='/assets/images/mob-wallet.svg' alt='wallet' />}
        <img src='/assets/images/plus.svg' alt='wallet' />}
      {label}

    </button>
  )
}

import React, { useState } from 'react'
import PropTypes from 'prop-types'
import './commoninput.scss' // Optional for styling

export const CommonInput = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder = '',
  required = false,
  disabled = false,
  readOnly = false,
  className = 'mb-3',
  icon,
  copyIcon,
  searchIcon,
  searchClass = 'searchIcon',
  copyIconClass = 'copyIconClass',
  pwdClass = 'pwdIcon',
  error,
  register,
  changeText,
  subtitle
}) => {
  const [showPassword, setShowPassword] = useState({})

  const handleShowPassword = (inputName) => {
    setShowPassword(prevState => ({
      ...prevState,
      [inputName]: !prevState[inputName] || false // Toggle or set to false if undefined
    }))
  }

  return (
    <div className={`common-input-wrapper ${className}`}>
      <div className='d-flex align-items-center justify-content-between'>
        {label && (
          <label htmlFor={name}>
            {label}
            {required && <small>*</small>}
          </label>
        )}
        {subtitle &&
          <p className='p-0 m-0 w-100 label-subtitle'>
            Displays in lobbies and leaderboards.
          </p>}
      </div>
      <div className='position-relative'>
        <input
          type={type === 'password' && showPassword[name] ? 'text' : type}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          {...(register && register(name))}
          className={`common-input ${error ? 'input-error' : ''} ${copyIconClass ? 'copy-icon-class' : ''}`}
          autocomplete='email'
        />
        {type === 'password' && icon === 'true' && (
          <div
            className={`position-absolute ${pwdClass}`}
            onClick={() => handleShowPassword(name)}
          >
            {showPassword[name]
              ? (
                <img src='/assets/images/pwd-icon.svg' alt='pwd icon' />
                )
              : (
                <img src='/assets/images/pwd-icon.svg' alt='pwd icon' />
                )}
          </div>
        )}

        {
          searchIcon && (
            <div
              className={`position-absolute ${searchClass}`}
            >
              <img src='/assets/images/search-icon.svg' alt='search icon' />
            </div>
          )
        }

        {
          copyIcon && (
            <div
              className='position-absolute copyIconClass'
            >
              <img src='/assets/images/pwd-icon.svg' alt='pwd icon' />
            </div>
          )
        }

        {
          changeText && (
            <div
              className='position-absolute change-button'
            >
              <button className=' border-0 bg-transparent'> Change </button>
            </div>
          )
        }
      </div>
      {error && <span className='error-message text-danger fs-large'>{error}</span>}
    </div>
  )
}

CommonInput.propTypes = {
  label: PropTypes.string,
  type: PropTypes.string,
  name: PropTypes.string.isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func,
  placeholder: PropTypes.string,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
  readOnly: PropTypes.bool,
  className: PropTypes.string,
  error: PropTypes.string,
  pwdClass: PropTypes.string
}

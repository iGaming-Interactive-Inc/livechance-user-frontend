import { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import './_changePasswordModal.scss'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye } from '@fortawesome/free-solid-svg-icons'
import ErrorMessage from '../ErrorMessage'
import { changeUserPassword } from '../../redux-store/redux/thunk/Users/User'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { useToast } from '../CustomAddToast'
import { useHistory } from 'react-router-dom'

const ChangePasswordModal = ({ setShowProfilePopup = () => {}, setShowChangePasswordPopup = () => {} }) => {
  const { t } = useTranslation('home')
  const dispatch = useDispatch()
  const history = useHistory()
  const { addToast } = useToast()
  const [showPassword, setShowPassword] = useState(false)

  const changePasswordSchema = yup.object().shape({
    oldPassword: yup
      .string()
      .required(`${t('signin.errors.oldPassword.required')}`)
      .min(8, `${t('signin.errors.password.minLength')}`)
      .max(16, `${t('signin.errors.password.maxLength')}`),
    newPassword: yup
      .string()
      .required(`${t('signin.errors.newPassword.required')}`)
      .min(8, `${t('signin.errors.password.minLength')}`)
      .max(16, `${t('signin.errors.password.maxLength')}`),
    confirmNewPassword: yup
      .string()
      .required(`${t('signin.errors.confirmNewPassword.required')}`)
      .oneOf([yup.ref('newPassword'), null], `${t('signin.errors.confirmNewPassword.shouldMatch')}`)
      .min(8, `${t('signin.errors.password.minLength')}`)
      .max(16, `${t('signin.errors.password.maxLength')}`)
  })

  const handleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev)
  }, [showPassword, setShowPassword])

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(changePasswordSchema),
    mode: 'all'
  })

  const handleSubmitPassword = (data) => {
    const payload = {
      oldPassword: data.oldPassword,
      newPassword: data.newPassword
    }
    const callback = () => {
      setShowProfilePopup(false)
      setShowChangePasswordPopup(false)
    }
    dispatch(changeUserPassword({ payload, addToast, history, callback }))
  }

  return (
    <div className='content-box change-password-content-wrapper'>
      <form onSubmit={handleSubmit(handleSubmitPassword)}>
        <div className='card-wrapper'>
          <div className='card-heading'>
            <h2 className='title-text'>Password</h2>
          </div>
          <div className='card-content'>
            <div className=''>
              <div className=''>
                <label className='form-label input-label'>Old Password <span className='text-danger ms-1'>*</span></label>
                <div className='input-group mb-3'>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className='form-control'
                    name='oldPassword'
                    maxLength={50}
                    autoComplete='off'
                    placeholder='Enter current password'
                    {...register('oldPassword')}
                  />
                  <span className='addon addon-right cursor-pointer'>
                    <button type='button' className='input-btn' onClick={handleShowPassword}>
                      <FontAwesomeIcon icon={faEye} />
                      {/* <FontAwesomeIcon icon={faEyeSlash} /> */}
                    </button>
                  </span>
                </div>
                {errors && errors.oldPassword && (
                  <ErrorMessage
                    className='text-danger error-msg login-input small'
                    message={errors.oldPassword.message}
                  />
                )}
              </div>
            </div>
            <div className=''>
              <div className=''>
                <label className='form-label input-label'>New Password <span className='text-danger ms-1'>*</span></label>
                <div className='input-group mb-3'>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className='form-control'
                    name='newPassword'
                    maxLength={50}
                    autoComplete='off'
                    placeholder='Choose your new password'
                    {...register('newPassword')}
                  />
                  <span className='addon addon-right cursor-pointer'>
                    <button type='button' className='input-btn' onClick={handleShowPassword}>
                      <FontAwesomeIcon icon={faEye} />
                      {/* <FontAwesomeIcon icon={faEyeSlash} /> */}
                    </button>
                  </span>
                </div>
                {errors && errors.newPassword && (
                  <ErrorMessage
                    className='text-danger error-msg login-input small'
                    message={errors.newPassword.message}
                  />
                )}
              </div>
              <div className=''>
                <label className='form-label input-label'>Confirm New Password <span className='text-danger ms-1'>*</span></label>
                <div className='input-group mb-3'>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className='form-control'
                    name='confirmNewPassword'
                    maxLength={50}
                    autoComplete='off'
                    placeholder='Choose your new password'
                    {...register('confirmNewPassword')}
                  />
                  <span className='addon addon-right cursor-pointer'>
                    <button type='button' className='input-btn' onClick={handleShowPassword}>
                      <FontAwesomeIcon icon={faEye} />
                      {/* <FontAwesomeIcon icon={faEyeSlash} /> */}
                    </button>
                  </span>
                </div>
                {errors && errors.confirmNewPassword && (
                  <ErrorMessage
                    className='text-danger error-msg login-input small'
                    message={errors.confirmNewPassword.message}
                  />
                )}
              </div>
            </div>
          </div>
          <div className='footer-card'>
            <button type='submit' className='btn save-password-btn'>
              Save new password
            </button>
          </div>
        </div>
      </form>

    </div>
  )
}

export default ChangePasswordModal

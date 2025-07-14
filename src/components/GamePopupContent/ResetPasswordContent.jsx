import React, { useState, useCallback, useEffect } from 'react'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'
import ErrorMessage from './../../components/ErrorMessage'
import { LOADER, ROUTE_PATHS } from '../../utils/constants'
import Loader from '../Loader'

const ResetPasswordContent = ({ handleResetPasswordSubmit, history, id, loading }) => {
  const { t } = useTranslation('forgetPassword')
  const [showPassword, setShowPassword] = useState({ showPass: false, showConfirmPass: false })

  const schema = yup.object().shape({
    password: yup
      .string()
      .required(`${t('resetPassword.newPassword.errors.required')}`)
      .min(8, `${t('resetPassword.newPassword.errors.pattern')}`)
      .max(16, `${t('resetPassword.newPassword.errors.pattern')}`)
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        t('resetPassword.newPassword.errors.pattern')
      ),
    confirmPassword: yup
      .string()
      // .required(`${t('resetPassword.errors.password.required')}`)
      .oneOf([yup.ref('password'), null], `${t('resetPassword.confirmPassword.errors.notMatched')}`)
  })

  const {
    handleSubmit,
    register,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'all'
  })

  const handleShowPassword = useCallback((type) => {
    setShowPassword((prev) => ({ ...prev, [type]: !prev[type] }))
  }, [showPassword, setShowPassword])

  useEffect(() => {
    const modalElement = document.getElementById(id)
    const modalHideHandler = () => {
      history.push(ROUTE_PATHS.HOME)
    }

    modalElement.addEventListener('hide.bs.modal', modalHideHandler)

    return () => {
      modalElement.removeEventListener('hide.bs.modal', modalHideHandler)
    }
  }, [])

  return (
    <form onSubmit={handleSubmit(handleResetPasswordSubmit)}>
      <div className='row justify-content-center'>
        <div className='col-sm-12'>
          <div className='mb-3'>
            <label className='form-label'>
              {t('resetPassword.newPassword.title')} <span className='text-danger'>*</span>
            </label>
            <div className='input-group'>
              <input
                type={showPassword.showPass ? 'text' : 'password'}
                className='form-control'
                name='password'
                maxLength={50}
                {...register('password')}
              />
              <span className='addon addon-right cursor-pointer'>
                <button type='button' className='input-btn' onClick={() => handleShowPassword('showPass')}>
                  {showPassword.showPass ? <FontAwesomeIcon icon={faEyeSlash} /> : <FontAwesomeIcon icon={faEye} />}
                </button>
              </span>
            </div>
            {errors && errors.password && (
              <ErrorMessage
                className='text-danger error-msg login-input small'
                message={errors.password.message}
              />
            )}
          </div>
        </div>
        <div className='col-sm-12'>
          <div className='mb-3'>
            <label className='form-label'>
              {t('resetPassword.confirmPassword.title')} <span className='text-danger'>*</span>
            </label>
            <div className='input-group'>
              <input
                type={showPassword.showConfirmPass ? 'text' : 'password'}
                className='form-control'
                name='confirmPassword'
                maxLength={50}
                {...register('confirmPassword')}
              />
              <span className='addon addon-right cursor-pointer'>
                <button type='button' className='input-btn' onClick={() => handleShowPassword('showConfirmPass')}>
                  {showPassword.showConfirmPass ? <FontAwesomeIcon icon={faEyeSlash} /> : <FontAwesomeIcon icon={faEye} />}
                </button>
              </span>
            </div>
            {errors && errors.confirmPassword && (
              <ErrorMessage
                className='text-danger error-msg login-input small'
                message={errors.confirmPassword.message}
              />
            )}
          </div>
        </div>
        <div className='col-sm-12'>
          <div className='btn-box mt-2'>
            <button
              type='submit'
              className='btn secondary-btn w-100'
              disabled={loading}
            >
              {loading
                ? (
                  <Loader component={LOADER.BUTTON} />
                  )
                : (
                    t('resetPassword.resetBtn')
                  )}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}

export default ResetPasswordContent

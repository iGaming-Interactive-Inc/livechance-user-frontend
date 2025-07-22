import React, { useState, useCallback, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'
import ErrorMessage from '../ErrorMessage'
import Loader from '../Loader'
import { LOADER } from '../../utils/constants'
import { DownArrowIcon, InfoIcon1, InfoIcon2, UpIcon } from '../../icons'

const RegisterPopupContent = ({ handleRegisterSubmit, loading, handleRedirectToTnC }) => {
  const { t } = useTranslation('home')
  const [showPassword, setShowPassword] = useState(false)

  const [password, setPassword] = useState('');

  // const handleShowPassword = () => setShowPassword(prev => !prev);

  const passwordChecks = {
    minLength: password.length >= 8,
    hasNumber: /\d/.test(password),
    hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    hasUpperCase: /[A-Z]/.test(password),
  };

  const schema = yup.object().shape({
    userName: yup
      .string()
      .required(`${t('signUp.errors.userName.required')}`)
      .min(4, `${t('signUp.errors.userName.minLength')}`)
      .max(20, `${t('signUp.errors.userName.maxLength')}`)
      .matches(/^[a-zA-Z0-9]*$/, t('signUp.errors.userName.pattern')),
    email: yup
      .string()
      .required(t('signUp.errors.email.required'))
      .matches(
        /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i,
        t('signUp.errors.email.pattern')
      ),
    password: yup
      .string()
      .required(`${t('signUp.errors.password.required')}`)
      .min(8, `${t('signUp.errors.password.pattern')}`)
      .max(16, `${t('signUp.errors.password.pattern')}`)
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        t('signUp.errors.password.pattern')
      ),
    referralCode: yup
      .string()
      .min(4, `${t('signUp.errors.userName.minLength')}`)
      .max(20, `${t('signUp.errors.userName.maxLength')}`),
    aggrementOne: yup
      .bool()
      .oneOf([true], 'Please accept.')
      .required('Please accept.'),
    aggrementTwo: yup
      .bool()
      .oneOf([true], 'Please accept.')
      .required('Please accept.')
  })

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
    watch,
    resetField
  } = useForm({
    // defaultValues: { countryCode: 'US' },
    resolver: yupResolver(schema),
    mode: 'all'
  })

  const showCodeField = watch('showCode')

  useEffect(() => {
    if (!showCodeField) {
      resetField('referrerCode')
    }
  }, [showCodeField])

  const handleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev)
  }, [showPassword, setShowPassword])

  const handleRegister = (formData) => {
    const data = { ...formData }
    handleRegisterSubmit(data, reset)
  }

  const [openPromo, setOpenPromo] = useState(false)

  return (
    <form onSubmit={handleSubmit((data) => handleRegister(data))}>
      <div className='row justify-content-center'>
        <div className='col-sm-12'>
          <div className='mb-12'>
            <label className='form-label'>
              {t('signUp.email')} <span className='text-danger'>*</span>
            </label>
            <div className='input-group'>
              <input
                type='email'
                className='form-control'
                name='email'
                placeholder='Enter your email'
                maxLength={50}
                {...register('email')}
              />
            </div>
            {errors && errors.email && (
              <ErrorMessage
                className='text-danger error-msg login-input small'
                message={errors.email.message}
              />
            )}
          </div>
        </div>
        <div className='col-sm-12'>
          <div className='mb-12'>
            <label className='form-label'>
              {t('signUp.username')} <span className='text-danger'>*</span>
            </label>
            <div className='input-group'>
              <input
                type='text'
                className='form-control'
                name='userName'
                maxLength={50}
                autoFocus
                {...register('userName')}
                placeholder='Enter your username'

              />
              <span className='helper-text w-100'>
                {t('signUp.placeholder.userName')}
              </span>
            </div>
            {errors && errors.userName && (
              <ErrorMessage
                className='text-danger error-msg login-input small'
                message={errors.userName.message}
              />
            )}
          </div>
        </div>

        <div className='col-sm-12'>
          <div className='mb-3 position-relative'>
            <label className='form-label'>
              {t('signUp.password')} <span className='text-danger'>*</span>
            </label>
            <div className='input-group'>
              {/* <input
                type={showPassword ? 'text' : 'password'}
                className='form-control pe-5'
                name='password'
                placeholder='Choose your password'
                {...register('password')}
              /> */}

              <input
                type={showPassword ? 'text' : 'password'}
                className='form-control pe-5'
                name='password'
                placeholder='Choose your password'
                // value={password}
                onChange={(e) => setPassword(e.target.value)}
                {...register('password')}
              />

              <span className='addon addon-right cursor-pointer'>
                <button type='button' className='input-btn' onClick={handleShowPassword}>
                  {showPassword ? <FontAwesomeIcon icon={faEyeSlash} /> : <FontAwesomeIcon icon={faEye} />}
                </button>
              </span>
            </div>
            {errors && errors.password && (
              <ErrorMessage
                className='text-danger error-msg login-input small'
                message={errors.password.message}
              />
            )}
            <div className=' position-absolute pwd-info'>
              <ul className='p-0 m-0 list-unstyled'>
                <li>
                  {passwordChecks.minLength ? (<InfoIcon2 />) : (<InfoIcon1 />)}
                  Minimum length (8)
                </li>
                <li>
                  {passwordChecks.minLength ? (<InfoIcon2 />) : (<InfoIcon1 />)}
                  1 number
                </li>
                <li>
                  {passwordChecks.minLength ? (<InfoIcon2 />) : (<InfoIcon1 />)}
                  1 special character
                </li>
                <li>
                  {passwordChecks.minLength ? (<InfoIcon2 />) : (<InfoIcon1 />)}
                  1 UPPERCASE character
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className='col-sm-12'>
          <div className='mb-3'>
            <label className='form-label'>
              {t('signUp.repeatPassword')} <span className='text-danger'>*</span>
            </label>
            <div className='input-group'>
              <input
                type={showPassword ? 'text' : 'password'}
                className='form-control pe-5'
                name='password'
                placeholder='Choose your password'
                {...register('password')}
              />
              <span className='addon addon-right cursor-pointer'>
                <button type='button' className='input-btn' onClick={handleShowPassword}>
                  {showPassword ? <FontAwesomeIcon icon={faEyeSlash} /> : <FontAwesomeIcon icon={faEye} />}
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
          <div className='mb-3 promo-code'>
            <div className='d-flex justify-content-between align-items-center' onClick={() => setOpenPromo(prev => !prev)} >
              <label className='form-label'>
                {t('signUp.promoCode')}
              </label>
              <span>
                {openPromo ? <DownArrowIcon /> : <UpIcon />}
              </span>
            </div>
            {openPromo && (
              <>
                <div className='input-group'>
                  <input
                    type='text'
                    className='form-control'
                    name='referrerCode'
                    placeholder='Enter optional promo or refer code'
                    {...register('referrerCode')}
                  />
                </div>
                {errors && errors.referrerCode && (
                  <ErrorMessage
                    className='text-danger error-msg login-input small'
                    style={{ marginBottom: 0 }}
                    message={errors.referrerCode.message}
                  />
                )}
              </>
            )}
          </div>
        </div>
        <div style={{ margin: '10px 0' }}>
          <div className='register-checkbox-design'>
            <input type='checkbox' name='aggrementOne' id='agreementId' {...register('aggrementOne')} />
            <label htmlFor='agreementId' />
            I agree to the User Agreement & confirm I am at least 18 years old
          </div>
          {errors && errors.aggrementOne && (
            <ErrorMessage
              className='text-danger error-msg login-input small'
              message={errors.aggrementOne.message}
            />
          )}
        </div>
        <div className='col-sm-12'>
          <div className='btn-box signUp-btn-wrap'>
            <button
              type='submit'
              className='common-btn w-100'
              disabled={loading}
            >
              {loading ? (<Loader component={LOADER.BUTTON} />) : (t('signUp.createNewAccount'))}
            </button>
          </div>
        </div>
        <div className='col-sm-12'>
          <p className='pera-text mb-0'>
            <span className='mx-1'>{t('signUp.haveAccount')}</span>
            <button
              type='button'
              className='btn text-btn'
              data-bs-target='#loginModal'
              data-bs-toggle='modal'
              data-bs-dismiss='modal'
            >
              {t('signUp.loginBtn')}
            </button>
          </p>
          <p className='auth-bottom mb-0'>
            LiveChance is protected by hCaptcha.
          </p>
          <p className='auth-bottom mb-0'>
            Privacy Policy and <a href='#' onClick={handleRedirectToTnC}> Terms of Service apply. </a>
          </p>
        </div>
      </div>
    </form>
  )
}

export default RegisterPopupContent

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

const RegisterPopupContent = ({ handleRegisterSubmit, loading, handleRedirectToTnC }) => {
  const { t } = useTranslation('home')
  const [showPassword, setShowPassword] = useState(false)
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
    // dateOfBirth: yup
    //   .string()
    //   .required(`${t('signUp.errors.dateOfBirth.required')}`),
    // countryCode: yup
    //   .string(),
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
    // const userCountry = countryList?.find(country => country?.country_code === formData?.countryCode)
    const data = { ...formData }
    handleRegisterSubmit(data, reset)
  }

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
          <div className='mb-3'>
            <label className='form-label'>
              {t('signUp.password')} <span className='text-danger'>*</span>
            </label>
            <div className='input-group'>
              <input
                type={showPassword ? 'text' : 'password'}
                className='form-control pe-5'
                name='password'
                placeholder='Choose your password'
                // maxLength={50}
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
        {/* <div className='col-sm-12'>
          <div className='mb-3'>
            <label className='form-label'>
              {t('signUp.dateOfBirth')} <span className='text-danger'>*</span>
            </label>
            <div className='input-group'>
              <input
                type='date'
                className='form-control'
                name='dateOfBirth'
                min={new Date(
                  new Date().setFullYear(
                    new Date().getFullYear() - 100
                  )
                ).toLocaleDateString('en-CA')}
                max={new Date(
                  new Date().setFullYear(
                    new Date().getFullYear() - 18
                  )
                ).toLocaleDateString('en-CA')}
                {...register('dateOfBirth')}
                onKeyDown={(e) => e.preventDefault()}
              />
            </div>
            {errors && errors.dateOfBirth && (
              <ErrorMessage
                className='text-danger error-msg login-input small'
                style={{ marginBottom: 0 }}
                message={errors.dateOfBirth.message}
              />
            )}
          </div>
        </div> */}
        {/* <div className='col-sm-12'>
          <div className='mb-3'>
            <label className='form-label'>
              {t('signUp.country')}
            </label>
            <div className='input-group'>
              <select className='form-select' {...register('countryCode')}>
                {countryList?.map(country => (
                  <option key={country.country_code} value={country?.country_code}>{country.country_name}</option>
                ))}
              </select>
            </div>
            {errors && errors.countryCode && (
              <ErrorMessage
                className='text-danger error-msg login-input small'
                style={{ marginBottom: 0 }}
                message={errors.dateOfBirth.message}
              />
            )}
          </div>
        </div> */}
        {/* <div className='col-sm-12'>
          <div className=ame='form-check mb-3'>
            <input type='checkbox' className='form-check-input' id='codeCheckbox' name='showCode' role='button' {...register('showCode')} />
            <label className='form-check-label' htmlFor='codeCheckbox'>
              Code (Optional)
            </label>
          </div>
        </div> */}
        <div className='col-sm-12'>
          <div className='mb-3'>
            <label className='form-label'>
              {t('signUp.promoCode')}
            </label>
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
          </div>
        </div>
        <div style={{ margin: '10px 0' }}>
          <div className='register-checkbox-design'>
            <input type='checkbox' name='aggrementOne' id='agreementId' {...register('aggrementOne')} />
            <label htmlFor='agreementId' />
            <span>I agree to the User Agreement & confirm <br /> I am at least 18 years old</span>
          </div>
          {errors && errors.aggrementOne && (
            <ErrorMessage
              className='text-danger error-msg login-input small'
              message={errors.aggrementOne.message}
            />
          )}
        </div>
        <div>
          <div className='register-checkbox-design'>
            <input type='checkbox' name='aggrementTwo' id='agreementIdd' {...register('aggrementTwo')} />
            <label htmlFor='agreementIdd' />
            <span>I agree to receive marketing promotions <br /> from the website</span>
          </div>
          {errors && errors.aggrementTwo && (
            <ErrorMessage
              className='text-danger error-msg login-input small'
              message={errors.aggrementTwo.message}
            />
          )}
        </div>
        <div className='col-sm-12'>
          <div className='btn-box mt-4 signUp-btn-wrap'>
            <button
              type='submit'
              className='btn secondary-btn-color w-100'
              disabled={loading}
            >
              {loading
                ? (
                  <Loader component={LOADER.BUTTON} />
                  )
                : (
                    t('signUp.createNewAccount')
                  )}
            </button>
          </div>
        </div>
        <div className='col-sm-12'>
          <p className='pera-text mb-2 mt-4'>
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
          <p className='pera-text pera-text2 mb-0'>
            <span className='mx-1 fw-light'>
              {t('signUp.loginDescription')}
            </span>
            <button type='button' className='btn text-btn fw-light' onClick={handleRedirectToTnC}>
              {t('signUp.privacyPolicyBtn')} <br />
            </button>
            <span className='mx-1 fw-light'>{t('signUp.and')}</span>
            <button type='button' className='btn text-btn fw-light' onClick={handleRedirectToTnC}>
              {t('signUp.termsBtn')}
            </button>
            <span className='mx-1 fw-light'>{t('signUp.apply')}</span>
          </p>
        </div>
      </div>
    </form>
  )
}

export default RegisterPopupContent

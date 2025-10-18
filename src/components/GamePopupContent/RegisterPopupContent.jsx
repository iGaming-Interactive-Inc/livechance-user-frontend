import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { yupResolver } from '@hookform/resolvers/yup'
import { useCallback, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import * as yup from 'yup'
import { DownArrowIcon, UpIcon } from '../../icons'
import { LOADER } from '../../utils/constants'
import ErrorMessage from '../ErrorMessage'
import Loader from '../Loader'
import { getReferralCode } from '../../utils/common-services/cookie.services'

const RegisterPopupContent = ({ handleRegisterSubmit, loading, handleRedirectToTnC }) => {
  const { t } = useTranslation('home')
  const [showPassword, setShowPassword] = useState(false)

  const [openPromo, setOpenPromo] = useState(false)

  // const handleShowPassword = () => setShowPassword(prev => !prev);

  const getIcon = (isValid) =>
    isValid ? '/assets/images/pwd-check.svg' : '/assets/images/pwd-uncheck.svg'

  const [validation, setValidation] = useState({
    minLength: false,
    hasNumber: false,
    hasSpecialChar: false,
    hasUppercase: false
  })
  // const passwordChecks = {
  //   minLength: password.length >= 8,
  //   hasNumber: /\d/.test(password),
  //   hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  //   hasUpperCase: /[A-Z]/.test(password)
  // }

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
      .matches(/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i, t('signUp.errors.email.pattern')),
    password: yup
      .string()
      .required(`${t('signUp.errors.password.required')}`)
      .min(8, `${t('signUp.errors.password.pattern')}`)
      .max(16, `${t('signUp.errors.password.pattern')}`)
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        t('signUp.errors.password.pattern')
      ),
    confirmPassword: yup
      .string()
      .oneOf([yup.ref('password'), null], `${t('signUp.errors.confirmPassword.match')}`)
      .required(`${t('signUp.errors.confirmPassword.required')}`),
    referralCode: yup
      .string()
      .min(4, `${t('signUp.errors.userName.minLength')}`)
      .max(20, `${t('signUp.errors.userName.maxLength')}`),
    agreementOne: yup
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
    resetField,
    setValue,
    setError
  } = useForm({
    // defaultValues: { countryCode: 'US' },
    resolver: yupResolver(schema),
    mode: 'all'
  })

  useEffect(() => {
    if (getReferralCode()) {
      setValue('referrerCode', getReferralCode() || null)
      setOpenPromo(true)
      // console.log('referral code set from cookie', getReferralCode());
    }
  }, [getReferralCode()])

  const showCodeField = watch('showCode')
  const checkPasswordField = watch('password')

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
    handleRegisterSubmit(data, reset, { setError, setOpenPromo })
  }

  useEffect(() => {
    const validate = {
      minLength: checkPasswordField?.length >= 8,
      hasNumber: /\d/.test(checkPasswordField),
      hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(checkPasswordField),
      hasUppercase: /[A-Z]/.test(checkPasswordField)
    }

    setValidation(validate)
  }, [checkPasswordField])

  return (
    <form onSubmit={handleSubmit((data) => {
      handleRegister(data)
    })}
    >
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
            <div className=' position-absolute pwd-info'>
              <ul className='p-0 m-0 list-unstyled'>
                <li className='d-flex gap-2 align-items-center'>
                  {/* <img src='/assets/images/pwd-uncheck.svg' alt='pwd-uncheck' /> */}
                  <img src={getIcon(validation.minLength)} alt='pwd-uncheck' />
                  Minimum length (8)
                </li>
                <li className='d-flex gap-2 align-items-center'>
                  {/* <img src='/assets/images/pwd-check.svg' alt='pwd-check' /> */}
                  <img src={getIcon(validation.hasNumber)} alt='pwd-check' />
                  1 number
                </li>
                <li className='d-flex gap-2 align-items-center'>
                  {/* <img src='/assets/images/pwd-check.svg' alt='pwd-check' /> */}
                  <img src={getIcon(validation.hasSpecialChar)} alt='pwd-check' />
                  1 special character
                </li>
                <li className='d-flex gap-2 align-items-center'>
                  {/* <img src='/assets/images/pwd-check.svg' alt='pwd-check' /> */}
                  <img src={getIcon(validation.hasUppercase)} alt='pwd-check' />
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
                name='confirmPassword'
                placeholder='Choose your password'
                {...register('confirmPassword')}
              />
              <span className='addon addon-right cursor-pointer'>
                <button type='button' className='input-btn' onClick={handleShowPassword}>
                  {showPassword ? <FontAwesomeIcon icon={faEyeSlash} /> : <FontAwesomeIcon icon={faEye} />}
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
          <div className='mb-3 promo-code'>
            <div className='d-flex justify-content-between align-items-center' onClick={() => setOpenPromo(prev => !prev)}>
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
            <input type='checkbox' name='agreementOne' id='agreementId' {...register('agreementOne')} />
            <label htmlFor='agreementId' />
            I agree to the User Agreement & confirm I am at least 18 years old
          </div>
          {errors && errors.agreementOne && (
            <ErrorMessage
              className='text-danger error-msg login-input small'
              message={errors.agreementOne.message}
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

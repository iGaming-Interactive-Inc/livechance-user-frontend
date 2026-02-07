import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { DownArrowIcon, UpIcon } from '../../icons'
import { LOADER } from '../../utils/constants'
import ErrorMessage from '../ErrorMessage'
import Loader from '../Loader'
import { getReferralCode } from '../../utils/common-services/cookie.services'
import TermsOfServiceModal from '../LegalPopups/TermsOfServiceModal'
import PrivacyPolicyModal from '../LegalPopups/PrivacyPolicyModal'

const RegisterPopupContent = ({ handleRegisterSubmit, loading, handleRedirectToTnC, handleSwitchToLogin, formMethods }) => {
  const { t } = useTranslation('home')
  const [showPassword, setShowPassword] = useState(false)

  const [openPromo, setOpenPromo] = useState(false)

  const [legalModal, setLegalModal] = useState({ open: false, type: null })

  const openLegal = (type) => setLegalModal({ open: true, type })
  const closeLegal = () => setLegalModal({ open: false, type: null })

  // const handleShowPassword = () => setShowPassword(prev => !prev);

  const getIcon = (isValid) =>
    isValid ? '/assets/images/pwd-check.svg' : '/assets/images/pwd-uncheck.svg'

  const [validation, setValidation] = useState({
    minLength: false,
    hasNumber: false,
    hasSpecialChar: false,
    hasUppercase: false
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
  } = formMethods

  useEffect(() => {
    if (getReferralCode()) {
      setValue('referrerCode', getReferralCode() || null)
      setOpenPromo(true)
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
            {
            errors.password && (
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
            )
            }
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
            <p className='mb-0'>I have read and agree to the <a className='cursor-pointer' onClick={() => openLegal('terms')}>Terms of Service</a></p>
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
              onClick={handleSwitchToLogin}
            >
              {t('signUp.loginBtn')}
            </button>
          </p>
          {/* <p className='auth-bottom mb-0'> */}
          {/*  LiveChance is protected by hCaptcha. */}
          {/* </p> */}
          <p className='auth-bottom mb-0'>
            <a className='text-decoration-underline cursor-pointer' onClick={() => openLegal('privacy')}>Privacy Policy</a> and <a className='text-decoration-underline cursor-pointer' onClick={() => openLegal('terms')}>Terms of Service</a> apply.
          </p>
        </div>
      </div>
      <TermsOfServiceModal
        show={legalModal.open && legalModal.type === 'terms'}
        onClose={closeLegal}
      />
      <PrivacyPolicyModal
        show={legalModal.open && legalModal.type === 'privacy'}
        onClose={closeLegal}
      />
    </form>
  )
}

export default RegisterPopupContent

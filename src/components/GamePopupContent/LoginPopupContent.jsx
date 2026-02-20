import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { yupResolver } from '@hookform/resolvers/yup'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import * as yup from 'yup'
import { LOADER } from '../../utils/constants'
// import { checkIfLocationInGeoFence } from '../../utils/radar-functions/radarGeoFencing'
import ErrorMessage from '../ErrorMessage'
import Loader from '../Loader'
import TermsOfServiceModal from '../LegalPopups/TermsOfServiceModal'
import PrivacyPolicyModal from '../LegalPopups/PrivacyPolicyModal'

import { useToast } from '../CustomAddToast'
import { setLoader, setRegionRestricted } from '../../redux-store/redux-slices/Users/user'
import { useDispatch, useSelector } from 'react-redux'
import { checkFraudVerification } from '../../utils/radar-functions/radarGeoFencing'

const LoginPopupContent = ({ id, handleLoginSubmit, handleRedirectToTnC, handleSwitchToRegister }) => {
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const { t } = useTranslation('home')

  const { loading } = useSelector(state => state.user)
  const { signInLoading } = useSelector(state => state.authSlice)

  const userNameOrEmailRef = useRef(null) // Create a ref for the input field
  const [showPassword, setShowPassword] = useState(false)

  const [legalModal, setLegalModal] = useState({ open: false, type: null })

  const openLegal = (type) => setLegalModal({ open: true, type })
  const closeLegal = () => setLegalModal({ open: false, type: null })

  const loginValidationSchema = yup.object().shape({
    userNameOrEmail: yup
      .string()
      .required(`${t('signin.errors.userName.required')}`),
    password: yup
      .string()
      .required(`${t('signin.errors.password.required')}`)
      .min(8, `${t('signin.errors.password.minLength')}`)
    // .max(16, `${t('signin.errors.password.maxLength')}`)
  })

  const {
    handleSubmit,
    register,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(loginValidationSchema),
    mode: 'all'
  })

  useEffect(() => {
    if (userNameOrEmailRef.current) {
      userNameOrEmailRef.current.focus() // Set focus on the input field
    }
  }, [userNameOrEmailRef.current])

  useEffect(() => {
    const modalElement = document.getElementById(id)
    const modalHideHandler = () => {
      reset() // Reset the form state when the modal is hidden
    }

    modalElement.addEventListener('hide.bs.modal', modalHideHandler)

    return () => {
      modalElement.removeEventListener('hide.bs.modal', modalHideHandler)
    }
  }, [reset])

  const handleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev)
  }, [showPassword, setShowPassword])

  useEffect(() => {
    // Listen for autofill events and update form values
    const inputs = document.querySelectorAll('input')

    inputs.forEach((input) => {
      input.addEventListener('input', () => {
        setValue(input.name, input.value, {
          shouldValidate: true, // Re-validate the field
          shouldDirty: true // Mark the field as dirty
        })
      })
    })

    // Cleanup listeners on unmount
    return () => {
      inputs.forEach((input) =>
        input.removeEventListener('input', () => { })
      )
    }
  }, [setValue])

  const handleLocationCheckBeforeLogin = async (formData) => {
    dispatch(setLoader(true))
    console.log('Username:', formData.userNameOrEmail)
    try {
      const isAllowed = await checkFraudVerification(formData.userNameOrEmail)
      console.log('✌️isAllowed --->', isAllowed?.passed)
      if (!isAllowed?.passed) {
        dispatch(setRegionRestricted(true))
        return
      }

      // If location is allowed, proceed to submit
      handleLoginSubmit(formData)
    } catch (error) {
      console.error('Error during location check:', error)
      addToast({ message: 'Unable to verify your location. Try again later.', appearance: 'error' })
    }
  }
  return (
    // <form onSubmit={handleSubmit(handleLoginSubmit)}>
    <form onSubmit={handleSubmit(handleLocationCheckBeforeLogin)}>
      <div className='row justify-content-center' onClick={(e) => e.stopPropagation()}>
        <div className='disabled'>
          <div className='col-sm-12'>
            <div className='mb-12'>
              <label className='form-label'>
                {t('signin.username')} <span className='text-danger'>*</span>
              </label>
              <div className='input-group'>
                <input
                  ref={userNameOrEmailRef}
                  type='text'
                  className='form-control'
                  name='userNameOrEmail'
                  maxLength={50}
                  autoComplete='off'
                  placeholder='Enter your email or username'
                  {...register('userNameOrEmail')}
                />
              </div>
              {errors && errors.userNameOrEmail && (
                <ErrorMessage
                  className='text-danger error-msg login-input small'
                  message={errors.userNameOrEmail.message}
                />
              )}
            </div>
          </div>
          <div className='col-sm-12'>
            <div className='mb-24'>
              <label className='form-label'>
                {t('signin.password')} <span className='text-danger'>*</span>
              </label>
              <div className='input-group'>
                <input
                  id='login-password'
                  type={showPassword ? 'text' : 'password'}
                  className='form-control pe-5'
                  name='password'
                  // maxLength={50}
                  autoComplete='off'
                  placeholder='Enter your password'
                  {...register('password')}
                />
                <span className='addon addon-right cursor-pointer'>
                  <button
                    type='button'
                    className='input-btn'
                    onClick={handleShowPassword}
                  >
                    {showPassword
                      ? (
                        <FontAwesomeIcon icon={faEyeSlash} />
                        )
                      : (
                        <FontAwesomeIcon icon={faEye} />
                        )}
                  </button>
                </span>
              </div>
              {errors && errors.password && (
                <ErrorMessage
                  className='text-danger error-msg login-input'
                  message={errors.password.message}
                />
              )}
            </div>
          </div>
          <div className='col-sm-12'>
            <div className='btn-box mt-2'>
              <button
                type='submit'
                className='w-100 common-btn'
                disabled={loading || signInLoading}
              >
                {loading
                  ? (
                    <Loader component={LOADER.BUTTON} />
                    )
                  : (
                      t('signin.loginBtn')
                    )}
              </button>
            </div>
          </div>
        </div>
        {/* <div className='col-sm-12'>
          <div className='text-center forgot-btn-wrap'>
            <button
              type='button'
              className='btn text-btn m-auto'
              data-bs-target='#forgotPasswordModal'
              data-bs-toggle='modal'
              data-bs-dismiss='modal'
            >
              {t('signin.forgetPassword')}
            </button>
          </div>
        </div> */}
        <div className='col-sm-12'>
          <p className='pera-text mb-0'>
            <span className='mx-1'>{t('signin.doNotHaveAccount')}</span>
            <button
              type='button'
              className='btn text-btn'
              onClick={handleSwitchToRegister}
            >
              {t('signin.createAccount')}
            </button>
          </p>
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

export default LoginPopupContent

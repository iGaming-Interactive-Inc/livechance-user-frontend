import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import 'react-phone-input-2/lib/style.css'
import { useDispatch, useSelector } from 'react-redux'
import { useToast } from '../../../components/CustomAddToast'
import ErrorMessage from '../../../components/ErrorMessage'
import { setLoader } from '../../../redux-store/redux-slices/Users/user'
import { updatePassword } from '../../../redux-store/redux/thunk/Auth/Auth'

const ChangePasswordSection = () => {
  const { t } = useTranslation('profile')
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const { loading } = useSelector((state) => state.user)
  const [oldPassword, setOldPassword] = useState(false)
  const [newPassword, setnewPassword] = useState(false)
  const [confirmNewPassword, setConfirmNewPassword] = useState(false)

  // Change password form
  const {
    handleSubmit: handlePasswordSubmit, register: passwordRegister, formState: { errors: passwordError }, reset: resetChangepassword, setError
  } = useForm({
    mode: 'all'
  })

  const handlePasswordChange = async (passwordData) => {
    const { changePasswordNew, changePasswordOld, confirmPassword } = passwordData
    if (changePasswordNew === changePasswordOld) {
      return setError('changePasswordNew', {
        type: 'manual',
        message: t('profile.errors.changePasswordNew.passwordMatched')
      })
    }

    if (changePasswordNew !== confirmPassword) {
      return setError('confirmPassword', {
        type: 'manual',
        message: t('profile.errors.changePasswordNew.passwordNotMatched')
      })
    }

    try {
      dispatch(setLoader(true))
      dispatch(updatePassword({ newPassword: passwordData.changePasswordNew, oldPassword: passwordData.changePasswordOld, addToast }))
      // await changePassword({ variables: { newPassword: passwordData.changePasswordNew, oldPassword: passwordData.changePasswordOld } })
      // addToast({message: t('profile.messages.changePassword'), appearance: 'success' })
      resetChangepassword()
    } catch (e) {
      addToast({ message: e.message, appearance: 'error' })
    }
  }
  return (
    <div className='profile-details-card'>

      <img src='/assets/images/stock-images/my-profile-bg-details-top.png' className='img-fluid mx-auto d-block bg-top' alt='My Profile Details BG' />
      <img src='/assets/images/stock-images/my-profile-bg-details-center.png' className='img-fluid mx-auto d-block bg-center' alt='My Profile Details BG' />
      <img src='/assets/images/stock-images/my-profile-bg-details-bottom.png' className='img-fluid mx-auto d-block bg-bottom' alt='My Profile Details BG' />

      <div className='content-box'>
        <div className='upper-details-box'>
          <div className='basic-details-box'>
            <h1 className='section-title'>{t('profile.password')}</h1>
            <form onSubmit={handlePasswordSubmit(handlePasswordChange)}>
              <div className='row justify-content-center'>
                <div className='col-lg-6 col-sm-8'>
                  <div className='col-sm-12 mb-3'>
                    <div className='input-group btnAfter'>
                      <input
                        type={oldPassword ? 'text' : 'password'}
                        placeholder={t('profile.password')}
                        className='form-control'
                        id='changePasswordOld'
                        name='changePasswordOld'
                        maxLength={50}
                        {...passwordRegister('changePasswordOld', {
                          required: {
                            value: true,
                            message: t('profile.errors.changePasswordOld.required')
                          },
                          pattern: {
                            value: /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#\\$%\\^&\\*])/,
                            message: t('profile.errors.changePasswordOld.pattern')
                          },
                          minLength: {
                            value: 8,
                            message: t('profile.errors.changePasswordOld.minLength')
                          },
                          maxLength: {
                            value: 16,
                            message: t('profile.errors.changePasswordOld.maxLength')
                          }
                        })} aria-describedby='button-addon1'
                      />
                      <button type='button' className='showPassBtn' id='button-addon1' onClick={() => { setOldPassword(!oldPassword) }}>{oldPassword
                        ? <i
                            className='fa fa-eye-slash'
                            aria-hidden='true'
                          />
                        : <i
                            className='fa fa-eye'
                            aria-hidden='true'
                          />}
                      </button>

                    </div>
                    {passwordError && passwordError.changePasswordOld && (
                      <ErrorMessage className='color-red error-msg d-block' message={passwordError.changePasswordOld.message} />
                    )}
                  </div>
                  <div className='col-sm-12 mb-3'>
                    <div className='input-group btnAfter'>
                      <input
                        type={newPassword ? 'text' : 'password'}
                        className='form-control'
                        placeholder={t('profile.newPassword')}
                        id='changePasswordNew'
                        name='changePasswordNew'
                        maxLength={50}
                        {...passwordRegister('changePasswordNew', {
                          required: {
                            value: true,
                            message: t('profile.errors.changePasswordNew.required')
                          },
                          pattern: {
                            value: /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#\\$%\\^&\\*])/,
                            message: t('profile.errors.changePasswordNew.pattern')
                          },
                          minLength: {
                            value: 8,
                            message: t('profile.errors.changePasswordNew.minLength')
                          },
                          maxLength: {
                            value: 16,
                            message: t('profile.errors.changePasswordNew.maxLength')
                          }
                        })} aria-describedby='button-addon1'
                      />

                      <button type='button' className='showPassBtn' onClick={() => setnewPassword(!newPassword)} id='button-addon1'>{newPassword
                        ? <i
                            className='fa fa-eye-slash'
                            aria-hidden='true'
                          />
                        : <i
                            className='fa fa-eye'
                            aria-hidden='true'
                          />}
                      </button>

                    </div>  {passwordError && passwordError.changePasswordNew && (
                      <ErrorMessage className='color-red error-msg d-block' message={passwordError.changePasswordNew.message} />
                    )}

                  </div>
                  <div className='col-sm-12 mb-3'>
                    <div className='input-group btnAfter'>
                      <input
                        type={confirmNewPassword ? 'text' : 'password'}
                        className='form-control'
                        id='confirmPassword'
                        name='confirmPassword'
                        maxLength={50}
                        {...passwordRegister('confirmPassword', {
                          required: {
                            value: true,
                            message: t('profile.errors.changePasswordNew.requiredConfirmPass')
                          }
                        })}
                        placeholder={t('profile.confirmPassword')}
                        aria-describedby='button-addon1'
                      />
                      <button type='button' className='showPassBtn' onClick={() => setConfirmNewPassword(!confirmNewPassword)} id='button-addon1'>{confirmNewPassword
                        ? <i
                            className='fa fa-eye-slash'
                            aria-hidden='true'
                          />
                        : <i
                            className='fa fa-eye'
                            aria-hidden='true'
                          />}
                      </button>

                    </div>
                    {passwordError && passwordError.confirmPassword && (
                      <ErrorMessage className='color-red error-msg d-block' message={passwordError.confirmPassword.message} />
                    )}
                  </div>
                  <div className='col-sm-12 mt-5 mb-3'>
                    <button className='btn mainBtn w-100' type='submit' disabled={loading}>
                      {t('profileSideNavigator.ChangePassword')}
                    </button>
                  </div>
                </div>
              </div>
            </form>

          </div>
        </div>

      </div>
    </div>
  )
}

export default ChangePasswordSection

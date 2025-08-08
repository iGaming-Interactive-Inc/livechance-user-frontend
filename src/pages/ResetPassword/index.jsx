import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useHistory, useParams } from 'react-router-dom'

import { useDispatch, useSelector } from 'react-redux'
import { useToast } from '../../components/CustomAddToast'
import GamePopup from '../../components/GamePopup'
import ResetPasswordContent from '../../components/GamePopupContent/ResetPasswordContent'
import { setLoader } from '../../redux-store/redux-slices/Users/user'
import { VerifyPasswordToken } from '../../redux-store/redux/thunk/Auth/Auth'
import { ROUTE_PATHS } from '../../utils/constants'
import { closeBootStrapModal } from '../../utils/helper'

const resetPasswordModalId = 'resetPassword'

const ResetPassword = () => {
  const { t } = useTranslation('forgetPassword')
  const { userId, resetToken } = useParams()
  const { addToast } = useToast()
  const history = useHistory()
  const { loading } = useSelector(state => state.user)

  const dispatch = useDispatch()

  const onResetPasswordSuccess = () => {
    closeBootStrapModal(`#${resetPasswordModalId}`)
    history.push(ROUTE_PATHS.HOME)
  }

  const handleResetSubmit = async passwordDetails => {
    const { password } = passwordDetails
    if (userId && resetToken) {
      dispatch(setLoader(true))
      const params = { id: userId, token: resetToken, password: password }
      dispatch(VerifyPasswordToken({ params, addToast, onResetPasswordSuccess }))
    } else {
      addToast({ message: t('resetPassword.wentWrong'), appearance: 'error' })
    }
  }

  useEffect(() => {
    if (userId && resetToken) $(`#${resetPasswordModalId}`)?.modal('show')
  }, [userId, resetToken])

  return (
    <GamePopup id={resetPasswordModalId} title={t('resetPassword.title')}>
      <ResetPasswordContent handleResetPasswordSubmit={handleResetSubmit} history={history} id={resetPasswordModalId} loading={loading} />
    </GamePopup>
    // <div className='container-fluid bg-container'>
    //   {/* {loading && (
    //     <Loader />
    //   )} */}
    //   <div className='auth-wrap' style={{ width: '50%', margin: 'auto' }}>
    //     <div className='auth-card'>
    //       <div className='auth-heading'>
    //         <h3>{t('resetPassword.title')}</h3>
    //       </div>
    //       <form onSubmit={handleSubmit(handleResetSubmit)}>
    //         <div className='form-group'>
    //           <label htmlFor='user_name'>
    //             {t('resetPassword.newPassword.title')}
    //           </label>
    //           <div className='input-group btnAfter'>

  //             <input
  //               type={newPassword ? 'text' : 'password'}
  //               placeholder='Password e.g. abc@123456'
  //               className='form-control'
  //               aria-describedby=''
  //               id='password'
  //               name='password'
  //               autoComplete='off'
  //               {...register('password')}
  //               maxLength={50}
  //               minLength={8}
  //             />
  //             <button type='button' className='showPassBtn' onClick={() => setnewPassword(!newPassword)} id='button-addon1'>{newPassword
  //               ? <i
  //                 className='fa fa-eye-slash'
  //                 aria-hidden='true'
  //               />
  //               : <i
  //                 className='fa fa-eye'
  //                 aria-hidden='true'
  //               />}
  //             </button>
  //           </div>
  //           {errors && errors.password && (
  //             <ErrorMessage
  //               className='color-red error-msg'
  //               message={errors.password.message}
  //             />
  //           )}
  //         </div>
  //         <div className='form-group'>
  //           <label htmlFor='pwd'>
  //             {t('resetPassword.confirmPassword.title')}
  //           </label>
  //           <div className='input-group btnAfter'>

  //             <input
  //               type={confirmNewPassword ? 'text' : 'password'}
  //               placeholder='e.g. abc@123456'
  //               className='form-control'
  //               aria-describedby=''
  //               id='confirmPassword'
  //               name='confirmPassword'
  //               autoComplete='off'
  //               {...register('confirmPassword')}
  //               maxLength={50}
  //               minLength={8}
  //             />
  //             <button type='button' className='showPassBtn' onClick={() => setConfirmNewPassword(!confirmNewPassword)} id='button-addon1'>{confirmNewPassword
  //               ? <i
  //                 className='fa fa-eye-slash'
  //                 aria-hidden='true'
  //               />
  //               : <i
  //                 className='fa fa-eye'
  //                 aria-hidden='true'
  //               />}
  //             </button>
  //           </div>

  //           {errors && errors.confirmPassword && (
  //             <ErrorMessage
  //               className='color-red error-msg'
  //               message={errors.confirmPassword.message}
  //             />
  //           )}
  //         </div>
  //         <button type='submit' className='btn btn-primary w-100 my-3'>
  //           {t('resetPassword.resetBtn')}
  //         </button>
  //       </form>
  //     </div>
  //   </div>
  // </div>
  )
}

export default ResetPassword

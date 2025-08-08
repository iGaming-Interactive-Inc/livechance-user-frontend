import { useTranslation } from 'react-i18next'

import { useDispatch, useSelector } from 'react-redux'
import { useToast } from '../../components/CustomAddToast'
import GamePopup from '../../components/GamePopup'
import ForgetPasswordContent from '../../components/GamePopupContent/ForgetPasswordContent'
import { forgetPassword } from '../../redux-store/redux/thunk/Auth/Auth'
import { closeBootStrapModal } from '../../utils/helper'

const ForgetPassword = () => {
  const { t } = useTranslation('forgetPassword')

  const { addToast } = useToast()
  const { loading } = useSelector(state => state.user)

  const dispatch = useDispatch()

  const onForgetPasswordSuccess = () => {
    closeBootStrapModal('#forgotPasswordModal')
  }

  const handleForgetPasswordSubmit = async ForgetPasswordDetails => {
    const { userNameOrEmail } = ForgetPasswordDetails
    if (userNameOrEmail) {
      dispatch(forgetPassword({ userNameOrEmail, addToast, onForgetPasswordSuccess }))
    } else {
      addToast({ message: t('resetPassword.wentWrong'), appearance: 'error' })
    }
  }

  return (
    <GamePopup id='forgotPasswordModal' title={t('forgetPassTitle')}>
      <ForgetPasswordContent handleForgetPasswordSubmit={handleForgetPasswordSubmit} loading={loading} id='forgotPasswordModal' />
    </GamePopup>
  )
}

export default ForgetPassword

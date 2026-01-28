import { yupResolver } from '@hookform/resolvers/yup'
import { useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import * as yup from 'yup'

import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { useLocation } from 'react-use'
import { useToast } from '../../components/CustomAddToast'
import GamePopup from '../../components/GamePopup'
import RegisterPopupContent from '../../components/GamePopupContent/RegisterPopupContent'
import { setLoader } from '../../redux-store/redux-slices/Users/user'
import { userSignUp } from '../../redux-store/redux/thunk/Auth/Auth'
import { closeBootStrapModal } from '../../utils/helper'
import './register.scss'

const Register = ({ setShowPopup, showsignUpPopup, handlesignUpPopClose, handleSwitchToLogin }) => {
  const { t } = useTranslation('home')
  const dispatch = useDispatch()
  const history = useHistory()
  const { search } = useLocation()
  const affiliateCode = new URLSearchParams(search).get('affiliateCode')
  const { loading } = useSelector(state => state.user)
  const { siteInfo } = useSelector(state => state.gameSetting)

  const { addToast } = useToast()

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
    referrerCode: yup
      .string()
      .min(4, `${t('signUp.errors.userName.minLength')}`)
      .max(20, `${t('signUp.errors.userName.maxLength')}`),
    agreementOne: yup
      .bool()
      .oneOf([true], 'Please accept.')
      .required('Please accept.')
  })

  const formMethods = useForm({
    resolver: yupResolver(schema),
    mode: 'all'
  })

  const { reset, getValues } = formMethods

  const handlesignUpPopCloseWithReset = useCallback(() => {
    const referrerCode = getValues('referrerCode')
    reset({ referrerCode })
    handlesignUpPopClose()
  }, [reset, getValues, handlesignUpPopClose])

  const handleRegisterSubmit = useCallback(async (userDetails, reset, ctx = {}) => {
    if (affiliateCode) {
      userDetails.affiliatedBy = affiliateCode
    }
    try {
      const { setError, setOpenPromo } = ctx
      dispatch(setLoader(true))
      dispatch(
        userSignUp({
          userDetails,
          addToast,
          setShowPopup,
          reset,
          history,
          setError,
          setOpenPromo
        })
      )
    } catch (e) {
      console.log('❌error --->', e)
      addToast({ message: e.message, appearance: 'error' })
    }
  }, [affiliateCode, addToast])

  const handleRedirectToTnC = useCallback(() => {
    const info = siteInfo?.find(info => info?.slug === 'terms-condition')
    if (info) {
      closeBootStrapModal('#registerModal')
      history.push(`/site-info/${info?.slug}`)
    }
  }, [siteInfo])

  return (
    <>
      <GamePopup
        id='registerModal'
        title='Create an account'
        className={`auth-modal-form ${showsignUpPopup ? 'show d-block' : ''}`}
        handleClose={handlesignUpPopCloseWithReset}
        handleCloseModal={handlesignUpPopCloseWithReset}
        modalContentClass='register-modal'
      >
        <RegisterPopupContent
          handleRegisterSubmit={handleRegisterSubmit}
          loading={loading}
          handleRedirectToTnC={handleRedirectToTnC}
          handlesignUpPopClose={handlesignUpPopCloseWithReset}
          handleSwitchToLogin={handleSwitchToLogin}
          formMethods={formMethods}
        />
      </GamePopup>
    </>
  )
}

export default Register

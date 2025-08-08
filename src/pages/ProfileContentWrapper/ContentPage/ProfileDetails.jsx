import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import PhoneInput from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css'
import { useDispatch } from 'react-redux'
import { useToast } from '../../../components/CustomAddToast'
import ErrorMessage from '../../../components/ErrorMessage'
import { moment } from '../../../config/moment'
import {
  deactivateFirstTime2faAuthentication,
  generateQRCode,
  updatePhone,
  updateUserInformation
} from '../../../redux-store/redux/thunk/Users/User'

const ProfileDetails = ({ user, setShowPopup, setShowQrCodePopup }) => {
  const { t } = useTranslation('profile')
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const [showDOB, setShowDOB] = useState(false)

  const [phoneNumber, setPhoneNumber] = useState(null)
  const [countryCode, setCountryCode] = useState(null)

  // Profile edit form
  const {
    handleSubmit,
    register,
    formState: { errors }
  } = useForm({
    mode: 'all'
  })

  const handleRegisterSubmit = async userDetails => {
    let params = {}

    // This is to add only changed field to Params
    Object.keys(userDetails).map(attr => {
      if (userDetails[attr] && !(userDetails[attr] === user[attr])) {
        let value = userDetails[attr]
        if (attr === 'dateOfBirth' && value !== undefined) {
          value = new Date(userDetails?.dateOfBirth).toISOString()
        }
        params = {
          ...params,
          [attr]: value
        }
      }
      return null
    })

    // Check if Fields are changed or not, Second half checks DOB changed are not dates holds data if onces changed
    if (
      Object.keys(params).length > 1 ||
      (Object.keys(params).length > 0 &&
        !(
          user?.dateOfBirth &&
          new Date(parseInt(user.dateOfBirth)).toISOString() ===
          params?.dateOfBirth
        )) ||
      phoneNumber?.length > 0
    ) {
      dispatch(updateUserInformation({ params, addToast }))

      if (
        (user.phone !== phoneNumber || user.countryCode !== countryCode) &&
        phoneNumber?.length > 0
      ) {
        try {
          dispatch(
            updatePhone(
              {
                countryCode: countryCode.dialCode,
                newPhone: phoneNumber
                  ?.toString()
                  ?.slice(countryCode.dialCode?.length),
                phoneCode: countryCode.dialCode
              },
              addToast
            )
          )
        } catch (e) {
          return addToast({ message: e.message, appearance: 'error' })
        }
      }
    } else {
      addToast({ message: t('profile.noNewChanges'), appearance: 'error' })
    }
  }

  const handlePhoneChange = (value, country) => {
    setPhoneNumber(value)
    setCountryCode(country)
  }

  return (
    <div className='profile-details-card'>

      <img src='/assets/images/stock-images/my-profile-bg-details-top.png' className='img-fluid mx-auto d-block bg-top' alt='My Profile Details BG' />
      <img src='/assets/images/stock-images/my-profile-bg-details-center.png' className='img-fluid mx-auto d-block bg-center' alt='My Profile Details BG' />
      <img src='/assets/images/stock-images/my-profile-bg-details-bottom.png' className='img-fluid mx-auto d-block bg-bottom' alt='My Profile Details BG' />

      <div className='content-box'>
        <div className='upper-details-box'>
          <div className='basic-details-box'>
            <h1 className='section-title'>{t('profileSideNavigator.profile')}</h1>
            <div className='row justify-content-center'>
              <div className='col-lg-8 col-sm-10'>
                <div className='profile-img-box'>
                  <div className='img-box'>
                    <img
                      src={`${user?.profileImageUrl
                        ? user?.profileImageUrl
                        : '/img/UserDummy.jpeg'
                      }`}
                      className='img-fluid mx-auto d-block profile-img'
                      alt='Profile Img'
                    />
                  </div>
                  <button
                    className='btn mainBtn btn-sm'
                    onClick={() => setShowPopup(true)}
                  >
                    {t('profile.UploadProfile')}
                  </button>
                </div>
                {/* <div className="row"> */}
                <form
                  className='row'
                  onSubmit={handleSubmit(handleRegisterSubmit)}
                >
                  <div className='col-sm-6 mb-3'>
                    <label className='form-label small mb-1'>
                      {t('profile.fName')}
                    </label>
                    <div className='input-group btnAfter'>
                      <input
                        type='text'
                        className='form-control form-icon'
                        placeholder={t('profile.fName')}
                        id='firstName'
                        name='firstName'
                        aria-describedby='button-addon1'
                        maxLength={50}
                        defaultValue={user ? user?.firstName : ''}
                      // disabled={!changeDetail}
                        {...register('firstName', {
                          pattern: {
                            value:
                            /^([^0-9!@#\\$%\\^&\\*\\?.\\<>]*)$/i,
                            message: t(
                              'profile.errors.firstName.pattern'
                            )
                          },
                          minLength: {
                            value: 3,
                            message: t(
                              'profile.errors.firstName.minLength'
                            )
                          },
                          maxLength: {
                            value: 20,
                            message: t(
                              'profile.errors.firstName.maxLength'
                            )
                          }
                        })}
                      />

                      <button
                        type='button'
                        className='addonBtn'
                        id='button-addon1'
                      >
                        <img
                          src='/assets/images/svg/icon-edit.svg'
                          className='img-fluid'
                          alt='Edit  icon'
                        />
                      </button>
                    </div>
                    {errors && errors.firstName && (
                      <ErrorMessage
                        style={{ marginBottom: 0 }}
                        className='color-red error-msg'
                        message={errors.firstName.message}
                      />
                    )}
                  </div>

                  <div className='col-sm-6 mb-3'>
                    <label className='form-label small mb-1'>
                      {t('profile.lname')}
                    </label>
                    <div className='input-group btnAfter'>
                      <input
                        type='text'
                        className='form-control form-icon'
                        placeholder={t('profile.lname')}
                        id='firstName'
                        name='firstName'
                        aria-describedby='button-addon1'
                        maxLength={50}
                        defaultValue={user ? user?.lastName : ''}
                      // disabled={!changeDetail}
                        {...register('lastName', {
                          pattern: {
                            value:
                            /^([^0-9!@#\\$%\\^&\\*\\?.\\<>]*)$/i,
                            message: t(
                              'profile.errors.firstName.pattern'
                            )
                          },
                          minLength: {
                            value: 3,
                            message: t(
                              'profile.errors.lastName.minLength'
                            )
                          },
                          maxLength: {
                            value: 20,
                            message: t(
                              'profile.errors.lastName.maxLength'
                            )
                          }
                        })}
                      />

                      <button
                        type='button'
                        className='addonBtn'
                        id='button-addon1'
                      >
                        <img
                          src='/assets/images/svg/icon-edit.svg'
                          className='img-fluid'
                          alt='Edit  icon'
                        />
                      </button>
                    </div>
                    {errors && errors.lastName && (
                      <ErrorMessage
                        className='color-red error-msg'
                        style={{ marginBottom: 0 }}
                        message={errors.lastName.message}
                      />
                    )}
                  </div>
                  <div className='col-sm-6 mb-3'>
                    <label className='form-label small mb-1'>
                      {t('profile.userName')}
                    </label>
                    <div className='input-group btnAfter'>
                      <input
                        type='text'
                        placeholder={t('profile.userName')}
                        className='form-control'
                        id='userName'
                        name='userName'
                        aria-describedby=''
                        maxLength={50}
                        defaultValue={user ? user?.userName : ''}
                        disabled
                        {...register('userName', {
                          pattern: {
                            value:
                            /^([^0-9!@#\\$%\\^&\\*\\?.\\<>]*)$/i,
                            message: t(
                              'profile.errors.userName.pattern'
                            )
                          },
                          minLength: {
                            value: 3,
                            message: t(
                              'profile.errors.userName.minLength'
                            )
                          },
                          maxLength: {
                            value: 20,
                            message: t(
                              'profile.errors.userName.maxLength'
                            )
                          }
                        })}
                      />
                    </div>
                    {/* {errors && errors.userName && (
                      <ErrorMessage
                        className="color-red error-msg"
                        message={errors.userName.message}
                      />
                    )} */}
                  </div>

                  <div className='col-sm-6 mb-3'>
                    <label className='form-label small mb-1'>
                      {t('profile.dob')}
                    </label>
                    <div className='input-group btnAfter'>
                      <input
                        placeholder={t('profile.dob')}
                        aria-describedby='button-addon1'
                        type='date'
                        className={`form-control form-icon ${user?.dateOfBirth || showDOB
                          ? ''
                          : 'custom-palceholder'
                        }`}
                        id='dateOfBirth'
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
                        defaultValue={
                        user && user?.dateOfBirth
                          ? moment(
                              new Date(
                                (user.dateOfBirth)
                              )
                            ).format('YYYY-MM-DD')
                          : ''
                      }
                      // disabled={!changeDetail}
                        maxLength={50}
                        onClick={() => {
                          if (showDOB) setShowDOB(true)
                        }}
                        {...register('dateOfBirth', {})}
                      />
                      {/* <input type="text" className="form-control form-icon" placeholder="Date of Birth" aria-describedby="button-addon1"/> */}
                      <button
                        type='button'
                        className='addonBtn'
                        id='button-addon1'
                      >
                        <img
                          src='/assets/images/svg/icon-edit.svg'
                          className='img-fluid'
                          alt='Edit  icon'
                        />
                      </button>
                    </div>
                    {errors && errors.dob && (
                      <ErrorMessage
                        className='color-red error-msg'
                        message={errors.dob.message}
                      />
                    )}
                  </div>
                  <div className='col-sm-6 mb-3'>
                    <label className='form-label small mb-1'>
                      {t('profile.email')}
                    </label>
                    <div className='input-group btnAfter'>
                      <input
                        type='email'
                        placeholder='e.g. abc@gmail.com'
                        className='form-control form-icon'
                        id='email'
                        name='email'
                        aria-describedby=''
                        maxLength={50}
                      // disabled
                        defaultValue={user ? user.email : ''}
                        {...register('email', {})}
                      />
                      {errors && errors.email && (
                        <ErrorMessage
                          className='color-red error-msg'
                          message={errors.email.message}
                        />
                      )}
                      <button
                        type='button'
                        className='addonBtn'
                        id='button-addon1'
                      >
                        <img
                          src='/assets/images/svg/icon-edit.svg'
                          className='img-fluid'
                          alt='Edit  icon'
                        />
                      </button>
                    </div>
                  </div>
                  <div className='col-sm-6 mb-3'>
                    <label className='form-label small mb-1'>
                      {t('profile.phone')}
                    </label>
                    <div className='input-group btnAfter'>
                      <PhoneInput
                        inputProps={{
                          className: 'pl-5 form-control',
                          id: 'phoneNumber',
                          name: 'phoneNumber',
                          required: true,
                          maxLength: 20,
                          autoComplete: 'off'
                        // disabled: !changeDetail,
                        }}
                        inputStyle={{
                          background: 'red !important'
                        }}
                        countryCodeEditable={false}
                        country='in'
                        value={
                        user?.phone
                          ? `${user.phoneCode}${user.phone}`
                          : '91'
                      }
                        onChange={(value, country) =>
                          handlePhoneChange(value, country)}
                      />
                      <button
                        type='button'
                        className='addonBtn'
                        id='button-addon1'
                      >
                        <img
                          src='/assets/images/svg/icon-edit.svg'
                          className='img-fluid'
                          alt='Edit  icon'
                        />
                      </button>
                    </div>
                    {errors && errors.email && (
                      <ErrorMessage
                        className='color-red error-msg'
                        message={errors.phone.message}
                      />
                    )}
                  </div>

                  <div className='col-sm-6 mb-3'>
                    <div className='form-check'>
                      <input
                        type='checkbox'
                        className='form-check-input cursor-pointer'
                        id='customCheck'
                        checked={user?.twoFactorEnabled}
                        onChange={e => {
                          if (e.currentTarget.checked) {
                            dispatch(generateQRCode())
                            setShowQrCodePopup(true)
                          } else {
                            dispatch(
                              deactivateFirstTime2faAuthentication(
                                { addToast }
                              )
                            )
                          }
                        }}
                      />
                      <label
                        className='form-check-label'
                        htmlFor='customCheck'
                      >
                        {t('Two way Authentification')}
                      </label>
                    </div>
                  </div>
                  <div className='col-sm-12 my-3'>
                    <button className='btn mainBtn w-100' type='submit'>
                      {t('profile.save')}
                    </button>
                  </div>
                </form>
                {/* </div> */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileDetails

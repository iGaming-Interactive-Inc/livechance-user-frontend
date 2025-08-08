import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'

import { firstTime2faAuthentication } from '../../redux-store/redux/thunk/Users/User'
import { useToast } from '../../components/CustomAddToast'

const QrCode = ({ handleClose, qrCodeURl }) => {
  const [enterCode, setEnterCode] = useState(null)
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const { t } = useTranslation('profile')
  return (
    <>
      <div className='modal fade show' id='logInModal' aria-modal='true' role='dialog' style={{ display: 'block' }}>
        <div className='modal-dialog modal-lg'>
          <div className='modal-content'>
            <div className='modal-body'>
              <div className='content-box'>
                <button type='button' className='btn-close' data-bs-dismiss='modal' onClick={() => handleClose(false)} />
                <div className='row g-0'>
                  <div className='col-md-12'>
                    <div className='side-content-box'>
                      <h1 className='modal-title'>{t('profile.ScanQRCode')}</h1>
                      <form onSubmit={(e) => {
                        e.preventDefault()
                        const token = { userToken: Number(enterCode) }
                        dispatch(firstTime2faAuthentication({ token, addToast, handleClose }))
                      }}
                      >
                        <div className='row g-2'>
                          <div className='col-md-12 mb-3'>
                            <div className='qr-code-box'>
                              <img src={qrCodeURl} className='img-fluid qr-code' alt='QR Code' />
                            </div>
                          </div>
                          <div className='col-md-12 mb-3'>
                            <label className='form-label small mb-1'>{t('profile.EnterSecretCode')}</label>
                            <input
                              type='number'
                              className='form-control'
                              id='inputSecretCode'
                              aria-describedby=''
                              placeholder='e.g.123456'
                              maxLength='6'
                              value={enterCode}
                              onChange={(e) => {
                                if (e.currentTarget.value) {
                                  setEnterCode(e.currentTarget.value)
                                } else {
                                  setEnterCode(null)
                                }
                              }}
                            />
                          </div>
                          <div className='col-md-12 mb-3'>
                            <button className='btn mainBtn w-100' disabled={String(enterCode).length < 6}>{t('profile.submit')}</button>
                          </div>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default QrCode

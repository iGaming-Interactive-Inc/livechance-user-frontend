import { useState } from 'react'

import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { updateProfilePic } from '../../redux-store/redux/thunk/Users/User'
import { LOADER } from '../../utils/constants'
import { useToast } from '../CustomAddToast'
import ErrorMessage from '../ErrorMessage'
import Loader from '../Loader'

const format = ['png', 'jpeg', 'jpg']
const ProfilePicUpload = ({ handleClose }) => {
  const { loading } = useSelector(state => state.user)

  const [fileUrl, setFileUrl] = useState('')
  const [selectedFile, setSelectedFile] = useState('')
  const [error, setError] = useState('')
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const { t } = useTranslation('profile')

  const fileChangedHandler = event => {
    setError('')
    const currentFileSizeInKB =
      event.target.files[0] && event.target.files[0].size / 1000
    const currentFileFormat =
      event.target.files[0] && event.target.files[0].name.split('.')[1]
    if (currentFileSizeInKB <= 2048) {
      if (format.indexOf(currentFileFormat) > -1) {
        const [file] = event.target.files
        setSelectedFile(file)
        setFileUrl(URL.createObjectURL(event.target.files[0]))
      } else {
        setError('Use png, jpeg, jpg image format.')
      }
    } else {
      setError('Image size must be less than 2 mb. ')
    }
  }

  const uploadProfilePicHandler = async () => {
    if (!error.length) {
      if (selectedFile) {
        const data = {
          file: selectedFile
        }
        try {
          dispatch(updateProfilePic({ data, addToast, onCloseBtnClick }))
        } catch (e) {
          addToast({ message: e.message, appearance: 'error' })
        }
      } else {
        addToast({ message: 'Please select image.', appearance: 'error' })
      }
    }
  }

  const onCloseBtnClick = () => {
    setFileUrl('')
    setSelectedFile('')
    setError('')
    handleClose(false)
  }

  return (
    <div
      className='modal fade show'
      id='logInModal'
      aria-modal='true'
      role='dialog'
      style={{ display: 'block' }}
    >
      <div className='modal-dialog modal-lg'>
        <div className='modal-content'>
          <div className='modal-body'>

            <div className='content-box'>
              <button
                type='button'
                className='btn-close'
                data-bs-dismiss='modal'
                onClick={() => onCloseBtnClick()}
              />
              <div className='row g-0'>
                <div className='col-md-12'>
                  <div className='side-content-box'>
                    <h1 className='modal-title'>
                      {t('profile.profilePic.profilePicUpload')}
                    </h1>
                    <div className='modal-body'>
                      <div
                        style={{
                          height: '200px',
                          border: 'dotted 1px white',
                          borderRadius: '5px'
                        }}
                      >
                        <label
                          style={{
                            border: '1px solid #ccc',
                            width: '100px',
                            height: '100px',
                            margin: '10px',
                            padding: '10px',
                            cursor: 'pointer',
                            fontSize: '45px',
                            color: 'grey',
                            textAlign: 'center',
                            backgroundColor: 'rgba(0, 13, 33, 0.13)'
                          }}
                        >
                          +
                          <input
                            style={{ display: 'none' }}
                            type='file'
                            accept='image/*'
                            onChange={e => {
                              fileChangedHandler(e)
                            }}
                          />
                        </label>
                        {fileUrl && (
                          <>
                            <img
                              src={fileUrl}
                              style={{
                                width: '140px',
                                height: '140px',
                                border: 'solid 1px black',
                                marginBottom: '12px',
                                marginTop: '10px'
                              }}
                            />
                            <p className='preview-text'>Preview</p>
                          </>
                        )}
                      </div>
                      {!!error.length && (
                        <ErrorMessage
                          className='pt-2 color-red-global '
                          message={error}
                        />
                      )}
                      <div className='text-center py-3'>
                        <button
                          id='upload'
                          type='button'
                          className='btn btn-primary'
                          onClick={() => uploadProfilePicHandler()}
                        >
                          {loading
                            ? (
                              <Loader component={LOADER.BUTTON} />
                              )
                            : (
                                t('profile.UploadProfile')
                              )}

                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* {profilePicUpdateLoading && (
    //     <Loader />
    //   )} */}
    </div>

  )
}

export default ProfilePicUpload

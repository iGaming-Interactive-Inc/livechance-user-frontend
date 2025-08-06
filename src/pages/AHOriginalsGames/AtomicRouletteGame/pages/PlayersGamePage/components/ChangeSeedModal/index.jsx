import React, { useCallback, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setNewSeed } from '../../../../../redux-store/redux-slices/gameSetting'
import { generateServerSeed } from '../../../../../redux-store/redux/thunk/Users/User'
import { generateClientSeed } from '../../../../../../utils/common-functions'
import { openWarningToaster } from '../../../../../../utils/common-services/toaster.services'

export const ChangeSeedModal = () => {
  const { clientSeed, serverSeedHash } = useSelector(state => state.gameSetting)
  const [editClientSeed, setEditClientSeed] = useState(false)
  const [inputClientSeed, setInputClientSeed] = useState(clientSeed)
  const inputRef = useRef()
  const dispatch = useDispatch()

  const handleGenerateServerSeed = e => {
    dispatch(generateServerSeed())
  }

  const handleGenerateClientSeed = useCallback(() => {
    const newSeed = generateClientSeed()
    dispatch(setNewSeed(newSeed))
  }, [])

  const handleChangeClientSeed = e => {
    if (editClientSeed) {
      setInputClientSeed(e.target.value)
    }
  }

  return (
    <div
      className='modal fade show'
      id='changeSeedModal'
      tabIndex='-1'
      role='dialog'
      // aria-bs-labelledby='change'
      // aria-bs-hidden='true'
    >
      <div className='modal-dialog modal-dialog-centered modal-lg'>
        <div className='modal-content'>
          {/* <!-- MODAL BODY--> */}
          <div className='modal-body'>
            <div className='content-box p-lg-4'>
              <button
                type='button'
                className='btn-close'
                data-bs-dismiss='modal'
                // aria-bs-label='Close'
                target='_blank'
              />
              <div className='row g-0'>
                <div className='col-md-12'>
                  <div className='side-content-box'>
                    <h1 className='modal-title'>Change Seeds</h1>
                    <div className='table-box'>
                      <div className='table-responsive'>
                        <p className='px-lg-5 text-center'>
                          The server seed, client seed and nonce are the three
                          ingredients which generate the result of this game
                        </p>
                      </div>
                      <div className='row'>
                        <div className='col-lg-7 order-1 order-lg-0'>
                          <div className='form-group mb-3'>
                            <label className='mb-1'>Client Seed</label>
                            <input
                              type='text'
                              ref={inputRef}
                              contentEditable={editClientSeed}
                              value={editClientSeed ? inputClientSeed : clientSeed}
                              onChange={handleChangeClientSeed}
                              className='form-control'
                            />
                          </div>
                          <div className='form-group mb-3'>
                            <label className='mb-1'>Server Seed</label>
                            <input
                              disabled
                              type='text'
                              value={serverSeedHash || 'Loading...'}
                              onChange={() => {}}
                              className='form-control'
                            />
                          </div>
                          {/* <div className='form-group mb-3'>
                            <label className='mb-1'>Nonce</label>
                            <input
                              type='text'
                              value='Loading...'
                              onChange={() => {}}
                              className='form-control'
                            />
                          </div> */}
                        </div>
                        <div className='col-lg-5 mb-3 mb-lg-0 order-0 order-lg-1'>
                          <button
                            className='btn btn-success w-100 mb-3'
                            onClick={e => {
                              setEditClientSeed(prev => !prev)
                              if (editClientSeed) {
                                if (inputClientSeed) {
                                  e.target.focus()
                                  dispatch(setNewSeed(inputClientSeed))
                                  setInputClientSeed('')
                                } else {
                                  openWarningToaster({ message: 'Enter a valid client seed alphanumeric string' })
                                }
                              } else {
                                inputRef.current.focus()
                              }
                            }}
                          >
                            {editClientSeed ? 'Save' : 'Edit Client Seed'}
                          </button>
                          <button
                            className='btn btn-success w-100'
                            onClick={() => {
                              handleGenerateServerSeed()
                              handleGenerateClientSeed()
                            }}
                          >
                            Generate New Seeds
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
      </div>
    </div>
  )
}

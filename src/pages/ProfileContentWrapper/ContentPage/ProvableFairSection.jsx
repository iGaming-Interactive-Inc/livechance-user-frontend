import React, { useEffect } from 'react'
import './_ProvableFairSection.scss'
import IconCopyToClipBoard from '../../../components/MyProfileModal/ProfileModal/IconCopyToClipBoard'
import { useToast } from '../../../components/CustomAddToast'
import { copyToClipboard } from '../../../utils/helper'
import CommonPopup from '../../../components/CommonPopup'

const ProvableFairSection = ({
  serverSeed = '',
  roundSeed = '',
  roundSignature = '',
  nextSeed = '',
  onClickVerify = () => {},
  result,
  onClose = () => {},
  isHistorySection,
  lastBetNumber
}) => {
  const sections = ['Seeds', 'Verify']
  const { addToast } = useToast()
  const [selectedSection, setSelectedSection] = React.useState('Seeds')
  const [seedToVerify, setSeedToVerify] = React.useState('')

  useEffect(() => {
    if (!isHistorySection) {
      setSeedToVerify(roundSeed)
    } else {
      setSeedToVerify('')
    }
  }, [])

  const handleOnSeedCopy = (hash) => {
    const isSuccess = copyToClipboard(hash)

    if (!isSuccess) return addToast({ message: 'Error occurred whiled copying seed', appearance: 'error' })

    addToast({ message: 'Seed copied successfully', appearance: 'success' })
  }

  return (
    <CommonPopup
      modalCloseHandler={onClose}
      id='atomic-roulette-provable-fair-modal'
      modalBodyClasses='p-0'
      modalDialogClass='stream-end-dialog justify-content-center'
      modalContentClass='atomic-roulette-provable-fair-modal-content'
      hideCloseButton
      closeOnOutsideClick
    >
      <div className='provable-fair-section-container'>
        <div className='title'>
          <div>
            <img src='/assets/images/fairness.svg' alt='fairness' style={{ verticalAlign: 'middle', marginRight: '8px', width: '15px' }} />
            Fairness
          </div>
          <button className='close-button' onClick={onClose}>
            <img src='/assets/images/close.svg' alt='close-icon' />

          </button>
        </div>
        <div className='provable-fair-selector'>
          {
          sections.map((section, index) => (
            <div
              className={`${section}-section-button selector-button ${section === selectedSection ? 'active' : ''}`}
              onClick={() => setSelectedSection(section)}
              key={`provable-fair-selector-${index}`}
            >
              <div className='section-selector'>{section}</div>
            </div>
          ))
        }
        </div>
        {
        selectedSection === 'Seeds' && (
          <div className='seeds-sections-wrapper'>
            {
              isHistorySection
                ? (
                  <>
                    <div className='seed-section'>
                      <div className='section-title'>
                        Last bet number
                      </div>
                      <div className='referral-link-container'>
                        <div className='referral-link-text'>
                          <span className='ref-code'>{lastBetNumber}</span>
                        </div>
                      </div>
                    </div>
                    <div className='seed-section'>
                      <div className='section-title'>
                        Last bet round hash
                      </div>
                      <div className='referral-link-container' onClick={() => handleOnSeedCopy(serverSeed)}>
                        <div className='referral-link-text'>
                          <span className='ref-code'>{serverSeed}</span>
                        </div>
                        <IconCopyToClipBoard />
                      </div>
                    </div>
                    <div className='seed-section'>
                      <div className='section-title'>
                        Current round signature
                      </div>
                      <div className='referral-link-container' onClick={() => handleOnSeedCopy(roundSignature)}>
                        <div className='referral-link-text'>
                          <span className='ref-code'>{roundSignature}</span>
                        </div>
                        <IconCopyToClipBoard />
                      </div>
                    </div>
                    <div className='seed-section'>
                      <div className='section-title'>
                        Next client seed (hashed)
                      </div>
                      <div className='referral-link-container' onClick={() => handleOnSeedCopy(nextSeed)}>
                        <div className='referral-link-text'>
                          <span className='ref-code'>{nextSeed}</span>
                        </div>
                        <IconCopyToClipBoard />
                      </div>
                    </div>
                  </>
                  )
                : (
                  <>
                    <div className='seed-section'>
                      <div className='section-title'>
                        Client Seed
                      </div>
                      <div className='referral-link-container' onClick={() => handleOnSeedCopy(roundSeed)}>
                        <div className='referral-link-text'>
                          <span className='ref-code'>{roundSeed}</span>
                        </div>
                        <IconCopyToClipBoard />
                      </div>
                    </div>
                    <div className='seed-section'>
                      <div className='section-title'>
                        Server Seed
                      </div>
                      <div className='referral-link-container' onClick={() => handleOnSeedCopy(serverSeed)}>
                        <div className='referral-link-text'>
                          <span className='ref-code'>{serverSeed}</span>
                        </div>
                        <IconCopyToClipBoard />
                      </div>
                    </div>
                  </>
                  )
            }
          </div>
        )
      }
        {
        selectedSection === 'Verify' && (
          <div className='verify-seeds-sections'>
            <div className='result-box'>
              {result || 'Result'}
            </div>
            <div className='verify-seed-input'>
              <div className='input-group'>
                <input
                  type='text'
                  value={seedToVerify}
                  onChange={(e) => setSeedToVerify(e.target.value)}
                  className='form-control'
                  name='userNameOrEmail'
                  maxLength={50}
                  autoComplete='off'
                  placeholder='Enter seed to verify'
                />
              </div>
            </div>
            <div className='verify-button-container'>
              <button className='btn verify-btn' onClick={onClickVerify}>Verify</button>
            </div>
          </div>
        )
      }
      </div>
    </CommonPopup>
  )
}

export default ProvableFairSection

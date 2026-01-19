import React from 'react'
import './_ProvableFairSection.scss'
import IconCopyToClipBoard from '../../../components/MyProfileModal/ProfileModal/IconCopyToClipBoard'
import { useToast } from '../../../components/CustomAddToast'
import { copyToClipboard } from '../../../utils/helper'

const ProvableFairSection = ({ serverSeed = '', roundSeed = '', onClickVerify = () => {}, result }) => {
  const sections = ['Seeds', 'Verify']
  const { addToast } = useToast()
  const [selectedSection, setSelectedSection] = React.useState('Seeds')

  const handleOnSeedCopy = (hash) => {
    const isSuccess = copyToClipboard(hash)

    if (!isSuccess) return addToast({ message: 'Error occurred whiled copying seed', appearance: 'error' })

    addToast({ message: 'Seed copied successfully', appearance: 'success' })
  }

  return (
    <div className='provable-fair-section-container'>
      <div className='title'>Fairness</div>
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
  )
}

export default ProvableFairSection

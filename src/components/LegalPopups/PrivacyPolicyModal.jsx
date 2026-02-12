import React from 'react'
import CommonModal from '../CommonModal'
import './LegalPopups.scss'
import PrivacyPolicyContent from './PrivacyPolicyContent'

const PrivacyPolicyModal = ({ show, onClose }) => {
  return (
    <CommonModal
      show={show}
      onClose={onClose}
      title='Privacy Policy'
      footer
    >
      <div className='legal-modal-content'>
        <PrivacyPolicyContent onClose={onClose} />
      </div>
    </CommonModal>
  )
}

export default PrivacyPolicyModal

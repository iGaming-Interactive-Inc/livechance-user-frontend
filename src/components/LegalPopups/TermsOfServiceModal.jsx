import React from 'react'
import CommonModal from '../CommonModal'
import './LegalPopups.scss'
import TermsOfServiceContent from './TermsOfServiceContent'

const TermsOfServiceModal = ({ show, onClose }) => {
  return (
    <CommonModal
      show={show}
      onClose={onClose}
      title='Terms of Service'
      footer
    >
      <div className='legal-modal-content'>
        <TermsOfServiceContent onClose={onClose} />
      </div>
    </CommonModal>
  )
}

export default TermsOfServiceModal

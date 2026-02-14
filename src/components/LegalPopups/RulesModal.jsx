import React from 'react'
import CommonModal from '../CommonModal'
import './LegalPopups.scss'
import RulesContent from './RulesContent'

const RulesModal = ({ show, onClose }) => {
  return (
    <CommonModal
      show={show}
      onClose={onClose}
      title='Official Sweeps Rules'
      footer
    >
      <div className='legal-modal-content'>
        <RulesContent onClose={onClose} />
      </div>
    </CommonModal>
  )
}

export default RulesModal

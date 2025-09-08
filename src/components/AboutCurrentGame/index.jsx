import React, { useState } from 'react'
import { useHistory } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { capitalize } from 'lodash'
import BigWins from './BigWins'

const AboutCurrentGame = ({ currentGame }) => {
  const { t } = useTranslation('gameCommon')
  const [isOpen, setIsOpen] = useState(false) // State to track open/close
  const history = useHistory()

  const toggleAccordion = () => {
    setIsOpen(!isOpen)
  }
  const onAfterHoursOriginalClick = e => { e.preventDefault(); history.push('/') }
  return (
    <div className='accordion accordion-flush my-3' id='accordionFlushExample'>
      <div className={`accordion-item ${isOpen ? 'show' : ''}`}>
        <h2 className='accordion-header' id='flush-headingOne'>
          <button
            className={`accordion-button ${isOpen ? '' : 'collapsed'}`}
            type='button'
            onClick={toggleAccordion}
            aria-expanded={isOpen ? 'true' : 'false'}
            aria-controls='flush-collapseOne'
          >
            <span className='text'>{capitalize(currentGame)}</span>
            <span className='subtext ms-2' onClick={onAfterHoursOriginalClick}>{t('aboutCurrentGame.originals')}</span>
          </button>
        </h2>
        <div
          id='flush-collapseOne'
          className={`accordion-collapse collapse ${isOpen ? 'show' : ''}`}
          aria-labelledby='flush-headingOne'
          data-bs-parent='#accordionFlushExample'
        >
          <div className='accordion-body'>
            <BigWins />
          </div>
        </div>
      </div>
    </div>
  )
}

export default AboutCurrentGame

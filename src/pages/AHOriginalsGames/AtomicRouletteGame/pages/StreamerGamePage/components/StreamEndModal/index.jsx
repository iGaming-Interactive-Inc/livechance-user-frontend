import React from 'react'
import './StreamEndModal.scss'
import { TickIcon } from '../../../../../../../icons'

const StreamEndModal = ({ closeEndStreamPopup, showStreamEndPopup }) => {
  setTimeout(() => {
    closeEndStreamPopup()
  }, 2000)

  return (
    <section className='tip-section-bg'>
      <div className='d-flex justify-content-center position-relative'>
        <TickIcon />
      </div>
      <div className='d-flex justify-content-center position-relative flex-column align-items-center content-success'>
        <h3>
          Live Stream Ended!!
        </h3>
      </div>
    </section>
  )
}

export default StreamEndModal

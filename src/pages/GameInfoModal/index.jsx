import React from 'react'
import { useTranslation } from 'react-i18next'

const GameInfo = (props) => {
  const { game, setShowInfoModal, gameMaxBet } = props
  const { t } = useTranslation('gameCommon')
  const RULES = {
    dice: [
      t('gameInfoSection.dice.rule1'),
      t('gameInfoSection.dice.rule2'),
      t('gameInfoSection.dice.rule3'),
      t('gameInfoSection.dice.rule4', { gameMaxBet })
    ],
    crash: [
      t('gameInfoSection.crash.rule1'),
      t('gameInfoSection.crash.rule2'),
      t('gameInfoSection.crash.rule3'),
      t('gameInfoSection.crash.rule4', { gameMaxBet })
    ]
  }

  return (
    <div
      className='modal fade show'
      id='game_info'
      style={{ display: 'block' }}
      onClick={() => {
        setShowInfoModal(false)
      }}
    >
      <div className='modal-dialog modal-dialog-centered'>
        <div
          className='modal-content' onClick={(e) => {
            e.stopPropagation()
          }}
        >
          <div className='modal-header py-3 border-0 px-4'>
            <h5 className='modal-title fs-5 text-white ms-2'><img src='/assets/images/dice/new/equalizer-control.png' alt='Img' className='me-2 mb-1' />Game Info</h5>
            <button
              type='button' className='btn-close btn-close-white small' onClick={() => {
                setShowInfoModal(false)
              }}
            />
          </div>
          <div className='modal-body'>
            <div className='text-center mb-4 px-4'>
              <button type='button' className='btn fw-bold text-white shadow rounded-pill border border-dark'>
                Rules
              </button>
            </div>
            <ol className='text-muted'>
              {RULES[game].map(rule => <li key={rule}>{rule}</li>)}
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}

export default React.memo(GameInfo)

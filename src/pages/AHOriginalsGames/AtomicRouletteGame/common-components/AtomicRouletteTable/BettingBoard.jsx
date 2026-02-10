import React from 'react'
import { defaultBetDetails } from '../../game-helper'
import UtcClock from '../UtcClock'
import TableButton from './TableButton'

const BettingBoard = React.memo(({
  handleRecentRoundBets,
  handleUndoLastChip,
  handleClearBets,
  betLock,
  isReadOnly,
  isPreviousBetClean,
  handleSetBetDetails,
  betDetailsMap = [],
  chipIcon
}) => {
  return (
    <div className='d-flex gap-3 align-items-center'>
      <div className='w-100'>
        <div className='d-flex gap-1 gap-lg-3 align-items-center'>
          <div
            className='undo-clear-icon undo-button'
            onClick={handleUndoLastChip}
          >
            <img src='/assets/images/undo-icon.svg ' alt='undo icon' className='me-2' />
            Undo
          </div>

          <div className='cet-time'>
            <p>
              <UtcClock classes='cet-time' />
            </p>
          </div>

          <div
            className='undo-clear-icon'
            onClick={handleRecentRoundBets}
          >
            <img src='/assets/images/repeat-icon.svg ' alt='repeat icon' className='me-2' />
            Repeat bet
          </div>

          <div
            className='undo-clear-icon'
            onClick={handleClearBets}
          >
            <img src='/assets/images/clear.svg ' alt='clear icon' className='me-2' />
            Clear
          </div>
        </div>
        <div className={`position-relative ${betLock ? 'table-disable' : ' '} roulette-table`}>
          {defaultBetDetails && defaultBetDetails.map(item => (
            <TableButton
              key={`button-${item}`}
              item={item}
              isReadOnly={isReadOnly}
              betLock={betLock}
              isPreviousBetClean={isPreviousBetClean}
              betDetailsMap={betDetailsMap}
              handleSetBetDetails={handleSetBetDetails}
              chipIcon={chipIcon}
            />
          ))}
        </div>
      </div>
    </div>
  )
})

export default BettingBoard

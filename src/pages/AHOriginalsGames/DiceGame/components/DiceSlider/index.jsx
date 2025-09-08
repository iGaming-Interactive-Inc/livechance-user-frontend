import React from 'react'
import { BET_RESULT } from '../../../../../utils/constants'

const DiceSlider = (props) => {
  const { diceGameSettings, onNumberChange, betResult, isGameRunning } = props
  return (
    <div id='dice-game-slider' className='slider-box w-100'>
      {/* <div
        className='slider-scale fw-bold d-flex justify-content-between text-white'
      >
        <span>0</span>
        <span>25</span>
        <span>50</span>
        <span>75</span>
        <span>100</span>
      </div> */}
      <div className='outer-box'>
        <div className={`inner-box ${isGameRunning ? 'disable-div' : ''}`}>
          <input
            type='range'
            id='diceSlider'
            min={diceGameSettings ? Math.floor((1 / diceGameSettings?.maxOdds) * 101) : 5}
            max={diceGameSettings ? 100 - Math.floor((1 / diceGameSettings?.maxOdds) * 101) : 95}
            // min='0'
            // max='100'
            // value={number}
            style={{ width: '100%' }} // Set the width explicitly
            step='1'
            onChange={(e) => {
              // rollAudio.play()
              // setNumber(parseFloat(e?.target?.value))
              onNumberChange(parseFloat(e?.target?.value))
            }}
          />
          <div style={{ position: 'relative', margin: '0px 24px' }}>
            <div className='dice-img-box'>
              <img
                src='/assets/images/dice/dice-slider.png'
                className='img-fluid dice-img'
                alt='Dice Img'
              />
              <span className={`dice-status ${betResult?.result === BET_RESULT.WON ? 'status-win' : 'status-lose'}`}>
                {betResult?.winningNumber}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DiceSlider

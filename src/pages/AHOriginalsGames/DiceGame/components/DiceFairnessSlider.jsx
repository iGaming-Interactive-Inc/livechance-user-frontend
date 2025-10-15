import React, { useEffect, useRef } from 'react'
import '../DiceGame.scss'

const DiceFairnessSlider = ({ diceResult }) => {
  const diceImgRef = useRef(null)
  const diceSliderRef = useRef(null)

  useEffect(() => {
    $(diceSliderRef.current).rangeslider({
      polyfill: false
    })
  }, [diceSliderRef.current])

  useEffect(() => {
    const diceImg = diceImgRef.current
    if (diceImg) {
      diceImg.style.left = `calc(${diceResult}% - 25px)`
      diceImg.style.display = 'block'
    }
  }, [diceImgRef.current, diceResult])

  return (
    <div className='dice-game-wrap dice-fairness-cards-wrap w-100 py-0'>
      <div className='slider-section'>
        <div className='mobile-slider-box-border w-100 d-flex align-items-center justify-content-center'>
          {/* <DiceSlider diceGameSettings={null} onNumberChange={() => {}} betResult={{}} /> */}
          <div className='slider-box mt-5 mb-4 mx-4 mx-lg-0 w-100'>
            {/* <div
              className='slider-scale fw-bold d-flex justify-content-between text-white'
            >
              <span>0</span>
              <span>25</span>
              <span>50</span>
              <span>75</span>
              <span>100</span>
            </div> */}
            <div className='inner-box' style={{ pointerEvents: 'none' }}>
              <input
                type='range'
                // id='diceSliderFairness'
                ref={diceSliderRef}
                // min={diceGameSettings ? Math.floor((1 / diceGameSettings?.maxOdds) * 101) : 5}
                // max={diceGameSettings ? 100 - Math.floor((1 / diceGameSettings?.maxOdds) * 101) : 95}
                min='0'
                max='100'
                value={0}
                step='1'
              // readOnly
              />
              <div style={{ position: 'relative', margin: '0px 24px' }}>
                <div className='dice-img-box' ref={diceImgRef}>
                  <img
                    src='/assets/images/dice/dice-slider.png'
                    className='img-fluid dice-img'
                    alt='Dice Img'
                  />
                  <span className='dice-status status-lose'>
                    {diceResult}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DiceFairnessSlider

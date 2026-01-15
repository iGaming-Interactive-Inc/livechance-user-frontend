import { useEffect, useState } from 'react'
import RadioTabs from '../../../../../components/RadioTabs'
import { convertToNumber, showChipsInFormat } from '../../game-helper'
import { MANUAL_AUTO_BET } from '../../utils/constants'
import './HostBet.scss'
import { getCurrentSelectedCurrency } from '../../../../../utils/common-services/cookie.services'
import { DownIcon, UpIcon } from '../../../../../icons'

const ChipAmount = [
  1, 10, 100, 1000, 10000, 100000]

const HostBet = ({
  betLock,
  betAmount,
  handleDoubleBetAmount,
  handleTripleBetAmount,
  disableDouble,
  disableTriple,
  handleHalfBetAmount,
  disableHalf,
  setSelectedChip,
  isGameRunning,
  autoBet,
  setAutoBet,
  selectedChip,
  numberOfBets,
  setNumberOfBets,
  isCreatorMode,
  creatorModeSelectedCurrency
}) => {
  const [betTabs, setBetTabs] = useState('manual')

  const handleChipSelected = (e) => {
    const chipValue = e.currentTarget.querySelector('span.chip-value').innerHTML
    setSelectedChip(convertToNumber(chipValue))
  }

  useEffect(() => {
    if (betTabs === 'auto') {
      setAutoBet(true)
    }
    if (betTabs === 'manual') {
      setAutoBet(false)
    }
  }, [betTabs, setAutoBet])

  useEffect(() => {
    if (numberOfBets === 0 && autoBet && betLock) {
      setBetTabs('manual')
    }
  }, [numberOfBets])

  const currentSelectedCurrency = isCreatorMode ? creatorModeSelectedCurrency : Number(getCurrentSelectedCurrency())
  const chipIcon = currentSelectedCurrency === 2
    ? '/assets/images/chips.svg'
    : '/assets/images/greenChips.svg'

  const SelectedChipColor = currentSelectedCurrency === 2
    ? 'blue-active'
    : 'green-active'
  return (
    <>
      <section className='my-lg-3 mt-0 mb-3 bet-section-parent'>
        <div className='manual-atomic-button'>
          <RadioTabs
            options={MANUAL_AUTO_BET}
            selectedValue={betTabs}
            onChange={setBetTabs}
            ratingValue
            disabled={betLock}
          />
        </div>

        <div className='chip-section position-relative'>
          <div>
            <p className='chip-value-text'>
              Chip Value
            </p>
            <ul className='chip-section-list d-flex align-items-center justify-content-start gap-2 list-unstyled mb-0'>
              {ChipAmount.slice(0, 5).map((chip, index) => (
                <li
                  key={index}
                  className={`d-flex justify-content-center align-items-center ${selectedChip === chip ? 'active' : ''} ${SelectedChipColor}`}
                  onClick={handleChipSelected}
                  style={{ '--chip-icon': `url(${chipIcon})` }}
                >
                  <span className='chip-value'>
                    {showChipsInFormat(chip)}
                  </span>
                  <span className='custom-shadow' />
                </li>
              )
              )}
            </ul>
          </div>
        </div>

        <div className='bet-text'>
          <label className='d-flex justify-content-between align-items-center text-white'>
            <span>
              Bet Amount
            </span>
            <span>
              {betAmount}
            </span>
          </label>
          <div className='betAmount-section position-relative'>
            <input type='' placeholder='' value={betAmount} name='' disabled />
            <div className='button-grp position-absolute end-0'>
              <button onClick={handleHalfBetAmount} disabled={betLock || disableHalf}>
                1/2
              </button>
              <button onClick={handleDoubleBetAmount} disabled={betLock || disableDouble}>
                2x
              </button>
              <button onClick={handleTripleBetAmount} disabled={betLock || disableTriple}>
                3x
              </button>
            </div>
          </div>
        </div>
        {betTabs === 'auto' &&

          <div className='auto-bet-options'>
            <div className='bet-input mt-2 flex-basis'>
              <label className='d-flex justify-content-between align-items-center text-white'>
                <span>
                  Number of bets
                </span>
              </label>
              <div className='position-relative blue-bg'>
                <div className='number-input'>
                  <input
                    type='number'
                    placeholder='0'
                    value={numberOfBets}
                    onChange={(e) => setNumberOfBets(e.target.value)}
                    disabled={betLock}
                  />
                </div>
                <span className='inline-number-of-bets'>Number of bets</span>
                <div className='up-down-btn'>
                  <ul className='p-0 m-0'>
                    <li>
                      <button onClick={() => setNumberOfBets(prev => Math.max(0, prev - 1))} disabled={betLock}>
                        <DownIcon />
                      </button>
                    </li>

                    <li>
                      <button onClick={() => setNumberOfBets(prev => prev + 1)} disabled={betLock}>
                        <UpIcon />
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* On Win */}
            {/* <div className='bet-input mt-3 flex-basis'>
              <label className='d-flex justify-content-between align-items-center text-white'>
                <span>
                  On win
                </span>
              </label>
              <div className='position-relative blue-bg'>
                <div className='reset-button'>
                  <ul className='p-0 m-0'>
                    <li>
                      <button className='active'>
                        Reset
                      </button>
                    </li>

                    <li>
                      <button>
                        Increase by:
                      </button>
                    </li>
                  </ul>
                </div>

                <div className='number-input'>
                  <input type='text' placeholder='0 %' />
                </div>
              </div>
            </div> */}

            {/* On Loss */}
            {/* <div className='bet-input mt-3 flex-basis'>
              <label className='d-flex justify-content-between align-items-center text-white'>
                <span>
                  On loss
                </span>
              </label>
              <div className='position-relative blue-bg'>
                <div className='reset-button'>
                  <ul className='p-0 m-0'>
                    <li>
                      <button className='active'>
                        Reset
                      </button>
                    </li>

                    <li>
                      <button>
                        Increase by:
                      </button>
                    </li>
                  </ul>
                </div>

                <div className='number-input'>
                  <input type='text' placeholder='0 %' />
                </div>
              </div>
            </div> */}

            {/* Stop on profit */}
            {/* <div className='bet-input mt-3 flex-basis'>
              <label className='d-flex justify-content-between align-items-center text-white'>
                <span>
                  Step on profit
                </span>
              </label>
              <div className='position-relative blue-bg'>
                <div className='number-input'>
                  <input type='text' placeholder='0' style={{ width: '96px' }} />
                </div>
                <div className='up-down-btn'>
                  <ul className='p-0 m-0'>
                    <li>
                      <button>
                        <img src='/assets/images/down-icon.svg' alt='' />
                      </button>
                    </li>

                    <li>
                      <button>
                        <img src='/assets/images/up-icon.svg' alt='' />
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </div> */}

            {/* Stop On loss */}
            {/* <div className='bet-input mt-3 flex-basis'>
              <label className='d-flex justify-content-between align-items-center text-white'>
                <span>
                  Step on loss
                </span>
              </label>
              <div className='position-relative blue-bg'>
                <div className='number-input'>
                  <input type='text' placeholder='0' style={{ width: '96px' }} />
                </div>
                <div className='up-down-btn'>
                  <ul className='p-0 m-0'>
                    <li>
                      <button>
                        <img src='/assets/images/down-icon.svg' alt='' />
                      </button>
                    </li>

                    <li>
                      <button>
                        <img src='/assets/images/up-icon.svg' alt='' />
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </div> */}

            {/* <div className='mt-3 btn-flex-basis'>
              <CommonButton
                variant='primary'
                label='Start autobet'
              />
            </div> */}
          </div>}
      </section>
    </>
  )
}

export default HostBet

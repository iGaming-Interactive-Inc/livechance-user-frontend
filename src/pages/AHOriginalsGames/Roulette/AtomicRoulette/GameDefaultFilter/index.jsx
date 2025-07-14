import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { Link } from 'react-router-dom/cjs/react-router-dom.min'
import { capitalize } from 'lodash'

import './GameDefaultFilter.scss'

import CustomSelect from '../../../../../components/CustomSelect'
import { setDefaultSetting } from '../../../../../redux-store/redux-slices/Games/atomicRouletteGame'
import { getZegoCloudToken } from '../../../../../redux-store/redux/thunk/Games/atomicRouletteGame'
import { DEFAULT_BETS_OPTIONS } from '../Game/constants'
import { ROUTE_PATHS } from '../../../../../utils/constants'
import { getAuthToken } from '../../../../../utils/common-services/cookie.services'

const GameDefaultFilter = () => {
  const dispatch = useDispatch()
  const history = useHistory()
  const [checked, setChecked] = useState(false)
  const [defaultBetAmount, setDefaultBetAmount] = useState(1)
  const [defaultBetColumn, setDefaultBetColumn] = useState('')
  const token = !!getAuthToken()

  const disablePlayNowButton = () => {
    if (defaultBetAmount <= 0 || defaultBetColumn === '' || !checked) {
      return true
    }
    return false
  }

  const handleGoToLiveGamePage = () => {
    dispatch(getZegoCloudToken())
    const defaultSetting = {
      // timezone: defaultTime,s
      defaultBetColumn: defaultBetColumn,
      defaultBetAmount: defaultBetAmount
    }
    dispatch(setDefaultSetting(defaultSetting))

    window.sessionStorage.setItem('DEFAULT_GAME_SETTING', JSON.stringify(defaultSetting))
    history.push(ROUTE_PATHS.ATOMIC_ROULETTE_ROOMS_LIST)
  }
  // const handleTimeSelectChange = (selectedOption) => {
  //   setDefaultTime(selectedOption)
  // }

  const handleSelectBetColumn = (selectedOption) => {
    setDefaultBetColumn(selectedOption)
  }

  return (
    <div className='main-section'>
      <div className='bg-color d-flex justify-content-center align-items-center flex-column'>
        <div>
          <img src='/assets/images/atomic/atomic-logo.png' alt='Atomic logo' />
        </div>

        <div className='center-content'>
          <ul className='list-unstyled'>
            {/* <li className='d-flex'>
              <p className='text-white'>
                Time Zone
              </p>
              <div className='custom-select-dropdown'>
                <CustomSelect
                  options={TIME_ZONE_CONSTANTS}
                  placeholder='Select Time Zone'
                  onChange={handleTimeSelectChange}
                />
              </div>
            </li> */}

            <li className='d-flex'>
              <p className='text-white'>
                Set Default Bet
              </p>
              <div className='custom-select-dropdown'>
                <CustomSelect
                  options={DEFAULT_BETS_OPTIONS}
                  placeholder='Select Default Bet'
                  onChange={handleSelectBetColumn}
                />
              </div>
            </li>

            <li className='d-flex'>
              <p className='text-white'>
                Set Default Amount
              </p>
              <div className='custom-select-dropdown'>
                <input
                  type='text'
                  value={defaultBetAmount}
                  name='Enter default Amount'
                  placeholder='Default bet Amount'
                  onChange={(e) => {
                    setDefaultBetAmount(e.target.value)
                  }}
                  style={{
                    '--input-coin-img': "url('/assets/images/currency/currency-default.png')"
                  }}
                  className='input-coin align-icon-start'
                />
              </div>
            </li>

            <div className='check-box d-flex'>
              <input
                type='checkbox'
                id='customCheckbox'
                checked={checked}
                onChange={() => setChecked(!checked)}
              />
              <label for='customCheckbox'>
                <span /> I have reviewed all  <Link to='#' className='ms-2'>Game Rules</Link>
              </label>
            </div>

            <div className='text-center'>
              {token
                ? (
                  <button className='playNowBtn' onClick={handleGoToLiveGamePage} disabled={disablePlayNowButton()}>
                    {capitalize('play now')}
                  </button>)
                : (
                  <button
                    type='button'
                    className='playNowBtn' data-bs-toggle='modal'
                    data-bs-target='#registerModal'
                  >
                    {capitalize('play now')}
                  </button>
                  )}
            </div>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default GameDefaultFilter

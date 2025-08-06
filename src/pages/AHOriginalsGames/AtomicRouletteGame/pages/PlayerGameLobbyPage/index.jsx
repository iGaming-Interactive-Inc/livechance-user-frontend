import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useHistory, useLocation } from 'react-router-dom'
import './streamingLobby.scss'

import Tooltip from 'rc-tooltip'
import { NavLink } from 'react-router-dom/cjs/react-router-dom.min'

import CommonPopup from '../../../../../components/CommonPopup'
import { CommonButton } from '../../../../../components/CustomButton'
import { CommonInput } from '../../../../../components/CustomInput'
import CustomSelect from '../../../../../components/CustomSelect'
import { ROUTE_PATHS } from '../../../../../utils/constants'
import TimeSpin from '../../common-components/CustomTimeSpin'
import { DEFAULT_BETS_AMOUNT_OPTIONS, DEFAULT_BETS_OPTIONS } from '../../utils/constants'
import { setDefaultBetDetailsForPlayers, setMp4Setting } from '../../utils/sessionStorage'
import StreamingRulesRegulations from '../StreamingRulesRegulations'

// The default values of the host streaming lobby will be stored in the session storage
const PlayerGameLobbyPage = () => {
  const history = useHistory()
  const { state } = useLocation()

  const lobbyPassword = false

  const { t } = useTranslation('home')
  const [defaultBet, setDefaultBet] = useState('')
  const [defaultBetAmount, setDefaultBetAmount] = useState('')
  const [openRuleRegulationsPopUp, setOpenRuleRegulationsPopUp] = useState(false)
  const [isChecked, setIsChecked] = useState(false)
  const [defaultBetError, setDefaultBetError] = useState('')
  const [defaultBetAmountError, setDefaultBetAmountError] = useState('')
  const [checkedError, setCheckedError] = useState('')

  const handleValidate = () => {
    let isValid = false
    if (!defaultBet) {
      setDefaultBetError('Please select a default bet.')
    }
    if (!defaultBetAmount) {
      setDefaultBetAmountError('Please select amount.')
    }
    if (!isChecked) {
      setCheckedError('Please select above box')
    }
    if (defaultBet && defaultBetAmount && isChecked) {
      isValid = true
    }
    return isValid
  }

  const handleSetDefaultBetStates = () => {
    if (handleValidate()) {
      const defaultSettings = {
        defaultBet: defaultBet,
        defaultBetAmount: defaultBetAmount,
        agreedToTNC: isChecked
      }
      setDefaultBetDetailsForPlayers(defaultSettings)
      history.push(`/casino/game/atomic-roulette/player-lobby/${state?.userId}/${state?.meetingId}/game`)
    }
  }

  useEffect(() => {
    if (state && state?.defaultStreamUrl) {
      setMp4Setting(true, state?.defaultStreamUrl, state?.createdAt)
    }
  }, [state])

  // This useEffect is to redirect the user to lobby page if there is no meetingId or hostId in url params
  useEffect(() => {
    if (state && (!state.meetingId || !state.userId)) {
      history.push(ROUTE_PATHS.LOBBY_STREAMS_LIST)
    }
  }, [state])

  return (
    <>
      <section className='host-streaming position-relative'>
        {/* <div className=' position-absolute tr-roulette'>
          <img src='assets/images/tr-roulette.png' alt='tr-roulette' />
        </div> */}
        <div className='host-streaming-wrapper'>
          <div className='d-flex justify-content-between'>
            <div>
              <div class='d-flex game-heading gap-2 pt-0 pb-1'><span>LIVE</span><p class='p-0 m-0'>Atomic Roulette<sup>BETA</sup></p></div>
            </div>

            <div>
              <TimeSpin />
            </div>
          </div>

          <div className='detail-section-parent d-flex align-content-center justify-content-between'>
            <div className='detail-section'>
              <small>
                Joining lobby:
              </small>
              <h2>
                {state?.hostName}
              </h2>
              <p>
                22 players in lobby
              </p>
            </div>

            <div>
              <p className='gr-rating'>
                {state?.rating?.ratings}
                <Tooltip
                  placement='right'
                  trigger={['click']}
                  overlay={<span className='rating-tooltip'>This streamer determined this rating for this Lobby to be acceptable for all Audiences on our platform"</span>}
                >
                  <img src='/assets/images/info-icon.svg' alt='info-icon' className='ms-2' />
                </Tooltip>
              </p>
            </div>
          </div>

          <div className='lobby-detail'>
            <h3>
              Game Setup
              {/* {state?.description} */}
            </h3>

            <div className='d-flex justify-content-between align-items-center mb-2'>
              <label>
                {t('Default Bet')}
              </label>
              <div className='w-100 default-bet-dropdown'>
                <CustomSelect
                  options={DEFAULT_BETS_OPTIONS}
                  placeholder='Select'
                  onChange={(e) => {
                    setDefaultBet(e)
                    setDefaultBetError('')
                  }}
                />
                {defaultBetError && <span className='error-message text-danger fs-large'>{defaultBetError}</span>}
              </div>
            </div>

            <div className='d-flex justify-content-between align-items-center mb-3'>
              <label>
                Default Amount
              </label>
              <div className='w-100 default-bet-dropdown'>
                <CustomSelect
                  options={DEFAULT_BETS_AMOUNT_OPTIONS}
                  placeholder='Amount'
                  defaultIcon='true'
                  onChange={(e) => {
                    setDefaultBetAmount(e)
                    setDefaultBetAmountError('')
                  }}
                />
                {defaultBetAmountError && <span className='error-message text-danger fs-large'>{defaultBetAmountError}</span>}
              </div>
            </div>

            {lobbyPassword &&
              <div className='lobby-pwd'>
                <div className='d-flex justify-content-between align-items-center mb-3'>
                  <label>
                    Lobby Password<small>*</small>
                  </label>
                  <div className='w-100 default-bet-dropdown'>
                    <CommonInput
                      placeholder='Enter lobby password'
                      type='password'
                      icon='true'
                      className='w-100'
                    />
                  </div>
                </div>
                <p>
                  *Usually provided by the host
                </p>
              </div>}

            <div className='d-flex gap-3 flex-column'>
              <CommonButton
                label='Play now'
                variant='primary'
                onClick={handleSetDefaultBetStates}
              />

              <CommonButton
                label='Back to game list'
                variant='outline'
                onClick={() => {
                  history.push(ROUTE_PATHS.LOBBY_STREAMS_LIST)
                }}
              />
            </div>

            <div className='check-box stream-check-box'>
              <label
                className='label-container'
                htmlFor='agreementId'
              >
                I have read the <NavLink to='#'>Terms and Conditions</NavLink>
                <br />
                and the <NavLink to='#' onClick={() => setOpenRuleRegulationsPopUp(true)}> LiveChance Rules</NavLink>
                <input
                  type='checkbox'
                  name='agreementOne'
                  id='agreementId'
                  onChange={() => {
                    setIsChecked(!isChecked)
                    setCheckedError('')
                  }}
                />
                <span className='check-mark' />
              </label>
              {checkedError && <span className='error-message text-danger fs-large'>{checkedError}</span>}
            </div>
          </div>
        </div>
      </section>
      {openRuleRegulationsPopUp &&
        <CommonPopup
          modalCloseHandler={() => {
            setOpenRuleRegulationsPopUp(false)
          }}
          id='rules-modal'
          modalBodyClasses='p-0'
          modalDialogClass='rules-modal-dialog justify-content-center'
          modalContentClass='rules-modal-content'
          RulesModal
        >
          <StreamingRulesRegulations
            closeEndStreamPopup={() => {
              setOpenRuleRegulationsPopUp(false)
            }}
            openRuleRegulationsPopUp={openRuleRegulationsPopUp}
          />
        </CommonPopup>}
    </>
  )
}

export default PlayerGameLobbyPage

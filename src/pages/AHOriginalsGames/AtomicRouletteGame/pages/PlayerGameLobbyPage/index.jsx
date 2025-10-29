import { useEffect, useState } from 'react'
// import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { useHistory, useLocation } from 'react-router-dom'
import './streamingLobby.scss'

import Tooltip from 'rc-tooltip'

import CommonPopup from '../../../../../components/CommonPopup'
import { CommonButton } from '../../../../../components/CustomButton'
// import { CommonInput } from '../../../../../components/CustomInput'
// import CustomSelect from '../../../../../components/CustomSelect'
import { joinStream } from '../../../../../redux-store/redux/thunk/Users/User'
import { ROUTE_PATHS } from '../../../../../utils/constants'
import TimeSpin from '../../common-components/CustomTimeSpin'
import {
  getAtomicRouletteDefaultGameDetailsForPlayer
  //  saveAtomicRouletteDefaultGameForPlayerDetails
} from '../../redux/thunk/atomicRouletteGame'
// import { DEFAULT_BETS_AMOUNT_OPTIONS, DEFAULT_BETS_OPTIONS, DEFAULT_MAX_SPINS_OPTIONS } from '../../utils/constants'
import PlayerGuide from '../../common-components/PlayerGuide'
import {
  setIsThisFirstStream,
  // setDefaultBetDetailsForPlayers,
  setMp4Setting,
  setNumberOfFreeSpins
} from '../../utils/sessionStorage'
import StreamingRulesRegulations from '../StreamingRulesRegulations'

// The default values of the host streaming lobby will be stored in the session storage
const PlayerGameLobbyPage = () => {
  const history = useHistory()
  const dispatch = useDispatch()

  const { state } = useLocation()

  // const { defaultPlayerGameDetails } = useSelector(state => state.atomicRouletteGame)
  // const { t } = useTranslation('home')
  // const [defaultBet, setDefaultBet] = useState({ id: '1', value: 'COLOR', label: 'Black', betNumber: 2, betDetail: '9_2' })
  // const [defaultBetAmount, setDefaultBetAmount] = useState({ id: '1', value: '1', label: '1' })
  const [openRuleRegulationsPopUp, setOpenRuleRegulationsPopUp] = useState(false)
  // const [defaultBetError, setDefaultBetError] = useState('')
  // const [defaultBetAmountError, setDefaultBetAmountError] = useState('')
  // const [isChecked, setIsChecked] = useState(false)
  // const [checkedError, setCheckedError] = useState('')
  // const [maxSpins, setMaxSpins] = useState('')
  // const [maxSpinsError, setMaxSpinsError] = useState('')
  // const [lobbyPassword, setLobbyPassword] = useState('')
  // const [lobbyPasswordError, setLobbyPasswordError] = useState('')
  const [openPlayersGuide, setOpenPlayersGuide] = useState(true)

  // const handleValidate = () => {
  //   let isValid = false
  //   // if (!defaultBet) {
  //   //   setDefaultBetError('Please select a default bet.')
  //   // }
  //   // if (!defaultBetAmount) {
  //   //   setDefaultBetAmountError('Please select amount.')
  //   // }
  //   // if (!isChecked) {
  //   //   setCheckedError('Please select above box')
  //   // }
  //   if (defaultBet && defaultBetAmount) {
  //     isValid = true
  //   }
  //   return isValid
  // }

  // const handleSetDefaultBetStates = () => {
  //   if (handleValidate()) {
  //     const defaultSettings = {
  //       defaultBet: defaultBet,
  //       defaultBetAmount: defaultBetAmount,
  //       maxSpins: maxSpins
  //       // agreedToTNC: isChecked
  //     }
  //     dispatch(saveAtomicRouletteDefaultGameForPlayerDetails(defaultSettings))
  //     setDefaultBetDetailsForPlayers(defaultSettings)
  //     history.push(`/casino/game/atomic-roulette/player-lobby/${state?.userId}/${state?.meetingId}/game`)
  //   }
  // }

  const handleEnterGame = async () => {
    const payload = {
      meetingId: state?.meetingId
      // ...(lobbyPassword && { password: lobbyPassword })
    }
    try {
      await dispatch(joinStream({ payload }))
      history.push(`/casino/game/atomic-roulette/player-lobby/${state?.userId}/${state?.meetingId}/game`)
      // handleSetDefaultBetStates()
    } catch (error) {
      console.log('❌error --->', error)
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

  useEffect(() => {
    dispatch(getAtomicRouletteDefaultGameDetailsForPlayer())
    setNumberOfFreeSpins(0)
    setIsThisFirstStream(true)
  }, [])

  // useEffect(() => {
  //   if (defaultPlayerGameDetails) {
  //     setDefaultBet(DEFAULT_BETS_OPTIONS.find(item => item.betDetails === defaultPlayerGameDetails?.betDetails))
  //     setDefaultBetAmount(DEFAULT_BETS_AMOUNT_OPTIONS.find(opt => opt.value === defaultPlayerGameDetails?.defaultBetAmount?.value))
  //     setMaxSpins(DEFAULT_MAX_SPINS_OPTIONS.find(opt => Number(opt.value) === Number(defaultPlayerGameDetails?.maxSpins?.value)))
  //   }
  // }, [defaultPlayerGameDetails])

  return (
    <>
      <section className='host-streaming position-relative'>
        {/* <div className=' position-absolute tr-roulette'>
          <img src='assets/images/tr-roulette.png' alt='tr-roulette' />
        </div> */}
        <div className='host-streaming-wrapper'>
          <div className='d-flex justify-content-between'>
            <div>
              <div class='d-flex game-heading gap-2 pt-0 pb-1'><p class='p-0 m-0'>Atomic Roulette</p></div>
            </div>

            <div>
              <TimeSpin />
            </div>
          </div>

          <div className='detail-section-parent d-flex justify-content-between flex-column'>
            <div className='detail-section'>
              <small>
                Joining lobby:
              </small>

            </div>

            <div className='hostname-wrapper d-flex justify-content-between align-items-center'>
              <h2 className=''>
                {state?.name}
              </h2>
              <div>
                <p className='gr-rating m-0'>
                  {state?.rating?.ratings === 'X' ? '∞' : state?.rating?.ratings} Rating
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

            <div className='player-wrapper d-flex justify-content-between align-items-center'>
              {/* <p className='m-0'>
                22 players in lobby
              </p> */}

              <div className='cost-number d-flex align-items-center'>
                <label>
                  Cost to enter:
                </label>
                <button className='border-0 d-flex align-items-center'>
                  <img src='/assets/images/coin-1.svg' />
                  {state?.costToEnter}
                </button>
              </div>
            </div>
          </div>

          {/* <div className='lobby-detail'>
            <h3> */}
          {/* Lobby  details  */}
          {/* {state?.description}
            </h3> */}

          {/* <div className='d-flex justify-content-between align-items-center mb-2'>
              <label>
                Max spins
              </label>
              <div className='w-100 default-bet-dropdown'>
                <CustomSelect
                  options={DEFAULT_MAX_SPINS_OPTIONS}
                  value={maxSpins}
                  defaultValue={DEFAULT_MAX_SPINS_OPTIONS.find(obj => Number(obj.value) === Number(maxSpins))}
                  placeholder='Select'
                  onChange={(e) => {
                    setMaxSpins(e)
                    setMaxSpinsError('')
                  }}
                />
                {maxSpinsError && <span className='error-message text-danger fs-large'>{maxSpinsError}</span>}
              </div>
            </div>

            <div className='d-flex justify-content-between align-items-center mb-2'>
              <label>
                {t('Default Bet')}
              </label>
              <div className='w-100 default-bet-dropdown'>
                <CustomSelect
                  options={DEFAULT_BETS_OPTIONS}
                  value={defaultBet}
                  defaultValue={DEFAULT_BETS_OPTIONS.find(obj => obj.betDetails === defaultBet?.betDetails)}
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
                  value={defaultBetAmount}
                  defaultValue={DEFAULT_BETS_AMOUNT_OPTIONS.find(obj => obj.value === defaultBetAmount?.value)}
                  defaultIcon='true'
                  onChange={(e) => {
                    setDefaultBetAmount(e)
                    setDefaultBetAmountError('')
                  }}
                />
                {defaultBetAmountError && <span className='error-message text-danger fs-large'>{defaultBetAmountError}</span>}
              </div>
            </div>

            {state?.isPrivate &&
              <div className='lobby-pwd-wrapper'>
                <div className='d-flex justify-content-between align-items-center mb-3'>
                  <label>
                    Lobby Password<small className='text-danger ms-2'>*</small>
                  </label>
                  <div className='w-100 default-bet-dropdown'>
                    <CommonInput
                      placeholder='Enter lobby password'
                      type='password'
                      icon='true'
                      className='w-100'
                      value={lobbyPassword}
                      onChange={(e) => {
                        setLobbyPassword(e.target.value)
                        setLobbyPasswordError('')
                      }}
                    />
                    <p className='text-end m-0'>
                      *Usually provided by the host
                    </p>
                  </div>
                  {lobbyPasswordError && <span className='error-message text-danger fs-large'>{lobbyPasswordError}</span>}
                </div>
              </div>} */}
          <div className='lobby-detail'>

            <div className='d-flex gap-3 flex-column'>
              <CommonButton
                label='Play now'
                variant='primary'
                onClick={handleEnterGame}
                // disabled={!defaultBet || !defaultBetAmount}
              />

              <CommonButton
                label='Back to game list'
                variant='outline'
                onClick={() => {
                  history.push(ROUTE_PATHS.LOBBY_STREAMS_LIST)
                }}
              />
            </div>

            {/* <div className='stream-check-box'>
              <label
                className='label-container'
                htmlFor='agreementId'
              >
                I have read the <NavLink to='#' onClick={() => setOpenRuleRegulationsPopUp(true)}> LiveChance Rules</NavLink>
                <NavLink to='#'>Terms and Conditions</NavLink>
                 <br />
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
            </div> */}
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

      {openPlayersGuide &&
        <CommonPopup
          modalCloseHandler={() => { setOpenRuleRegulationsPopUp(false) }}
          id='howtoplay'
          modalBodyClasses='p-0'
          modalDialogClass='how-to-play-dialog justify-content-center'
          modalContentClass='how-to-play'
          RulesModal
        >
          <PlayerGuide
            setOpenPlayersGuide={setOpenPlayersGuide}
            hostView={false}
          />
        </CommonPopup>}
    </>
  )
}

export default PlayerGameLobbyPage

import { useEffect, useState } from 'react'
// import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { useHistory, useLocation, useParams } from 'react-router-dom'
import './streamingLobby.scss'

// import Tooltip from 'rc-tooltip'

import CommonPopup from '../../../../../components/CommonPopup'
// import { CommonButton } from '../../../../../components/CustomButton'
// import { CommonInput } from '../../../../../components/CustomInput'
// import CustomSelect from '../../../../../components/CustomSelect'
import { joinStream } from '../../../../../redux-store/redux/thunk/Users/User'
import { LOADER, ROUTE_PATHS } from '../../../../../utils/constants'
// import TimeSpin from '../../common-components/CustomTimeSpin'
import {
  getAtomicRouletteDefaultGameDetailsForPlayer
} from '../../redux/thunk/atomicRouletteGame'
import PlayerGuide from '../../common-components/PlayerGuide'
import {
  setIsThisFirstStream,
  setMp4Setting,
  setNumberOfFreeSpins
} from '../../utils/sessionStorage'
import StreamingRulesRegulations from '../StreamingRulesRegulations'
import Loader from '../../../../../components/Loader'
import { useToast } from '../../../../../components/CustomAddToast'

// The default values of the host streaming lobby will be stored in the session storage
const PlayerGameLobbyPage = () => {
  const history = useHistory()
  const dispatch = useDispatch()
  const { state } = useLocation()
  const params = useParams()
  const [openRuleRegulationsPopUp, setOpenRuleRegulationsPopUp] = useState(false)
  const [openPlayersGuide, setOpenPlayersGuide] = useState(true)

  const { addToast } = useToast()

  const handleEnterGame = async () => {
    const payload = {
      meetingId: params?.streamId
      // ...(lobbyPassword && { password: lobbyPassword })
    }
    try {
      const joinStreamResponse = await dispatch(joinStream({ payload, addToast }))
      if (joinStreamResponse?.meta?.requestStatus === 'fulfilled' && joinStreamResponse?.payload?.meetingId) {
        history.push(`/casino/game/atomic-roulette/player-lobby/${params?.streamerId}/${params?.streamId}/game`, state)
      } else {
        history.replace(ROUTE_PATHS.HOME)
        // addToast({ message: 'Unable to join the stream. Please try again', appearance: 'error' })
      }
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

  useEffect(() => {
    dispatch(getAtomicRouletteDefaultGameDetailsForPlayer())
    setNumberOfFreeSpins(0)
    setIsThisFirstStream(true)
  }, [])

  return (
    <>
      <Loader component={LOADER.CASINO_GAME_PAGE} />
      {/* <section className='host-streaming position-relative'>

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
            */}

      {/* <div className='player-wrapper d-flex justify-content-between align-items-center'>
              {/* <p className='m-0'>
                22 players in lobby
              </p>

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

          </div>
        </div>
      </section>
      */}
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
          closeOnOutsideClick
          modalCloseHandler={() => {
            history.goBack()
            // Adding timeout to close the modal because of the game page
            // becomes visible after closing the modal
            setTimeout(() => {
              setOpenRuleRegulationsPopUp(false)
            }, 1000)
          }}
          handleEnterGame={() => {
            setOpenPlayersGuide(false)
          }}
          id='howtoplay'
          modalBodyClasses='p-0'
          modalDialogClass='how-to-play-dialog justify-content-center'
          modalContentClass='how-to-play'
          RulesModal
        >
          <PlayerGuide
            setOpenPlayersGuide={setOpenPlayersGuide}
            hostView={false}
            costToEnter={state?.costToEnter}
            handleEnterGame={handleEnterGame}
          />
        </CommonPopup>}
    </>
  )
}

export default PlayerGameLobbyPage

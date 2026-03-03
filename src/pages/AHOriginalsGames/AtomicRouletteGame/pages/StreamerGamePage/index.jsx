import { useEffect, useRef, useState } from 'react'
import { useHistory, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import useAtomicRouletteHooks from './hooks/useAtomicRouletteHooks'
import useLiveStreamingHook from './hooks/useLiveStreamingHook'
import './hostGame.scss'

import StreamEndModal from './components/StreamEndModal'

import CommonPopup from '../../../../../components/CommonPopup'
import { CommonButton } from '../../../../../components/CustomButton'
import { ChipsIcon, NoteIcon } from '../../../../../icons'
import { ROUTE_PATHS } from '../../../../../utils/constants'
import ProvableFairSection from '../../../../ProfileContentWrapper/ContentPage/ProvableFairSection'
import AtomicRouletteTable from '../../common-components/AtomicRouletteTable'
import GameSelectionGallery from '../../common-components/GameSelectionGallery'
import BetBehindStreamerPanel from '../../common-components/BetBehindStreamerPanel'
import HostBet from '../../common-components/HostBet'
import { useUtcTime } from '../../game-helper/useUtcTime'
import { setActiveGameId } from '../../redux/slices/atomicRouletteGame.slice'
import { selectGame, deselectGame } from '../../redux/thunk/atomicRouletteGame'
import { betBehindSelectGame, betBehindDeselectGame } from '../../redux/thunk/betBehind'
import { checkFairnessService } from '../../services/atomicRouletteGame.service'
import { checkRouletteNumberColor } from '../../utils/common-functions'
import { getIsThisFirstStream } from '../../utils/sessionStorage'
import LobbyWinsTable from './components/LobbyWinsTable'
import ChatSection from './components/ChatSection'
import StreamerChatSectionAndVideoControl from './components/StreamerChatSectionAndVideoControl'

const StreamerGamePage = ({ meetingId: propMeetingId }) => {
  const dispatch = useDispatch()
  const { streamId: urlMeetingId } = useParams()
  const { activeGameId, streamProfile } = useSelector((state) => state.atomicRouletteGame)
  const { casinoGame: activeCasinoGame, activeViewerCount, currentRound } = useSelector((state) => state.betBehind)
  const hasPendingRound = currentRound?.status === 'pending'
  const meetingId = propMeetingId || urlMeetingId || streamProfile?.stream?.meetingId
  const {
    localVideoRef,
    mirrorVal,
    handleStopStreaming,
    showVideo,
    mute,
    handleMute,
    handleToggleVideo,
    gameSectionRef,
    screenShareEnabled,
    handleToggleScreenShare
  } = useLiveStreamingHook({ propMeetingId })

  const {
    user,
    betAmount,
    roundResult,
    setAmountLock,
    rouletteGameSetting,
    betDetailsMap,
    setBetDetailsMap,
    selectedChip,
    amountLock,
    setBetDetailsUndoSequence,
    handleClearBets,
    handleUndoLastChip,
    handleDoubleBetAmount,
    handleTripleBetAmount,
    handleHalfBetAmount,
    disableHalf,
    disableDouble,
    disableTriple,
    setSelectedChip,
    betDetails,
    handleBetAmountChange,
    betLock,
    displayResult,
    isGameRunning,
    hostWins,
    atomicRouletteHostStreamEndedData,
    setAtomicRouletteHostStreamEndedData,
    linkForUsers,
    handleCopyCode,
    // currentDefaultBet,
    // currentDefaultBetAmount,
    // setCurrentDefaultBet,
    // setCurrentDefaultBetAmount,
    autoBet,
    setAutoBet,
    numberOfBets,
    setNumberOfBets,
    handleRecentRoundBets,
    loadPixiDivRef,
    showOlderWins,
    currentWallet,
    isCreatorModeEnabled,
    lastRoundData,
    provableFairResult,
    setProvableFairResult,
    selectedRoundSeeds,
    setSelectedRoundSeeds,
    showFairnessModal,
    setShowFairnessModal,
    showFairnessHistoryModal,
    setShowFairnessHistoryModal,
    addToast,
    isPreviousBetClean,
    isDeselecting,
    isHydrating
  } = useAtomicRouletteHooks({ propMeetingId })

  // console.log('#### streamer game page')

  const history = useHistory()

  const [currentSelectedCurrencyType, setCurrentSelectedCurrencyType] = useState(currentWallet?.currencyId === '1' ? 'Note' : 'Chips')
  const time = useUtcTime()

  const utcSeconds = time.getUTCSeconds()
  const utcMilliseconds = time.getUTCMilliseconds()
  const nextTarget = utcSeconds < 30 ? 30 : 60

  const msLeft = (nextTarget - utcSeconds) * 1000 - utcMilliseconds
  const timeLeft = Math.ceil(msLeft / 1000)

  const shouldShowWheel = useRef(false)
  useEffect(() => {
    if (+timeLeft === 25) {
      shouldShowWheel.current = true
    }
  }, [timeLeft])

  const handleVerifyFairness = async () => {
    try {
      const response = await checkFairnessService({
        serverSeedHash: selectedRoundSeeds?.serverSeedHash
      })
      if (response?.actualResult) {
        setProvableFairResult(response?.actualResult)
      }
    } catch (error) {
      console.error('Error verifying fairness:', error)
      addToast({ message: 'Error occurred while verifying fairness.', appearance: 'error' })
    }
  }

  useEffect(() => {
    if (currentWallet) setCurrentSelectedCurrencyType(currentWallet?.currencyId === '1' ? 'Note' : 'Chips')
  }, [currentWallet, currentWallet?.currencyId])

  const handleSelectGame = (gameInfo, mtgId) => {
    const resolvedMeetingId = mtgId || meetingId
    if (!resolvedMeetingId) {
      console.warn('[StreamerGamePage] meetingId is undefined — cannot select game')
      return
    }

    if (gameInfo.type === 'tequity') {
      // Casino game via bet-behind
      dispatch(betBehindSelectGame({
        meetingId: resolvedMeetingId,
        gameCode: gameInfo.gameCode,
        provider: gameInfo.provider,
        currency: currentWallet?.currencyId === '1' ? 'sc' : 'gc'
      }))
    } else {
      // Atomic Roulette (original flow)
      const gameId = gameInfo.gameId
      dispatch(selectGame({ gameId, meetingId: resolvedMeetingId }))
        .unwrap()
        .then((res) => {
          dispatch(setActiveGameId(res?.gameId))
        })
        .catch((err) => {
          if (typeof err === 'string' && err.includes('already active')) {
            dispatch(setActiveGameId(gameId))
          }
        })
    }
  }

  const handleDeselectGame = () => {
    if (!meetingId) return
    dispatch(deselectGame({ meetingId }))
      .unwrap()
      .catch(() => {})
    // The AR_GAME_DESELECTED socket event (from backend) drives the UI transition
    // for BOTH streamer and viewer simultaneously — no local state manipulation here
  }

  const isAlternateLayout = !activeGameId || !!activeCasinoGame

  if (isHydrating) {
    return (
      <section className='bg-color'>
        <div className='roulette-wrapper'>
          <div className='d-flex justify-content-center align-items-center' style={{ minHeight: '400px' }}>
            <span>Loading game...</span>
          </div>
        </div>
      </section>
    )
  }

  /* ---------- Shared sub-renders ---------- */
  const renderHostBetProps = {
    isGameRunning,
    betLock,
    rouletteGameSetting,
    setSelectedChip,
    selectedChip,
    betAmount,
    betDetails,
    handleHalfBetAmount,
    disableHalf,
    handleDoubleBetAmount,
    handleTripleBetAmount: handleTripleBetAmount,
    disableDouble,
    disableTriple,
    handleBetAmountChange,
    autoBet,
    setAutoBet,
    numberOfBets,
    setNumberOfBets,
    isCreatorMode: isCreatorModeEnabled,
    creatorModeSelectedCurrency: currentWallet?.currencyId ? Number(currentWallet?.currencyId) : null
  }

  const renderLeaderboardHeader = () => (
    <div className='d-flex justify-content-between align-items-center'>
      <h3 className='mb-3'>
        <img src='/assets/images/live-wins.svg' alt='live-wins' className='me-2' />
        Lobby Wins
      </h3>
      <div className='currency-tab'>
        <ul className='d-flex justify-content-center list-unstyled'>
          <li
            className={`currency-item ${currentSelectedCurrencyType === 'Chips' ? 'active' : ''}`}
            onClick={() => setCurrentSelectedCurrencyType('Chips')} data-active
          >
            <span className='icon-bg'>
              <ChipsIcon />
            </span>
          </li>
          <li
            className={`currency-item ${currentSelectedCurrencyType === 'Note' ? 'active' : ''}`}
            onClick={() => setCurrentSelectedCurrencyType('Note')} data-active
          >
            <span className='icon-bg2'>
              <NoteIcon />
            </span>
          </li>
        </ul>
      </div>
    </div>
  )

  const renderLobbyLink = () => (
    <div className='game-setting d-flex gap-lg-5 gap-3 flex-column flex-md-row mb-3 justify-content-between px-3'>
      <div className='lobby-link-wrapper'>
        <div>
          <p className='content'>
            Lobby link
          </p>
          <div className='copy-section'>
            <p className='p-0 m-0 text-ellipses'>{linkForUsers}</p>
            <span>
              <img
                src='/assets/images/copy-icon.svg'
                alt='copy-icon'
                onClick={handleCopyCode}
              />
            </span>
          </div>
        </div>
        <div className='fairness-button-wrapper'>
          <button className='fairness fairness-btn' onClick={() => setShowFairnessHistoryModal(true)}>
            <img src='/assets/images/fairness.svg' alt='fairness' />
            Fairness
          </button>
        </div>
      </div>
    </div>
  )

  if (isAlternateLayout) {
    return (
      <section className='bg-color bg-color--flat'>
        <div className='roulette-wrapper'>
          <div className='parent streamer-section alt-layout'>
            {/* === LEFT COLUMN: Game + Betting === */}
            <div className='alt-left-column'>
              <div ref={gameSectionRef} className='alt-game-section'>
                {activeCasinoGame
                  ? (
                    <BetBehindStreamerPanel />
                    )
                  : (
                    <GameSelectionGallery isHost onSelectGame={handleSelectGame} meetingId={meetingId} screenShareEnabled={screenShareEnabled} />
                    )}
              </div>
              <div className='alt-controls-bar'>
                <button
                  className={`alt-controls-bar__btn ${screenShareEnabled ? 'alt-controls-bar__btn--active' : ''}`}
                  onClick={handleToggleScreenShare}
                  title={screenShareEnabled ? 'Stop screen share' : 'Share screen'}
                >
                  <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                    <rect x='2' y='3' width='20' height='14' rx='2' ry='2' />
                    <line x1='8' y1='21' x2='16' y2='21' />
                    <line x1='12' y1='17' x2='12' y2='21' />
                  </svg>
                  {screenShareEnabled ? 'Sharing' : 'Share Screen'}
                </button>
                {activeCasinoGame && (
                  <>
                    <span className='alt-controls-bar__game-info'>
                      {activeCasinoGame.gameCode} — {activeViewerCount} viewer(s)
                    </span>
                    <button
                      className={`alt-controls-bar__btn alt-controls-bar__btn--danger ${hasPendingRound ? 'alt-controls-bar__btn--disabled' : ''}`}
                      onClick={() => !hasPendingRound && dispatch(betBehindDeselectGame({ meetingId }))}
                      disabled={hasPendingRound}
                      title={hasPendingRound ? 'Wait for the current round to settle' : 'End Game'}
                    >
                      {hasPendingRound ? 'Round in play...' : 'End Game'}
                    </button>
                  </>
                )}
              </div>
              <div className='alt-bottom-betting'>
                {renderLobbyLink()}
              </div>
            </div>

            {/* === RIGHT COLUMN: Webcam + Controls + Leaderboard === */}
            <div className='alt-right-column'>
              <div className='alt-webcam-section'>
                <div className='leftSection position-relative'>
                  <div className='leftSection-bg-streamer-side position-relative'>
                    <div
                      controls
                      ref={localVideoRef}
                      autoPlay playsInline muted
                      className={`${(mirrorVal === 'onlyPreview' || mirrorVal === 'both') ? 'mirror' : ''} h-100 w-100 object-fit-cover`}
                    />
                    {!showVideo && (
                      <div className='host-user-profile position-absolute w-100 h-100 d-flex align-items-center justify-content-center'>
                        <img src='/assets/images/video-back-2.png' alt='video back' style={{ width: '15%' }} />
                      </div>
                    )}
                  </div>
                  <div className='top-section position-absolute'>
                    <div className='d-flex flex-column stream-chat'>
                      <ChatSection isDelay propMeetingId={meetingId} />
                    </div>
                  </div>
                </div>
              </div>

              <div className='alt-controls-bar'>
                <button className='alt-controls-bar__btn' onClick={handleMute} title={mute ? 'Mute mic' : 'Unmute mic'}>
                  <img src={mute ? '/assets/images/mic.svg' : '/assets/images/unmute.svg'} alt='mic' />
                </button>
                <button className='alt-controls-bar__btn' onClick={handleToggleVideo} title={showVideo ? 'Hide camera' : 'Show camera'}>
                  <img src={showVideo ? '/assets/images/camera.svg' : '/assets/images/no-video.svg'} alt='camera' />
                </button>
                <button
                  className='alt-controls-bar__btn alt-controls-bar__btn--danger'
                  onClick={() => { handleStopStreaming() }}
                >
                  End Stream
                </button>
              </div>

              <div className='alt-bottom-leaderboard'>
                {renderLeaderboardHeader()}
                <LobbyWinsTable currentSelectedCurrencyType={currentSelectedCurrencyType} />
              </div>
            </div>
          </div>

          {atomicRouletteHostStreamEndedData &&
            <CommonPopup
              modalCloseHandler={() => {
                setTimeout(() => {
                  setAtomicRouletteHostStreamEndedData(!atomicRouletteHostStreamEndedData)
                  history.push(ROUTE_PATHS.CREATE_LIVE_ROOM)
                }, 2000)
              }}
              id='stream-end-modal'
              modalBodyClasses='p-0'
              modalDialogClass='stream-end-dialog justify-content-center'
              modalContentClass='stream-end-modal-content'
            >
              <StreamEndModal
                closeEndStreamPopup={() => {
                  handleStopStreaming()
                }}
                showStreamEndPopup={atomicRouletteHostStreamEndedData}
              />
            </CommonPopup>}

          {showFairnessHistoryModal && (
            <ProvableFairSection
              onClose={() => {
                setShowFairnessHistoryModal(false)
              }}
              serverSeed={lastRoundData?.serverSeedHash || ''}
              roundSeed={lastRoundData?.roundHash || ''}
              roundSignature={lastRoundData?.roundSignature || ''}
              nextSeed={lastRoundData?.nextServerSeedHash || ''}
              lastBetNumber={lastRoundData?.winningNumber || ''}
              result={provableFairResult}
              onClickVerify={handleVerifyFairness}
              isHistorySection
            />
          )}

          {showFairnessModal && (
            <ProvableFairSection
              onClose={() => {
                setShowFairnessModal(false)
                setProvableFairResult()
              }}
              serverSeed={selectedRoundSeeds?.serverSeedHash || ''}
              roundSeed={selectedRoundSeeds?.roundHash || ''}
              result={provableFairResult}
              onClickVerify={handleVerifyFairness}
            />)}
        </div>
      </section>
    )
  }

  /* ============================================
     Atomic Roulette Layout (original, unchanged)
     ============================================ */
  return (
    <section className='bg-color'>
      <div className='roulette-wrapper'>
        <div className='parent streamer-section'>
          <div className='d-flex gap-3 position-relative flex-column flex-lg-row'>
            <div className='leftSection position-relative'>
              <div className={`leftSection-bg-streamer-side position-relative ${hostWins?.win ? 'border-glow' : ''}`}>
                <div
                  controls
                  ref={localVideoRef}
                  autoPlay playsInline muted
                  className={`${(mirrorVal === 'onlyPreview' || mirrorVal === 'both') ? 'mirror' : ''} h-100 w-100 object-fit-cover`}
                />

                {
                  !showVideo &&
                    <div
                      className='host-user-profile position-absolute w-100 h-100 d-flex align-items-center justify-content-center'
                    >
                      <img src='/assets/images/video-back-2.png' alt='video back' style={{ width: '15%' }} />
                    </div>
                }
              </div>
              <div className='top-section position-absolute'>
                <div className='d-flex justify-content-between w-100 h-100'>
                  <StreamerChatSectionAndVideoControl
                    mute={mute}
                    handleMute={handleMute}
                    showVideo={showVideo}
                    handleToggleVideo={handleToggleVideo}
                    propMeetingId={meetingId}
                  />
                  <div className='endstream d-flex flex-column align-items-end'>
                    {activeGameId && !isDeselecting && (
                      <CommonButton
                        variant='outline'
                        label='Back to Games'
                        className='mb-2'
                        onClick={handleDeselectGame}
                      />
                    )}
                    <CommonButton
                      variant='outline'
                      label='End stream'
                      className='mb-3'
                      onClick={() => {
                        handleStopStreaming()
                      }}
                    />
                    {activeGameId && (
                      <>
                        <ul className='p-0 m-0 history-detail list-unstyled flex-1'>
                          {displayResult?.map((item, index) => (
                            <li
                              key={index} className={checkRouletteNumberColor(item?.result?.winningNumber)} onClick={() => {
                                setShowFairnessModal(true)
                                setSelectedRoundSeeds(item?.result)
                              }}
                            >
                              {item?.result?.winningNumber === 37 ? '00' : item?.result?.winningNumber}
                            </li>
                          )
                          )}
                          {showOlderWins?.map((item, index) => (
                            <li key={index} className='h-auto justify-content-end history-winning-number in-mobile'>
                              {item?.result?.winningNumber === 37 ? '00' : item?.result?.winningNumber}
                              <span className={`circle ${checkRouletteNumberColor(item?.result?.winningNumber)}`} />
                            </li>
                          ))}
                        </ul>

                        <div className='d-flex align-items-center w-100 justify-content-end'>
                          <p className='next-spin-text m-0'>
                            Next<br />
                            Spin
                          </p>
                          <label className='time' style={{ color: timeLeft <= 5 ? '#E14664' : '' }}>
                            <img src='/assets/images/glow-roulette.svg' alt='glow-roulette' />
                            {`: ${timeLeft < 10 ? '0' + timeLeft : timeLeft} s`}
                          </label>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Stats Section */}
            <div className='rightSection d-none d-lg-block'>
              <div className='right-section-content'>
                <div className='right-bottom-section'>
                  {renderLeaderboardHeader()}
                  <LobbyWinsTable currentSelectedCurrencyType={currentSelectedCurrencyType} />
                </div>
              </div>
            </div>
          </div>

        </div>

        {isDeselecting && (
          <div className='parent'>
            <div className='deselect-banner'>
              Last round — returning to game selection after this spin
            </div>
          </div>
        )}

        <div className='parent'>
          <div className='roulette-table-bet d-flex gap-3 position-relative '>
            <div className='table-roulette d-flex gap-3 flex-column'>
              <div className='d-flex gap-3 w-100 position-relative roulette-bet-table-wrapper'>
                {betLock && (
                  <div
                    className={`
                      position-absolute d-flex align-items-center w-100
                      justify-content-center mx-auto atomic-roulette-game-bg
                      ${betLock ? 'show-mobile-roulette' : 'show-mobile-roulette-delay'}
                      `}
                  >
                    <div
                      className='
                      align-items-center h-100 mx-0 gx-0
                      gx-lg-0 w-100 d-flex justify-content-center
                      mx-auto'
                    >
                      <div
                        className={`
                        ${betLock && !getIsThisFirstStream()
                          ? 'roulette-show w-100 d-lg-grid'
                          : 'd-none'}
                          col-auto col-lg-12 col-xl-auto
                          order-lg-1 order-xl-2 text-center
                          align-self-center  mx-auto
                          `}
                      >
                        <div
                          id='pixi-atomic-roulette-game' ref={loadPixiDivRef}
                          className='atomic-roulette-pixi-container ratio ratio-1x1'
                        />
                      </div>
                    </div>
                  </div>
                )}
                <div className='w-100 position-relative'>
                  <AtomicRouletteTable
                    isReadOnly={false}
                    isGameRunning={isGameRunning}
                    betAmount={betAmount}
                    setAmountLock={setAmountLock}
                    rouletteGameSetting={rouletteGameSetting}
                    betDetailsMap={betDetailsMap}
                    setBetDetailsMap={setBetDetailsMap}
                    selectedChip={selectedChip}
                    amountLock={amountLock}
                    setBetDetailsUndoSequence={setBetDetailsUndoSequence}
                    auth={!!user}
                    handleClearBets={handleClearBets}
                    handleUndoLastChip={handleUndoLastChip}
                    handleRecentRoundBets={handleRecentRoundBets}
                    rouletteResult={roundResult}
                    betLock={betLock}
                    timeLeft={timeLeft}
                    currentWalletBalance={currentWallet?.amount}
                    isCreatorMode={isCreatorModeEnabled}
                    creatorModeSelectedCurrency={currentWallet?.currencyId ? Number(currentWallet?.currencyId) : null}
                    isPreviousBetClean={isPreviousBetClean?.current}
                  />
                </div>
              </div>

              <div className={`d-lg-none px-3 ${!activeGameId ? 'game-not-selected-disabled' : ''}`}>
                <div className='d-flex gap-3 table-bet-section'>
                  <div className='bet-section position-relative'>
                    {betLock &&
                      <div className='overlay-state position-absolute d-flex flex-column justify-content-center align-items-center' />}
                    <HostBet {...renderHostBetProps} />
                  </div>
                </div>
              </div>
              {renderLobbyLink()}
            </div>

            <div className='right-section-mobile d-lg-none'>
              {renderLeaderboardHeader()}
              <LobbyWinsTable currentSelectedCurrencyType={currentSelectedCurrencyType} />
            </div>

            <div className={`d-none d-lg-block roulette-bet-section px-3 ${!activeGameId ? 'game-not-selected-disabled' : ''}`}>
              <div className='d-flex gap-3 table-bet-section'>
                <div className='bet-section'>
                  <HostBet {...renderHostBetProps} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {atomicRouletteHostStreamEndedData &&
          <CommonPopup
            modalCloseHandler={() => {
              setTimeout(() => {
                setAtomicRouletteHostStreamEndedData(!atomicRouletteHostStreamEndedData)
                history.push(ROUTE_PATHS.CREATE_LIVE_ROOM)
              }, 2000)
            }}
            id='stream-end-modal'
            modalBodyClasses='p-0'
            modalDialogClass='stream-end-dialog justify-content-center'
            modalContentClass='stream-end-modal-content'
          >
            <StreamEndModal
              closeEndStreamPopup={() => {
                handleStopStreaming()
              }}
              showStreamEndPopup={atomicRouletteHostStreamEndedData}
            />
          </CommonPopup>}

        {showFairnessHistoryModal && (
          <ProvableFairSection
            onClose={() => {
              setShowFairnessHistoryModal(false)
            }}
            serverSeed={lastRoundData?.serverSeedHash || ''}
            roundSeed={lastRoundData?.roundHash || ''}
            roundSignature={lastRoundData?.roundSignature || ''}
            nextSeed={lastRoundData?.nextServerSeedHash || ''}
            lastBetNumber={lastRoundData?.winningNumber || ''}
            result={provableFairResult}
            onClickVerify={handleVerifyFairness}
            isHistorySection
          />
        )}

        {showFairnessModal && (
          <ProvableFairSection
            onClose={() => {
              setShowFairnessModal(false)
              setProvableFairResult()
            }}
            serverSeed={selectedRoundSeeds?.serverSeedHash || ''}
            roundSeed={selectedRoundSeeds?.roundHash || ''}
            result={provableFairResult}
            onClickVerify={handleVerifyFairness}
          />)}
      </div>
    </section>
  )
}

export default StreamerGamePage

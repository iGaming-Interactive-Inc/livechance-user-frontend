import 'slick-carousel/slick/slick-theme.css'
import 'slick-carousel/slick/slick.css'
import '../StreamerGamePage/hostGame.scss'
import './playerGame.scss'

import { useState, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import '../../common-components/HostBet/HostBet.scss'
import ChatArea from './components/ChatArea'
import LiveStreamingWindow from './components/LiveStreamingWindow'
import AudioVisualizer from './components/LiveStreamingWindow/AudioVisualizer'
import useAtomicRouletteGameHooks from './hooks/useAtomicRouletteGameHooks'
import useLiveStreamingWindowHook from './hooks/useLiveStreamingWindowHook'

import CommonModal from '../../../../../components/CommonModal'
import { CommonButton } from '../../../../../components/CustomButton'
// import CustomSelect from '../../../../../components/CustomSelect'
import AtomicRouletteTable from '../../common-components/AtomicRouletteTable'
import BetBehindPanel from '../../common-components/BetBehindPanel'
import BetBehindEventFeed from '../../common-components/BetBehindEventFeed'
import HostBet from '../../common-components/HostBet'
import { checkRouletteNumberColor } from '../../utils/common-functions'
// import { DEFAULT_BETS_AMOUNT_OPTIONS, DEFAULT_BETS_OPTIONS } from '../../utils/constants'
import { useToast } from '../../../../../components/CustomAddToast'
import { ChipsIcon, ChipWithGlowIcon, LiveCashWithGlowIcon, NoteIcon } from '../../../../../icons'
import ProvableFairSection from '../../../../ProfileContentWrapper/ContentPage/ProvableFairSection'
import { createUserReport } from '../../redux/thunk/atomicRouletteGame'
import { checkFairnessService } from '../../services/atomicRouletteGame.service'
import { getIsThisFirstStream } from '../../utils/sessionStorage'
import HostTipModal from './components/HostTipModal'
import ReportModal from './components/ReportModal'

const PlayersGamePage = ({ meetingId: propMeetingId, ...props }) => {
  const {
    selectedWallet,
    betAmount,
    handleBetAmountChange,
    handleHalfBetAmount,
    handleDoubleBetAmount,
    handleTripleBetAmount,
    disableHalf,
    disableDouble,
    disableTriple,
    betLock,
    setAmountLock,
    rouletteGameSetting,
    betDetailsMap,
    setBetDetailsMap,
    selectedChip,
    amountLock,
    setBetDetailsUndoSequence,
    user,
    handleClearBets,
    handleUndoLastChip,
    hostWins,
    isGameRunning,
    setSelectedChip,
    activeTab,
    setActiveTab,
    displayResult,
    // currentDefaultBet,
    // currentDefaultBetAmount,
    // setCurrentDefaultBet,
    // setCurrentDefaultBetAmount,
    linkForUsers,
    handleCopyCode,
    autoBet,
    setAutoBet,
    // timeLeft,
    toggleMute,
    handleLikeDislike,
    likeDislike,
    muted,
    atomicRouletteHostEndedStreamData,
    setAtomicRouletteHostEndedStreamData,
    handleGoToGamesLobbyPage,
    showFairnessModal,
    setShowFairnessModal,
    redirectToLobbyPageTimer,
    // atomicRouletteTopWins,
    playerWins,
    mp4Setting,
    numberOfBets,
    setNumberOfBets,
    handleRecentRoundBets,
    roundResult,
    showOlderWins,
    currentWallet,
    timeLeft,
    currentSelectedCurrencyType,
    setCurrentSelectedCurrencyType,
    filteredData,
    // shouldShowWheel,
    kickedOut,
    handleKickedToGamesLobbyPage,
    provableFairResult,
    setProvableFairResult,
    selectedRoundSeeds,
    setSelectedRoundSeeds,
    showProvableFair,
    setShowProvableFair,
    lastRoundData,
    loadPixiDivRef,
    isPreviousBetClean,
    isDeselecting,
    isHydrating
  } = useAtomicRouletteGameHooks({ propMeetingId })

  const { addToast } = useToast()
  const { isGuestMode, guestWalletBalance } = useSelector(state => state?.embed)
  const guestBettingEnabled = isGuestMode && guestWalletBalance !== null
  const showBettingUI = useMemo(() => !isGuestMode || guestBettingEnabled, [isGuestMode, guestBettingEnabled])
  const [showReportModal, setShowReportModal] = useState(false)
  const {
    version, videoContainerRef, remoteStreamRef, mirrorVal,
    screenShareVideoRef, screenShareActive, screenShareMuted, toggleScreenShareMute,
    cameraOn: hostCameraOn
  } = useLiveStreamingWindowHook({ isMuted: muted, propMeetingId })
  const dispatch = useDispatch()
  const { activeGameId, streamProfile } = useSelector((state) => state.atomicRouletteGame)
  const { casinoGame: activeCasinoGame } = useSelector((state) => state.betBehind)
  const streamerId = streamProfile?.stream?.userId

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

  const handleSubmitReport = async (payload) => {
    try {
      await dispatch(createUserReport({ payload })).unwrap()
      addToast({ message: 'Report submitted successfully.', appearance: 'success' })
      setShowReportModal(false)
    } catch (error) {
      console.error('Error submitting report:', error)
      addToast({ message: 'Unable to submit report. Please try again.', appearance: 'error' })
    }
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
    handleHalfBetAmount,
    disableHalf,
    handleDoubleBetAmount,
    handleTripleBetAmount,
    disableDouble,
    disableTriple,
    selectedWallet,
    handleBetAmountChange,
    autoBet,
    setAutoBet,
    numberOfBets,
    setNumberOfBets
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
            key='currency-chips'
            className={`currency-item ${currentSelectedCurrencyType === 'Chips' ? 'active' : ''}`}
            onClick={() => setCurrentSelectedCurrencyType('Chips')} data-active
          >
            <span className='icon-bg'>
              <ChipsIcon />
            </span>
          </li>
          <li
            key='currency-note'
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

  const renderLeaderboardList = () => (
    <>
      <div className='d-flex justify-content-center gap-3 tabs-container'>
        {['Me', 'Wins', 'Totals'].map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      <ul className=' list-unstyled p-0 mb-0'>
        {filteredData?.length
          ? (
              filteredData?.map((bet) => {
                return (
                  <li key={bet?.id} className='d-flex justify-content-between w-100 align-items-center mb-2'>
                    <span id='winning-username'>
                      {bet?.user?.userName}
                    </span>
                    <span className={`${currentSelectedCurrencyType === 'Chips' ? 'blue-chip-icon' : 'green-chip-icon'}`}>
                      {currentSelectedCurrencyType === 'Chips'
                        ? <ChipWithGlowIcon style={{ width: '1.5rem', minWidth: '1.5rem', height: '1.5rem', minHeight: '1.5rem' }} />
                        : <LiveCashWithGlowIcon style={{ width: '1.5rem', minWidth: '1.5rem', height: '1.5rem', minHeight: '1.5rem' }} />}
                      {activeTab === 'Totals'
                        ? bet?.user?.totalWinningAmount
                        : bet?.winningAmount}
                    </span>
                  </li>
                )
              }))
          : (
            <li className='d-flex justify-content-between w-100 align-items-center mb-2' key='fallback'>
              <span />
            </li>
            )}
      </ul>
    </>
  )

  const renderActionButtons = ({ showFairness = true } = {}) => (
    <div className='game-setting d-flex gap-lg-5 gap-3 flex-column flex-md-row mb-3 justify-content-between px-3'>
      <div>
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
        {!isGuestMode && (
          <div className='function-btn'>
            <ul className=' list-unstyled d-flex text-light gap-1'>
              <li className='d-flex gap-3' key='like'>
                <button
                  className={`${likeDislike === true && likeDislike !== null ? 'active' : ''} like `}
                  onClick={() => handleLikeDislike(likeDislike === true ? null : true)}
                >
                  <img src='/assets/images/like.svg' alt='like' />
                  Like
                </button>
              </li>
              <li className='d-flex gap-3' key='dislike'>
                <button
                  className={`${likeDislike === false && likeDislike !== null ? 'active' : ''}  dislike`}
                  onClick={() => handleLikeDislike(likeDislike === false ? null : false)}
                >
                  <img src='/assets/images/dislike.svg' alt='dislike' />
                  Dislike
                </button>
              </li>
              <li className='d-flex gap-3' key='report'>
                <button className='report' onClick={() => setShowReportModal(true)}>
                  <img src='/assets/images/report.svg' alt='report' />
                  Report
                </button>
              </li>
              {showFairness && (
                <li className='d-flex gap-3' key='fairness'>
                  <button className='fairness' onClick={() => setShowFairnessModal(true)}>
                    <img src='/assets/images/fairness.svg' alt='fairness' />
                    Fairness
                  </button>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  )

  /* ============================================
     Alternate Layout (Selection Menu + Tequity)
     ============================================ */
  if (isAlternateLayout) {
    return (
      <>
        <section className='bg-color bg-color--flat'>
          <div className='roulette-wrapper'>
            <div className='parent player-section alt-layout'>
              {/* === LEFT COLUMN: Game + Betting === */}
              <div className='alt-left-column'>
                <div className='alt-game-section'>
                  <div className='alt-screen-share w-100 position-relative'>
                    <div ref={screenShareVideoRef} className='alt-screen-share__video' />
                    {screenShareActive && (
                      <button onClick={toggleScreenShareMute} className='alt-screen-share__mute-btn'>
                        {screenShareMuted
                          ? (<img src='/assets/images/no-sound.svg' alt='unmute' />)
                          : (<img src='/assets/images/sound.svg' alt='mute' />)}
                      </button>
                    )}
                    {!screenShareActive && (
                      <div className='alt-screen-share__waiting'>
                        <div className='alt-screen-share__waiting-cards'>
                          <div className='alt-screen-share__waiting-card' style={{ animationDelay: '0s' }}>
                            <img src='/assets/images/banner/PlinkoGame.png' alt='' />
                          </div>
                          <div className='alt-screen-share__waiting-card' style={{ animationDelay: '0.15s' }}>
                            <img src='/assets/images/banner/MinesGame.png' alt='' />
                          </div>
                          <div className='alt-screen-share__waiting-card alt-screen-share__waiting-card--center' style={{ animationDelay: '0.3s' }}>
                            <img src='/assets/images/banner/AtomicRouletteGame.png' alt='' />
                          </div>
                          <div className='alt-screen-share__waiting-card' style={{ animationDelay: '0.45s' }}>
                            <img src='/assets/images/banner/LimboGame.png' alt='' />
                          </div>
                          <div className='alt-screen-share__waiting-card' style={{ animationDelay: '0.6s' }}>
                            <img src='/assets/images/banner/BlackjackGame.png' alt='' />
                          </div>
                        </div>
                        <div className='alt-screen-share__waiting-cursor'>
                          <svg width='20' height='20' viewBox='0 0 24 24' fill='none'>
                            <path d='M5 3l14 8.5L12 14l-2.5 7L5 3z' fill='#fff' stroke='#010813' strokeWidth='1.5' />
                          </svg>
                        </div>
                        <span className='alt-screen-share__waiting-text'>
                          {activeCasinoGame ? 'Host is setting up the game' : 'Host is picking a game'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                {activeCasinoGame && <BetBehindEventFeed />}
                {activeCasinoGame && (
                  <div className='alt-bottom-betting'>
                    <BetBehindPanel meetingId={propMeetingId} streamerId={streamerId} />
                  </div>
                )}
                {!activeCasinoGame && renderActionButtons({ showFairness: false })}
              </div>

              {/* === RIGHT COLUMN: Webcam + Chat === */}
              <div className='alt-right-column'>
                <div className={`alt-webcam-section ${hostCameraOn ? '' : 'alt-webcam-section--hidden'}`}>
                  <div className='leftSection position-relative'>
                    <div className='leftSection-bg position-relative'>
                      <LiveStreamingWindow
                        playerWins={playerWins}
                        mp4Setting={mp4Setting}
                        isMuted={muted}
                        videoContainerRef={videoContainerRef}
                        version={version}
                        mirrorVal={mirrorVal}
                        cameraOn={hostCameraOn}
                        remoteStreamRef={remoteStreamRef}
                      />
                    </div>
                    {hostCameraOn && (
                      <div className='top-section position-absolute'>
                        <div className='d-flex justify-content-between h-100'>
                          <div className='d-flex flex-column'>
                            {!isGuestMode && <HostTipModal />}
                            <div className='volume-up-down'>
                              <button onClick={toggleMute} className='bg-transparent border-0 p-0'>
                                {muted
                                  ? (<img src='/assets/images/no-sound.svg' alt='unmute' style={{ width: '19px', height: '17px' }} />)
                                  : (<img src='/assets/images/sound.svg' alt='mute' style={{ width: '19px', height: '17px' }} />)}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                {!hostCameraOn && (
                  <div className='alt-audio-bar'>
                    <AudioVisualizer streamRef={remoteStreamRef} />
                    <button onClick={toggleMute} className='alt-audio-bar__mute-btn'>
                      {muted
                        ? (<img src='/assets/images/no-sound.svg' alt='unmute' />)
                        : (<img src='/assets/images/sound.svg' alt='mute' />)}
                    </button>
                  </div>
                )}
                <div className='alt-bottom-chat'>
                  <ChatArea propMeetingId={propMeetingId} />
                </div>
              </div>
            </div>
            {activeCasinoGame && renderActionButtons({ showFairness: false })}

            {kickedOut && (
              <CommonModal
                show={kickedOut}
                onClose={() => handleKickedToGamesLobbyPage(false)}
                title={<img src='/assets/images/logo/logo.svg' alt='logo' />}
                footer
              >
                <div className='modal-content-body'>
                  <span className='heading'>Host left ?</span>
                  <h3>Live stream has ended.</h3>
                  <p className='context'>Redirecting to lobby list in:</p>
                  <div>
                    <img src='/assets/images/glow-roulette.svg' alt='glow-roulette' />
                    <span className='time'>{`${redirectToLobbyPageTimer} Sec`}</span>
                  </div>
                </div>
                <CommonButton label='Back to lobby list' variant='outline' onClick={() => handleKickedToGamesLobbyPage()} />
              </CommonModal>
            )}
            {atomicRouletteHostEndedStreamData && (
              <CommonModal
                show={atomicRouletteHostEndedStreamData}
                onClose={() => setAtomicRouletteHostEndedStreamData(false)}
                title={<img src='/assets/images/logo/logo.svg' alt='logo' />}
                footer
              >
                <div className='modal-content-body'>
                  <span className='heading'>Host left ?</span>
                  <h3>Live stream has ended.</h3>
                  <p className='context'>Redirecting to lobby list in:</p>
                  <div>
                    <img src='/assets/images/glow-roulette.svg' alt='glow-roulette' />
                    <span className='time'>{`${redirectToLobbyPageTimer} Sec`}</span>
                  </div>
                </div>
                <CommonButton label='Back to lobby list' variant='outline' onClick={() => handleGoToGamesLobbyPage()} />
              </CommonModal>
            )}
            {showReportModal && (
              <ReportModal show={showReportModal} onClose={() => setShowReportModal(false)} onSubmit={handleSubmitReport} />
            )}
          </div>
        </section>
      </>
    )
  }

  /* ============================================
     Atomic Roulette Layout (original, unchanged)
     ============================================ */
  return (
    <>
      <section className='bg-color'>
        <div className='roulette-wrapper'>
          <div className='parent player-section'>
            <div className='d-flex gap-3 position-relative flex-column flex-lg-row'>
              <div className='leftSection position-relative'>
                <div className={`leftSection-bg position-relative ${hostWins?.win ? 'border-glow' : ''}`}>
                  <LiveStreamingWindow
                    playerWins={playerWins}
                    mp4Setting={mp4Setting}
                    isMuted={muted}
                    videoContainerRef={videoContainerRef}
                    version={version}
                    mirrorVal={mirrorVal}
                    cameraOn={hostCameraOn}
                    remoteStreamRef={remoteStreamRef}
                  />
                </div>
                <div className='top-section position-absolute'>
                  <div className='d-flex justify-content-between h-100'>
                    <div className='d-flex flex-column stream-chat'>
                      {!isGuestMode && <HostTipModal />}
                      <div className='volume-up-down'>
                        <button onClick={toggleMute} className='bg-transparent border-0 p-0'>
                          {muted
                            ? (<img src='/assets/images/no-sound.svg' alt='unmute' style={{ width: '19px', height: '17px' }} />)
                            : (<img src='/assets/images/sound.svg' alt='mute' style={{ width: '19px', height: '17px' }} />)}
                        </button>
                      </div>
                      <ChatArea propMeetingId={propMeetingId} maxChars={30} />
                    </div>

                    {activeGameId && !isDeselecting && (
                      <div className='d-flex flex-column align-items-end'>
                        <div className='endstream d-flex flex-column align-items-end'>
                          <ul className='p-0 m-0 history-detail list-unstyled'>
                            {displayResult?.map((item, index) => (
                              <li
                                key={index}
                                className={checkRouletteNumberColor(item?.result?.winningNumber)}
                                onClick={() => { setShowProvableFair(true); setSelectedRoundSeeds(item?.result) }}
                              >
                                {item?.result?.winningNumber === 37 ? '00' : item?.result?.winningNumber}
                              </li>
                            ))}
                            {showOlderWins?.map((item, index) => (
                              <li key={index} className='h-auto history-winning-number in-mobile'>
                                {item?.result?.winningNumber === 37 ? '00' : item?.result?.winningNumber}
                                <span className={`circle ${checkRouletteNumberColor(item?.result?.winningNumber)}`} />
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className='d-flex align-items-end w-100 justify-content-end'>
                          <p className='next-spin-text m-0'>Next<br />Spin</p>
                          <label className='time' style={{ color: timeLeft <= 5 ? '#E14664' : '' }}>
                            <img src='/assets/images/glow-roulette.svg' alt='glow-roulette' />
                            {`: ${timeLeft < 10 ? '0' + timeLeft : timeLeft} s`}
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className='player-right-section d-none d-lg-block'>
                {renderLeaderboardHeader()}
                {renderLeaderboardList()}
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
              <div className='table-roulette d-flex gap-2 flex-column'>
                <div className='d-flex gap-3 w-100 position-relative'>
                  {betLock && !getIsThisFirstStream() && (
                    <div className={`position-absolute d-flex align-items-center w-100 justify-content-center mx-auto atomic-roulette-game-bg ${betLock ? 'show-mobile-roulette' : 'show-mobile-roulette-delay'}`}>
                      <div className='align-items-center h-100 mx-0 gx-0 gx-lg-0 w-100 d-flex justify-content-center mx-auto'>
                        <div className={`${betLock ? 'roulette-show w-100 d-lg-grid' : 'd-none'} col-auto col-lg-12 col-xl-auto order-lg-1 order-xl-2 text-center align-self-center  mx-auto`}>
                          <div
                            id='pixi-atomic-roulette-game'
                            ref={loadPixiDivRef}
                            className='atomic-roulette-pixi-container ratio ratio-1x1'
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  <div className='w-100 position-relative'>
                    <AtomicRouletteTable
                      rouletteResult={roundResult}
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
                      auth={!!user || guestBettingEnabled}
                      handleClearBets={handleClearBets}
                      handleUndoLastChip={handleUndoLastChip}
                      handleRecentRoundBets={handleRecentRoundBets}
                      betLock={betLock}
                      timeLeft={timeLeft}
                      currentWalletBalance={guestBettingEnabled ? guestWalletBalance : currentWallet?.amount}
                      isPreviousBetClean={isPreviousBetClean}
                    />
                  </div>
                </div>

                {showBettingUI && (
                  <div className={`d-lg-none mt-0 px-3${!activeGameId ? ' game-not-selected-disabled' : ''}`}>
                    <div className='d-flex gap-3 table-bet-section flex-column flex-lg-row manual-autobet'>
                      <div className='bet-section position-relative'>
                        {betLock &&
                          <div className='overlay-state position-absolute d-flex flex-column justify-content-center align-items-center' />}
                        <HostBet {...renderHostBetProps} />
                      </div>
                    </div>
                  </div>
                )}
                {isGuestMode && !guestBettingEnabled && (
                  <div className='d-flex justify-content-center align-items-center py-3'>
                    <span style={{ color: '#888', fontSize: '14px' }}>Sign up to play</span>
                  </div>
                )}
                {renderActionButtons()}
              </div>

              <div className='rightSection right-section-mobile d-lg-none px-3'>
                {renderLeaderboardHeader()}
                {renderLeaderboardList()}
              </div>

              {showBettingUI && (
                <div className={`d-none d-lg-block roulette-bet-section${!activeGameId ? ' game-not-selected-disabled' : ''}`}>
                  <div className='d-flex gap-3 table-bet-section flex-column flex-lg-row manual-autobet'>
                    <div className='bet-section'>
                      <HostBet {...renderHostBetProps} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {kickedOut && (
              <CommonModal
                show={kickedOut}
                onClose={() => handleKickedToGamesLobbyPage(false)}
                title={<img src='/assets/images/logo/logo.svg' alt='logo' />}
                footer
              >
                <div className='modal-content-body'>
                  <span className='heading'>Host left ?</span>
                  <h3>Live stream has ended.</h3>
                  <p className='context'>Redirecting to lobby list in:</p>
                  <div>
                    <img src='/assets/images/glow-roulette.svg' alt='glow-roulette' />
                    <span className='time'>{`${redirectToLobbyPageTimer} Sec`}</span>
                  </div>
                </div>
                <CommonButton label='Back to lobby list' variant='outline' onClick={() => handleKickedToGamesLobbyPage()} />
              </CommonModal>
            )}
            {atomicRouletteHostEndedStreamData && (
              <CommonModal
                show={atomicRouletteHostEndedStreamData}
                onClose={() => setAtomicRouletteHostEndedStreamData(false)}
                title={<img src='/assets/images/logo/logo.svg' alt='logo' />}
                footer
              >
                <div className='modal-content-body'>
                  <span className='heading'>Host left ?</span>
                  <h3>Live stream has ended.</h3>
                  <p className='context'>Redirecting to lobby list in:</p>
                  <div>
                    <img src='/assets/images/glow-roulette.svg' alt='glow-roulette' />
                    <span className='time'>{`${redirectToLobbyPageTimer} Sec`}</span>
                  </div>
                </div>
                <CommonButton label='Back to lobby list' variant='outline' onClick={() => handleGoToGamesLobbyPage()} />
              </CommonModal>
            )}
            {showFairnessModal && (
              <ProvableFairSection
                onClose={() => { setShowFairnessModal(false) }}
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
            {showReportModal && (
              <ReportModal show={showReportModal} onClose={() => setShowReportModal(false)} onSubmit={handleSubmitReport} />
            )}
            {showProvableFair &&
              <ProvableFairSection
                onClose={() => { setShowProvableFair(false); setProvableFairResult() }}
                serverSeed={selectedRoundSeeds?.serverSeedHash || ''}
                roundSeed={selectedRoundSeeds?.roundHash || ''}
                result={provableFairResult}
                onClickVerify={handleVerifyFairness}
              />}
          </div>
        </div>
      </section>
    </>
  )
}

export default PlayersGamePage

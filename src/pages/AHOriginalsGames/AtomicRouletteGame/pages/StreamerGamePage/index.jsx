import { useEffect, useRef, useState } from 'react'
import { useHistory } from 'react-router-dom'

import useAtomicRouletteHooks from './hooks/useAtomicRouletteHooks'
import useLiveStreamingHook from './hooks/useLiveStreamingHook'
import './hostGame.scss'

import StreamEndModal from './components/StreamEndModal'

import { ROUTE_PATHS } from '../../../../../utils/constants'
import AtomicRouletteTable from '../../common-components/AtomicRouletteTable'
import HostBet from '../../common-components/HostBet'
import { useUtcTime } from '../../game-helper/useUtcTime'
import { checkRouletteNumberColor } from '../../utils/common-functions'
import { DEFAULT_BETS_AMOUNT_OPTIONS, DEFAULT_BETS_OPTIONS } from '../../utils/constants'
import ChatSection from './components/ChatSection'
import { CommonButton } from '../../../../../components/CustomButton'
import CustomSelect from '../../../../../components/CustomSelect'
import CommonModal from '../../../../../components/CommonModal'
import CommonPopup from '../../../../../components/CommonPopup'
import { ChipsIcon, ClosedIcn, NoteIcon } from '../../../../../icons'

const StreamerGamePage = () => {
  const {
    localVideoRef,
    mirrorVal,
    handleStopStreaming,
    hideVideo,
    // numberOfUsers,
    mute,
    handleMute,
    handleHideVideo
  } = useLiveStreamingHook()

  const {
    user,
    betAmount,
    rouletteResult,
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
    setSelectedChip,
    betDetails,
    selectedWallet,
    handleBetAmountChange,
    betLock,
    displayResult,
    isGameRunning,
    hostWins,
    atomicRouletteHostStreamEndedData,
    setAtomicRouletteHostStreamEndedData,
    linkForUsers,
    handleCopyCode,
    currentDefaultBet,
    currentDefaultBetAmount,
    setCurrentDefaultBet,
    setCurrentDefaultBetAmount,
    autoBet,
    setAutoBet,
    atomicRouletteTopWins,
    numberOfBets,
    setNumberOfBets,
    handleRecentRoundBets,
    loadPixiDivRef
  } = useAtomicRouletteHooks()
  console.log('✌️currentDefaultBet --->', currentDefaultBet)
  console.log('✌️currentDefaultBetAmount --->', currentDefaultBetAmount)

  const history = useHistory()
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

  const [activeTab, setActiveTab] = useState("Wins");

  const tipSuccess = false

  return (
    <section className='bg-color'>
      <div className='roulette-wrapper'>
        <div className='parent'>
          <div className='d-flex gap-3 position-relative flex-column flex-lg-row'>
            <div className='leftSection position-relative'>
              <div className={`leftSection-bg position-relative ${hostWins?.win ? 'border-glow' : ''}`}>
                <div
                  controls
                  ref={localVideoRef}
                  autoPlay playsInline muted
                  className={`${(mirrorVal === 'onlyPreview' || mirrorVal === 'both') ? 'mirror' : ''} h-100 w-100 object-fit-cover`}
                />

                {
                  !hideVideo &&
                  <div className='host-user-profile position-absolute w-100 h-100 d-flex align-items-center justify-content-center'>
                    <img src='/assets/images/video-back-2.png' alt='video back' style={{ width: '15%' }} />
                  </div>
                }
              </div>
              <div className='top-section position-absolute'>
                <div className='tip-section'>
                  <button className='tip-button'>
                    TIP
                  </button>
                  {
                    tipSuccess ?
                      (<div className='tip-host-model'>
                        <div className='host-model-heading'>
                          <p>
                            Tip host
                          </p>
                          <button className='hot-model-close'>
                            ESC <ClosedIcn />
                          </button>
                        </div>

                        <div className='tip-amt-section'>
                          <label>
                            Tip Amount
                          </label>
                          <input type='text' />
                        </div>
                        <button className='share-tip-button'>
                          Share Tip
                        </button>
                      </div>)
                      :
                      (
                        <div className='tip-success-model'>
                          <p className='amount'>
                            1000
                            <span className='icon-bg'>
                              <ChipsIcon />
                            </span>
                          </p>
                          <small>
                            Successfully sent to:
                          </small>
                          <p className='user-name'>
                            User Name
                          </p>
                        </div>
                      )
                  }
                </div>
                <div className='d-flex justify-content-between w-100 h-100'>
                  <div>
                    <img src='/assets/images/info-icon.svg' alt='info icon' />
                  </div>
                  <div className='endstream d-flex flex-column align-items-end'>
                    <CommonButton
                      variant='outline'
                      label='End stream'
                      className='mb-3'
                      onClick={() => {
                        handleStopStreaming()
                      }}
                    />
                    <ul className='p-0 m-0 history-detail list-unstyled'>
                      {displayResult?.map((item, index) => (
                        <li key={index} className={checkRouletteNumberColor(item?.result?.winningNumber)}>
                          {item?.result?.winningNumber === 37 ? '00' : item?.result?.winningNumber}
                        </li>
                      )
                      )}
                      <li>
                        26
                        <span className='circle'></span>
                      </li>
                      <li>
                        26
                        <span className='circle'></span>
                      </li>
                      <li>
                        26
                        <span className='circle'></span>
                      </li>
                      <li>
                        26
                        <span className='circle'></span>
                      </li>
                      <li>
                        26
                        <span className='circle'></span>
                      </li>
                    </ul>
                  </div>
                </div>

                <ChatSection />

                <div className='d-flex justify-content-between host-footer align-items-center'>
                  <div className='w-100'>
                    <ul className='p-0 m-0 d-flex gap-4 list-unstyled'>
                      <li>
                        {!mute
                          ? <img src='/assets/images/unmute.svg' alt='mic' onClick={() => { handleMute() }} />
                          : <img src='/assets/images/mic.svg' alt='mic' onClick={() => { handleMute() }} />}
                      </li>
                      <li>
                        {!hideVideo
                          ? <img src='/assets/images/no-video.svg' alt='camera' onClick={() => { handleHideVideo() }} />
                          : <img src='/assets/images/camera.svg' alt='camera' onClick={() => { handleHideVideo() }} />}
                      </li>
                    </ul>
                  </div>

                  <div className='d-flex align-items-center w-100 justify-content-end'>
                    <p className='next-spin-text m-0'>
                      Next<br />
                      Spin
                    </p>
                    <label className='time' style={{ color: timeLeft <= 5 ? '#E14664' : '' }}>
                      <img src='/assets/images/glow-roulette.svg' alt='glow-roulette' />
                      {`: ${timeLeft < 10 ? '0' + timeLeft : timeLeft} sec`}
                    </label>
                  </div>
                </div>

              </div>
            </div>

            {/* Live Stats Section */}
            <div className='rightSection d-none d-lg-block'>
              <div className='d-flex justify-content-between align-items-center'>
                <h3 className='mb-3'>
                  <img src='/assets/images/live-wins.svg' alt='live-wins' className='me-2' />
                  Lobby Wins
                </h3>

                <div className='currency-tab'>
                  <ul className='d-flex justify-content-center list-unstyled'>
                    <li className='active'>
                      <span className='icon-bg'>
                        <ChipsIcon />
                      </span>
                    </li>
                    <li>
                      <span className='icon-bg2'>
                        <NoteIcon />
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="d-flex justify-content-center gap-3 tabs-container">
                {["Me", "Wins", "Totals"].map((tab) => (
                  <button
                    key={tab}
                    className={`tab-btn ${activeTab === tab ? "active" : ""}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <ul className=' list-unstyled p-0 mb-4'>
                {atomicRouletteTopWins?.rows && atomicRouletteTopWins?.rows?.map((bet) => (
                  <li key={bet?.id} className='d-flex justify-content-between w-100 align-items-center mb-3 '>
                    <span>
                      {bet?.user?.userName}
                    </span>
                    <span>
                      <img src='/assets/images/live-wins.svg' alt='live-wins' className='me-3' />
                      {bet?.winningAmount ? bet?.winningAmount : 0}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>

        <div className='parent'>
          <div className='d-flex gap-3 position-relative flex-column flex-xl-row'>
            <div className='d-flex gap-3 w-100 flex-column'>
              <div className='d-flex gap-3 w-100'>
                <div className={`roulette-game-bg ${betLock && shouldShowWheel.current ? 'show-mobile-roulette' : 'show-mobile-roulette-delay'}`}>
                  <div className='align-items-center h-100 mx-0 gx-0 gx-lg-0'>
                    <div className={`${betLock && shouldShowWheel.current ? 'roulette-show' : 'd-none'} col-auto col-lg-12 col-xl-auto order-lg-1 order-xl-2 text-center align-self-center roulette-pixi-box d-lg-grid mx-auto`}>
                      <div id='pixi-atomic-roulette-game' ref={loadPixiDivRef} className='roulette-pixi-container ratio ratio-1x1' />
                    </div>
                  </div>
                </div>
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
                    handleClearBets={handleClearBets} s
                    handleUndoLastChip={handleUndoLastChip}
                    handleRecentRoundBets={handleRecentRoundBets}
                    rouletteResult={rouletteResult}
                    betLock={betLock}
                    timeLeft={timeLeft}
                  />
                </div>
              </div>

              <div className='d-lg-none'>
                <div className='d-flex gap-3 table-bet-section'>
                  <div className='bet-section'>
                    <HostBet
                      isGameRunning={isGameRunning}
                      betLock={betLock}
                      rouletteGameSetting={rouletteGameSetting}
                      setSelectedChip={setSelectedChip}
                      selectedChip={selectedChip}
                      betAmount={betAmount}
                      betDetails={betDetails}
                      handleHalfBetAmount={handleHalfBetAmount}
                      disableHalf={disableHalf}
                      handleDoubleBetAmount={handleDoubleBetAmount}
                      handleTripleBetAmount={handleTripleBetAmount}
                      disableDouble={disableDouble}
                      selectedWallet={selectedWallet}
                      handleBetAmountChange={handleBetAmountChange}
                      autoBet={autoBet}
                      setAutoBet={setAutoBet}
                      numberOfBets={numberOfBets}
                      setNumberOfBets={setNumberOfBets}
                    />
                  </div>
                </div>
              </div>
              <div className='game-setting d-flex gap-lg-5 gap-3 flex-column flex-md-row mb-3 justify-content-between'>
                <div>
                  <p className='content'>
                    Game Setting
                  </p>
                  <div className='d-flex align-items-center gap-5 mb-3'>
                    <label>
                      Default Bet
                    </label>
                    <div className='default-select'>
                      <CustomSelect
                        value={currentDefaultBet?.label}
                        options={DEFAULT_BETS_OPTIONS}
                        placeholder='Select Default Bet'
                        defaultValue={DEFAULT_BETS_OPTIONS.find(obj => obj.label === currentDefaultBet?.label)}
                        onChange={(e) => {
                          setCurrentDefaultBet(e)
                        }}
                        disabled={betLock}
                      />
                    </div>
                  </div>

                  <div className='d-flex align-items-center gap-5'>
                    <label>
                      Default Amount
                    </label>
                    <div className='default-select'>
                      <CustomSelect
                        value={currentDefaultBetAmount?.label}
                        options={DEFAULT_BETS_AMOUNT_OPTIONS}
                        placeholder='Select Default Bet amount'
                        defaultIcon='true'
                        defaultValue={DEFAULT_BETS_AMOUNT_OPTIONS.find(obj => obj.label === currentDefaultBetAmount?.label)}
                        onChange={(e) => {
                          setCurrentDefaultBetAmount(e)
                        }}
                        disabled={betLock}
                      />
                    </div>
                  </div>
                </div>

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
                </div>
              </div>
            </div>

            <div className='d-lg-none mb-3 rightSection'>
              <h3 className='mb-3'>
                <img src='/assets/images/live-wins.svg' alt='live-wins' className='me-2' />
                Lobby Wins
              </h3>
              <ul className=' list-unstyled p-0 mb-4'>
                {atomicRouletteTopWins?.rows && atomicRouletteTopWins?.rows?.map((bet) => (
                  <li key={bet?.id} className='d-flex justify-content-between w-100 align-items-center mb-3 '>
                    <span>
                      {bet?.user?.userName}
                    </span>
                    <span>
                      <img src='/assets/images/live-wins.svg' alt='live-wins' className='me-3' />
                      {bet?.winningAmount ? bet?.winningAmount : 0}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className='d-none d-lg-block'>
              <div className='d-flex gap-3 table-bet-section'>
                <div className='bet-section'>
                  <HostBet
                    isGameRunning={isGameRunning}
                    betLock={betLock}
                    rouletteGameSetting={rouletteGameSetting}
                    setSelectedChip={setSelectedChip}
                    selectedChip={selectedChip}
                    betAmount={betAmount}
                    betDetails={betDetails}
                    handleHalfBetAmount={handleHalfBetAmount}
                    disableHalf={disableHalf}
                    handleDoubleBetAmount={handleDoubleBetAmount}
                    handleTripleBetAmount={handleTripleBetAmount}
                    disableDouble={disableDouble}
                    selectedWallet={selectedWallet}
                    handleBetAmountChange={handleBetAmountChange}
                    autoBet={autoBet}
                    setAutoBet={setAutoBet}
                    numberOfBets={numberOfBets}
                    setNumberOfBets={setNumberOfBets}
                  />
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Stream Ended modal design */}

        <CommonModal
          // show={show}
          // onClose={() => setShow(false)}
          title={<img src='/assets/images/logo/logo.svg' alt='logo' />}
          footer
        >
          <div className='modal-content-body'>

            <h3>
              Stream ended.
            </h3>
            <p className='context'>
              Stream ends in:<br />
              Thank you for playing.
            </p>
            <div>
              <img src='/assets/images/glow-roulette.svg' alt='glow-roulette' />
              <span className='time'>
                9 Sec<br />
                Quick stats:
              </span>
            </div>
            <label className='stream-ending'>
              Stats will display after ending stream.
            </label>
            <div>
              <div className='live-time'>
                <small>
                  Time live
                </small>
                <p>
                  05:53:22
                </p>
              </div>

              <div className='total-player'>
                <small>
                  Total players
                </small>
                <p>
                  45
                </p>
              </div>

              <div className='total-player'>
                <small>
                  Players total play
                </small>
                <div className='d-flex gap-4'>
                  <p className='d-flex gap-3 number-count mb-0 align-items-center'>
                    <span>
                      25215.00
                    </span>
                    <img src='/assets/images/glow-roulette.svg' alt='glow-roulette' />
                  </p>

                  <p className='d-flex gap-3 number-count mb-0 align-items-center'>
                    <span>
                      25215.00
                    </span>
                    <img src='/assets/images/glow-roulette.svg' alt='glow-roulette' />
                  </p>
                </div>
              </div>
            </div>
          </div>
          <CommonButton
            label='Host another lobby'
            variant='primary'
            className='mb-3 mt-3 w-100 border-0'
          />

          <CommonButton
            label='Back to lobby list'
            variant='outline'
          />
        </CommonModal>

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
      </div>
    </section>

  )
}

export default StreamerGamePage

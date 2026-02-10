import { useEffect, useState } from 'react'
import { useHistory } from 'react-router-dom'

import useAtomicRouletteHooks from './hooks/useAtomicRouletteHooks'
import useLiveStreamingHook from './hooks/useLiveStreamingHook'
import './hostGame.scss'

import StreamEndModal from './components/StreamEndModal'

import CommonPopup from '../../../../../components/CommonPopup'
import CurrencySelector from '../../../../../components/CurrencySelector'
import { CommonButton } from '../../../../../components/CustomButton'
import { ChipsIcon, ChipWithGlowIcon, LiveCashWithGlowIcon, NoteIcon } from '../../../../../icons'
import { ROUTE_PATHS } from '../../../../../utils/constants'
import ProvableFairSection from '../../../../ProfileContentWrapper/ContentPage/ProvableFairSection'
import AtomicRouletteTable from '../../common-components/AtomicRouletteTable'
import HostBet from '../../common-components/HostBet'
import { useUtcTime } from '../../game-helper/useUtcTime'
import { checkFairnessService } from '../../services/atomicRouletteGame.service'
import { checkRouletteNumberColor } from '../../utils/common-functions'
import { getIsThisFirstStream } from '../../utils/sessionStorage'
import ChatSection from './components/ChatSection'

const StreamerGamePage = () => {
  const {
    localVideoRef,
    mirrorVal,
    handleStopStreaming,
    hideVideo,
    mute,
    handleMute,
    handleHideVideo
  } = useLiveStreamingHook()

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
    atomicRouletteTopWins,
    numberOfBets,
    setNumberOfBets,
    handleRecentRoundBets,
    loadPixiDivRef,
    showOlderWins,
    currentWallet,
    isCreatorModeEnabled,
    handleSetCreatorModeWallet,
    creatorModeSelectedWallet,
    liveCashWallet,
    blueChipWallet,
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
    isPreviousBetClean
  } = useAtomicRouletteHooks()

  const history = useHistory()
  const time = useUtcTime()

  const utcSeconds = time.getUTCSeconds()
  const utcMilliseconds = time.getUTCMilliseconds()
  const nextTarget = utcSeconds < 30 ? 30 : 60

  const msLeft = (nextTarget - utcSeconds) * 1000 - utcMilliseconds
  const timeLeft = Math.ceil(msLeft / 1000)

  // const shouldShowWheel = useRef(false)
  // useEffect(() => {
  //   if (+timeLeft === 25) {
  //     shouldShowWheel.current = true
  //   }
  // }, [timeLeft])

  const userName = user?.userName
  const [activeTab, setActiveTab] = useState('Wins')
  const [currentSelectedCurrencyType, setCurrentSelectedCurrencyType] = useState(currentWallet?.currencyId === '1' ? 'Note' : 'Chips')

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

  // Get filtered data depending on tab
  const getFilteredData = () => {
    if (activeTab === 'Me') {
      return atomicRouletteTopWins?.rows?.filter(
        bet =>
          bet?.user?.userName === userName &&
          Number(bet?.currencyId) === Number(currentSelectedCurrencyType === 'Chips' ? '2' : '1')
      )
    }

    if (activeTab === 'Wins') {
      return atomicRouletteTopWins?.rows?.filter(
        bet => Number(bet?.currencyId) === Number(currentSelectedCurrencyType === 'Chips' ? '2' : '1')
      )
    }

    if (activeTab === 'Totals') {
      return atomicRouletteTopWins?.totalsRows?.filter(
        bet => Number(bet?.user?.currencyId) === Number(currentSelectedCurrencyType === 'Chips' ? '2' : '1')
      )
    }

    return []
  }

  const filteredData = getFilteredData()

  useEffect(() => {
    if (currentWallet) setCurrentSelectedCurrencyType(currentWallet?.currencyId === '1' ? 'Note' : 'Chips')
  }, [currentWallet, currentWallet?.currencyId])

  return (
    <section className='bg-color'>
      <div className='roulette-wrapper'>
        <div className='parent streamer-section'>
          <div className='d-flex gap-3 position-relative flex-column flex-lg-row'>
            {isCreatorModeEnabled && (
              <div className='creator-mode-left-section d-lg-none'>
                <div className='d-flex justify-content-between align-items-center creator-mode-title-wrapper'>
                  <div className='creator-mode-title'>CreatorMode</div>
                  <CurrencySelector
                    activeCurrency={creatorModeSelectedWallet?.currencyId}
                    handleCurrencyChange={handleSetCreatorModeWallet}
                    scAmount={liveCashWallet?.amount}
                    gcAmount={blueChipWallet?.amount}
                  />
                </div>
              </div>
            )}
            <div className='leftSection position-relative'>
              <div className={`leftSection-bg-streamer-side position-relative ${hostWins?.win ? 'border-glow' : ''}`}>
                <div
                  controls
                  ref={localVideoRef}
                  autoPlay playsInline muted
                  className={`${(mirrorVal === 'onlyPreview' || mirrorVal === 'both') ? 'mirror' : ''} h-100 w-100 object-fit-cover`}
                />

                {
                  !hideVideo &&
                    <div
                      className='host-user-profile position-absolute w-100 h-100 d-flex align-items-center justify-content-center'
                    >
                      <img src='/assets/images/video-back-2.png' alt='video back' style={{ width: '15%' }} />
                    </div>
                }
              </div>
              <div className='top-section position-absolute'>
                <div className='d-flex justify-content-between w-100 h-100'>
                  <div className='d-flex flex-column stream-chat'>
                    <div className='flex-basis-100 mb-3'>
                      <img src='/assets/images/info-icon.svg' alt='info icon' />
                    </div>
                    <ChatSection isDelay />
                    <div className='mt-3 d-flex justify-content-between host-footer align-items-center'>
                      <div className=''>
                        <ul className='p-0 m-0 d-flex gap-4 list-unstyled'>
                          <li>
                            {!mute
                              ? <img src='/assets/images/unmute.svg' alt='mic' onClick={() => { handleMute() }} />
                              : <img src='/assets/images/mic.svg' alt='mic' onClick={() => { handleMute() }} />}
                          </li>
                          <li>
                            {!hideVideo
                              ? <img
                                  src='/assets/images/no-video.svg' alt='camera'
                                  onClick={() => { handleHideVideo() }}
                                />
                              : <img
                                  src='/assets/images/camera.svg' alt='camera'
                                  onClick={() => { handleHideVideo() }}
                                />}
                          </li>
                        </ul>
                      </div>
                    </div>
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
                  </div>
                </div>
              </div>
            </div>

            {/* Live Stats Section */}
            <div className='rightSection d-none d-lg-block'>
              <div className='right-section-content'>
                <div className='right-top-section'>
                  {
                    isCreatorModeEnabled && (
                      <div className='d-flex justify-content-between align-items-center creator-mode-title-wrapper'>
                        <div className='creator-mode-title'>CreatorMode</div>
                        <CurrencySelector
                          activeCurrency={creatorModeSelectedWallet?.currencyId}
                          handleCurrencyChange={handleSetCreatorModeWallet}
                          scAmount={liveCashWallet?.amount}
                          gcAmount={blueChipWallet?.amount}
                        />
                      </div>
                    )
                  }
                </div>
                <div className='right-bottom-section'>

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
                  <ul className=' list-unstyled p-0 mb-4'>
                    {filteredData?.length
                      ? (
                          filteredData?.map((bet) => {
                            return (
                              <li key={bet?.id} className='d-flex justify-content-between w-100 align-items-center mb-3 '>
                                <span>
                                  {bet?.user?.userName}
                                </span>
                                <span>
                                  {currentSelectedCurrencyType === 'Chips'
                                    ? <ChipWithGlowIcon
                                        style={{
                                          width: '1.5rem',
                                          minWidth: '1.5rem',
                                          height: '1.5rem',
                                          minHeight: '1.5rem'
                                        }}
                                      />
                                    : <LiveCashWithGlowIcon
                                        style={{
                                          width: '1.5rem',
                                          minWidth: '1.5rem',
                                          height: '1.5rem',
                                          minHeight: '1.5rem'
                                        }}
                                      />}
                                  {activeTab === 'Totals'
                                    ? bet?.user?.totalWinningAmount
                                    : bet?.winningAmount}
                                </span>
                              </li>
                            )
                          }))
                      : (
                        <li className='d-flex justify-content-between w-100 align-items-center mb-3 '>
                          <span />
                        </li>
                        )}
                  </ul>
                </div>
              </div>
            </div>
          </div>

        </div>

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

              <div className='d-lg-none px-3'>
                <div className='d-flex gap-3 table-bet-section'>
                  <div className='bet-section position-relative'>
                    {betLock &&
                      <div className='overlay-state position-absolute d-flex flex-column justify-content-center align-items-center' />}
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
                      disableTriple={disableTriple}
                      handleBetAmountChange={handleBetAmountChange}
                      autoBet={autoBet}
                      setAutoBet={setAutoBet}
                      numberOfBets={numberOfBets}
                      setNumberOfBets={setNumberOfBets}
                      isCreatorMode={isCreatorModeEnabled}
                      creatorModeSelectedCurrency={currentWallet?.currencyId ? Number(currentWallet?.currencyId) : null}
                    />
                  </div>
                </div>
              </div>
              <div className='game-setting d-flex gap-lg-5 gap-3 flex-column flex-md-row mb-3 justify-content-between px-3'>
                {/* <div>
                  <p className='content'>
                    Game Setting
                  </p>
                  <div className='d-flex align-items-center gap-5 mb-3'>
                    <label>
                      Default Bet
                    </label>
                    <div className='default-select'>
                      <CustomSelect
                        placeholder='Select Default Bet'
                        options={DEFAULT_BETS_OPTIONS}
                        value={DEFAULT_BETS_OPTIONS.find(obj => obj.label === currentDefaultBet?.label)}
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
                        options={DEFAULT_BETS_AMOUNT_OPTIONS}
                        placeholder='Select Default Bet amount'
                        defaultIcon='true'
                        value={DEFAULT_BETS_AMOUNT_OPTIONS.find(obj => obj.label === currentDefaultBetAmount?.label)}
                        defaultValue={DEFAULT_BETS_AMOUNT_OPTIONS.find(obj => obj.label === currentDefaultBetAmount?.label)}
                        onChange={(e) => {
                          setCurrentDefaultBetAmount(e)
                        }}
                        disabled={betLock}
                      />
                    </div>
                  </div>
                </div> */}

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
            </div>

            <div className='right-section-mobile d-lg-none'>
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

              <ul className=' list-unstyled p-0 mb-4'>
                {filteredData?.length
                  ? (
                      filteredData?.map((bet) => {
                        return (
                          <li key={bet?.id} className='d-flex justify-content-between w-100 align-items-center mb-3 '>
                            <span id='winning-username'>
                              {bet?.user?.userName}
                            </span>
                            <span
                              className={`${currentSelectedCurrencyType === 'Chips' ? 'blue-chip-icon' : 'green-chip-icon'}`}
                            >
                              {currentSelectedCurrencyType === 'Chips'
                                ? <ChipWithGlowIcon
                                    style={{
                                      width: '1.5rem',
                                      minWidth: '1.5rem',
                                      height: '1.5rem',
                                      minHeight: '1.5rem'
                                    }}
                                  />
                                : <LiveCashWithGlowIcon
                                    style={{
                                      width: '1.5rem',
                                      minWidth: '1.5rem',
                                      height: '1.5rem',
                                      minHeight: '1.5rem'
                                    }}
                                  />}
                              {activeTab === 'Totals'
                                ? bet?.user?.totalWinningAmount
                                : bet?.winningAmount}
                            </span>
                          </li>
                        )
                      }))
                  : (
                    <li className='d-flex justify-content-between w-100 align-items-center mb-3 '>
                      <span />
                    </li>
                    )}
              </ul>
            </div>

            <div className='d-none d-lg-block roulette-bet-section px-3'>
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
                    disableTriple={disableTriple}
                    handleBetAmountChange={handleBetAmountChange}
                    autoBet={autoBet}
                    setAutoBet={setAutoBet}
                    numberOfBets={numberOfBets}
                    setNumberOfBets={setNumberOfBets}
                    isCreatorMode={isCreatorModeEnabled}
                    creatorModeSelectedCurrency={currentWallet?.currencyId ? Number(currentWallet?.currencyId) : null}
                  />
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

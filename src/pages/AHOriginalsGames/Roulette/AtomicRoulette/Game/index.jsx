import React from 'react'
import { useHistory } from 'react-router-dom'

import './atomicRoulette.scss'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'

import GamePopup from '../../../../../components/GamePopup'
import RouletteTable from './components/RouletteTable/index'
import LiveStreamingWindow from './components/LiveStreamingWindow'
import { DownIcon, SettingIcon, VolumeIcon } from '../../../../../icons'
import HighlightedBetsSection from '../../../../HighlightedBetsSection'
import AboutCurrentGame from '../../../../../components/AboutCurrentGame'
import useAtomicRouletteGameHooks from './hooks/useAtomicRouletteGameHooks'
import GameRuleContent from '../../../../../components/GamePopupContent/GameRuleContent'
import FairnessContent from '../../../../../components/GamePopupContent/FairnessContent'
import { Link } from 'react-router-dom/cjs/react-router-dom.min'
import ChatArea from './components/ChatArea'
import Timer from './components/Timer'
import TopWins from './components/TopWins'
import HostTipModal from './components/HostTipModal'
import CommonPopup from '../../../../../components/CommonPopup'
import { rouletteNumberColor } from './game-helpers'
import soundManagerHook from './hooks/soundManagerHook'
import StreamEndModal from './components/StreamEndModal'
import { ROUTE_PATHS } from '../../../../../utils/constants'
import useLiveStreamingWindowHook from './hooks/useLiveStreamingWindowHook'

const AtomicRouletteGame = (props) => {
  const history = useHistory()

  const {
    t,
    handleTabChange,
    chipElement,
    selectedWallet,
    betAmount,
    handleBetAmountChange,
    handleHalfBetAmount,
    handleDoubleBetAmount,
    disableHalf,
    disableDouble,
    placedBetData,
    betLock,
    setAmountLock,
    rouletteGameSetting,
    betDetailsMap,
    setBetDetailsMap,
    selectedChip,
    amountLock,
    setBetDetailsUndoSequence,
    user,
    autoBet,
    currentClientSeed,
    setCurrentClientSeed,
    myRouletteBetsData,
    dispatch,
    addToast,
    hostBoard,
    setHostBoard,
    handleClearBets,
    handleUndoLastChip,
    displayResult,
    handleSetBetDetails,
    playerWins,
    hostWins,
    isThisMp4Stream,
    mp4Link,
    atomicRouletteHostEndedStreamData
  } = useAtomicRouletteGameHooks()

  const {
    handleVolumeChange,
    gameWiseSounds
  } = soundManagerHook()

  const {
    showStreamEndPopup,
    setShowStreamEndPopup
  } = useLiveStreamingWindowHook()

  return (
    <>
      <main className='main-section position-relative'>
        <section className='game-section roulette-section'>
          <div className='container'>
            <div className='game-wrap'>
              <div className='game-controllers-box'>
                <div className='form-box d-flex flex-column-reverse flex-lg-column'>
                  <ul className='nav nav-pills nav-fill w-100 m-0' id='pills-tab' role='tablist'>
                    <li className='nav-item' role='presentation'>
                      <button className='nav-link active' disabled={betLock} id='pills-manual-tab' data-bs-toggle='pill' data-bs-target='#pills-manual' type='button' role='tab' aria-controls='pills-manual' aria-selected='true' onClick={() => handleTabChange(false)}>{t('tabs.manual')}</button>
                    </li>
                    <li className='nav-item' role='presentation'>
                      <button className='nav-link' disabled={betLock} id='pills-auto-tab' data-bs-toggle='pill' data-bs-target='#pills-auto' type='button' role='tab' aria-controls='pills-auto' aria-selected='false' onClick={() => handleTabChange(true)}>{t('tabs.auto')}</button>
                    </li>
                  </ul>

                  <div className='tab-content' id='pills-tabContent'>
                    <div className='tab-pane fade show active' id='pills-manual' role='tabpanel' aria-labelledby='pills-manual-tab'>
                      <div className='row main-row m-0'>
                        <div className='col-sm-12 main-column order-1 order-lg-1 p-0 chip-value-section'>
                          <div className='d-flex justify-content-between align-items-center text-white'>
                            <label className='form-label'>
                              {t('labels.chip')}
                            </label>
                            <span className='form-label'>
                              {`${selectedChip} USD`}
                            </span>
                          </div>
                          <div className='coins-slider p-0 d-flex gap-2 position-relative'>
                            {chipElement}
                            <div className='coin-dropDown position-absolute end-0 top-0 d-flex align-items-center justify-content-center h-100'>
                              <DownIcon />
                            </div>
                          </div>
                        </div>
                        <div className='col-sm-12 main-column order-2 order-lg-1 p-0'>
                          <label className='form-label'>Bet Amount</label>
                          <div className='input-group'>
                            <input
                              type='number'
                              className='form-control input-coin'
                              style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                              disabled
                              placeholder='0.00'
                              value={betAmount}
                              onChange={handleBetAmountChange}
                            />
                            {/* <span className='icon' style={{ right: '6.9rem' }}>
                              <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                            </span> */}
                            <span className='addon addon-right addon-double cursor-pointer'>
                              <button
                                type='button'
                                className='input-btn'
                                onClick={handleHalfBetAmount}
                                disabled={disableHalf || betLock}
                              >
                                <span className='text'>{t('inputs.half')}</span>
                              </button>
                              <button
                                type='button'
                                className='input-btn'
                                onClick={handleDoubleBetAmount}
                                disabled={disableDouble || betLock}
                              >
                                <span className='text'>{t('inputs.double')}</span>
                              </button>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className='tab-pane fade' id='pills-auto' role='tabpanel' aria-labelledby='pills-auto-tab'>
                      <div className='row main-row m-0'>
                        <div className='col-sm-12 main-column order-2 order-lg-1 p-0 chip-value-section'>
                          <div className='d-flex justify-content-between align-items-center text-white'>
                            <label className='form-label'>
                              {t('labels.chip')}
                            </label>
                            <span className='form-label'>
                              1.00 USD
                            </span>
                          </div>

                          <div className='coins-slider p-0 d-flex gap-2 position-relative'>
                            {chipElement}
                            <div className='coin-dropDown position-absolute end-0 top-0 d-flex align-items-center justify-content-center h-100'>
                              <DownIcon />
                            </div>
                          </div>
                        </div>

                        <div className='col-sm-12 main-column order-2 order-lg-1 p-0'>
                          <label className='form-label'>{t('labels.amount')}</label>
                          <div className='input-group'>
                            <input
                              type='number'
                              className='form-control input-coin'
                              style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                              disabled
                              placeholder='0.00'
                              value={betAmount}
                              onChange={handleBetAmountChange}
                            />
                            {/* <span className='icon mr-1' style={{ right: '6.9rem' }}>
                              <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                            </span> */}
                            <span className='addon addon-right addon-double cursor-pointer'>
                              <button
                                type='button'
                                className='input-btn'
                                onClick={handleHalfBetAmount}
                                disabled={disableHalf}
                              >
                                <span className='text'>{t('inputs.half')}</span>
                              </button>
                              <button
                                type='button'
                                className='input-btn'
                                onClick={handleDoubleBetAmount}
                                disabled={disableDouble}
                              >
                                <span className='text'>{t('inputs.double')}</span>
                              </button>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <TopWins />
              </div>

              {/* Live Streaming window for the user to watch */}

              <div className='d-flex flex-column position-relative atomic-table-view'>
                <div className='live-streaming position-relative '>
                  <LiveStreamingWindow
                    playerWins={playerWins}
                    isThisMp4Stream={isThisMp4Stream}
                    mp4Link={mp4Link}
                  />

                  <div className='host-icon position-absolute d-flex gap-2'>
                    <Link
                      to='#' onClick={() => {
                        setHostBoard(!hostBoard)
                      }}
                    >
                      <img src='/assets/images/x-roulette-game/tip.png' alt='host-board-icon' />
                    </Link>
                    {hostWins?.win &&
                      <div className='host-board-winning-label position-static'>
                        +{(hostWins?.winningAmount).toFixed(2)}
                      </div>}
                  </div>

                  <ChatArea />

                  {playerWins?.win &&
                    <div className='board-winning-label'>
                      +{(playerWins?.winningAmount).toFixed(2)}
                    </div>}

                  <div className='bet-history position-absolute'>
                    <div className='d-flex gap-3 flex-column mx-auto'>
                      {displayResult && displayResult.reverse().map((item, index) => {
                        return (
                          <div
                            key={item.id}
                            className={`roulette-result-box mx-auto ${rouletteNumberColor(item.winningNumber)}`}
                          >
                            {item.winningNumber}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                  <Timer />
                </div>

                <div className='game-box'>
                  <div className='d-flex'>
                    <div className={`roulette-circle align-items-center h-100 mx-0 gx-0 gx-lg-0 ${betLock ? 'roulette-circle-mobile-show' : 'roulette-circle-mobile-show-delay'}`}>
                      <div className={`${!betLock ? 'roulette-show' : ''} col-auto col-lg-12 col-xl-auto order-lg-1 order-xl-2 text-center align-self-center roulette-pixi-box d-lg-grid mx-auto`}>
                        <div id='pixi-roulette-game' className='roulette-pixi-container ratio ratio-1x1' />
                      </div>
                    </div>

                    <RouletteTable
                      isReadOnly={false}
                      betAmount={betAmount}
                      setAmountLock={setAmountLock}
                      rouletteGameSetting={rouletteGameSetting}
                      betDetailsMap={betDetailsMap}
                      setBetDetailsMap={setBetDetailsMap}
                      selectedChip={selectedChip}
                      amountLock={amountLock}
                      setBetDetailsUndoSequence={setBetDetailsUndoSequence}
                      auth={!!user}
                      autoBet={autoBet}
                      handleClearBets={handleClearBets}
                      handleUndoLastChip={handleUndoLastChip}
                      handleSetBetDetails={handleSetBetDetails}

                    />
                  </div>
                </div>
              </div>
            </div>

            <div className='footer-controllers-box'>
              <div className='grp-btn-box'>
                <div className='dropdown'>
                  <button type='button' className='btn text-btn' id='settingButton' data-bs-toggle='dropdown' aria-expanded='false' data-placement='top' data-toggle='tooltip' title={t('gameFooter.titles.setting')}>
                    <SettingIcon />
                  </button>
                  <ul className='dropdown-menu' aria-labelledby='settingButton'>
                    <li>
                      <div className='dropdown-item py-2 d-flex'>
                        <VolumeIcon />
                        <input
                          type='range'
                          className='volume-bar align-self-center'
                          min={0}
                          max={1}
                          step={0.1}
                          value={`${gameWiseSounds.atomic_roulette}`}
                          onChange={(e) => {
                            handleVolumeChange(e?.target?.value)
                            // Howler.volume(e?.target?.value)
                          }}
                        />
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <AboutCurrentGame currentGame='Atomic Roulette' />
            <div className='game-bet-list-mobile'>
              <HighlightedBetsSection />
            </div>
          </div>
        </section>

      </main>
      {/* GAME INFO MODAL START */}
      <GamePopup id='gameInfoModal' title={t('gameFooter.settingMenuList.gameInfo')}>
        <GameRuleContent game='roulette' />
      </GamePopup>
      {/* FAIRNESS MODAL START */}
      <GamePopup id='fairnessModal' title={t('gameFooter.fairness')}>
        <FairnessContent
          currentClientSeed={currentClientSeed || ''}
          setCurrentClientSeed={setCurrentClientSeed}
          lastMyBet={myRouletteBetsData && myRouletteBetsData.rows[0]}
          nextServerSeedHash={placedBetData?.nextServerSeedHash}
          dispatch={dispatch}
          addToast={addToast}
          currentGame='Roulette'
          generateClientSeed={() => { }}
        />
      </GamePopup>

      {!hostBoard &&
        <CommonPopup
          modalCloseHandler={() => setHostBoard(!hostBoard)}
          id='host-board-modal'
          modalBodyClasses='p-0'
          modalDialogClass='host-bet-dialog justify-content-center'
          modalContentClass='host-bet-modal-content'
        >
          <HostTipModal
            closeHostBoard={() => setHostBoard(!hostBoard)}
            hostBoard={hostBoard}
          />
        </CommonPopup>}
      {(showStreamEndPopup || atomicRouletteHostEndedStreamData) &&
        <CommonPopup
          modalCloseHandler={() => {
            setShowStreamEndPopup(!showStreamEndPopup)
            history.push(ROUTE_PATHS.ATOMIC_ROULETTE_ROOMS_LIST)
          }}
          id='stream-end-modal'
          modalBodyClasses='p-0'
          modalDialogClass='stream-end-dialog justify-content-center'
          modalContentClass='stream-end-modal-content'
        >
          <StreamEndModal
            closeEndStreamPopup={() => {
              setShowStreamEndPopup(!showStreamEndPopup)
              history.push(ROUTE_PATHS.ATOMIC_ROULETTE_ROOMS_LIST)
            }}
            showStreamEndPopup={showStreamEndPopup}
          />
        </CommonPopup>}
    </>

  )
}

export default AtomicRouletteGame

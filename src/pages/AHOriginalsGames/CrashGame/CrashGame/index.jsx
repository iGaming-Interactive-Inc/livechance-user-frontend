import 'rc-tooltip/assets/bootstrap_white.css'

import React, { lazy, memo } from 'react'

import { MIN_PAYOUT } from '../../../../utils/constants/index'
import { blockInvalidChar, blockInvalidCharWithDecimal } from '../../../../utils/helper'

import { getCurrentSelectedCurrencyIcon } from '../../../../utils/common-functions'

import AboutCurrentGame from '../../../../components/AboutCurrentGame'
import ErrorMessage from '../../../../components/ErrorMessage'
import GamePopup from '../../../../components/GamePopup'
import EnableMaxBet from '../../../../components/GamePopupContent/EnableMaxBet'
import FairnessContent from '../../../../components/GamePopupContent/FairnessContent'
import GameRuleContent from '../../../../components/GamePopupContent/GameRuleContent'
import { LeftIcon } from '../../../../icons'
import GameSettingsFooter from '../../../GameSettingFooter'
import HighlightedBetsSection from '../../../HighlightedBetsSection'
import CrashGamePlacedBets from './components/CrashGamePlacedBets'
import useCrashGameHooks from './hooks/useCrashGameHooks'
import './crashGame.scss'
import LobbyWin from '../../../../components/LobbyWins/LobbyWin'

const CrashGameTimer = lazy(() => import('./components/CrashGameTimer'))
const CrashGameButton = lazy(() => import('./components/CrashGameButton'))

export const CRASH_BET_MODES = {
  MANUAL: 'manual',
  AUTO: 'auto'
}

export const AUTO_BET_TABS = {
  CONTROLS: 'controls',
  LEADERBOARD: 'leaderboard'
}

const CrashGame = () => {
  const {
    t, enableTheatreMode, disableInput,
    setBetMode, betAmount, handleBetAmountChange,
    isInvalidBetAmount, halfBetAmount, disableHalf,
    doubleBetAmount, disableDouble, isMaxBtnEnable,
    maxBetAmount, disableMax, targetPayout,
    handleTargetPayoutChange, setTargetPayout, autoRateError,
    selectedWallet, getNetGainValue, crashGameTimerData,
    handleCancelBetPlace, handleEscapeBet, handleBetPlace,
    crashGameRoundStartedData, crashGameRoundStoppedData, crashGameRoundOnHoldData, setDisableInput,
    user, betPlaceDisabled, cancelAutoBet, betAmountError,
    autoEscapeResult, setBetPlaceDisabled, betHistoryData,
    placedCrashBetId, rollOverCount, crashGameGraphTimerData,
    launched, setLaunched, placeBetInAdvance, setPlaceBetInAdvance,
    isCashOut, setIsCashOut, currentRunningBet, showCancelBet,
    setShowCancelBet, startBetAudio, setAutoBetTab, autoBetTab,
    displayFiatCurrency, convertedFiatBetAmount, validateBetCount, setRollOverCount,
    resetOnWin, setIncreasedByOnWin, setResetOnWin, increasedByOnWin,
    validateIncreasedAmount, resetOnLoss, setIncreasedByOnLoss, setResetOnLoss,
    increasedByOnLoss, autoBetStopAmountOnProfit, setAutoBetStopAmountOnProfit,
    autoBetStopAmountOnLoss, setAutoBetStopAmountOnLoss, crashGamePlacedBetData,
    cashoutBetAudio, autoBetCounter, confirmRollOver,
    roundStarted, showPlayerResult, setVolume,
    gameWiseSounds, setIsMaxBtnEnable, setEnableTheatreMode,
    profit, winCount, lossCount,
    wagered, resetStats, currentGameId, showInfoModal, setShowInfoModal, setShowPlayerResult,
    onGameVolumeChange, isCurrentGameFav, crashGameSetting,
    resultData, allRoundHistoryData, dispatch, addToast,
    handleMaxBtnEnable, betMode
  } = useCrashGameHooks()

  return (
    // <!-- MAIN SECTION START -->
    <main className='main-section'>
      <div
        className={`crash-game-wrap container ${enableTheatreMode ? 'crash-container px-3 px-md-4' : 'px-3 px-md-2'}`}
      >
        <div className='game-box crash-game-box'>
          <div className='game-box-wrapper'>
            <div className='place-bet-section'>
              <div className='content-box d-flex flex-column'>
                <div className='place-bet-content flex-column-reverse flex-lg-column'>
                  {
                    betMode === CRASH_BET_MODES.MANUAL && (
                      <div className='lobby-win-wrapper d-block d-sm-none'>
                        <LobbyWin gameId={1} />
                      </div>
                    )
                  }
                  <div className='nav-box auto-manual-tab'>
                    <ul className='nav nav-pills nav-fill w-100 mb-1' role='tablist'>
                      <li className='nav-item'>
                        <a
                          className='nav-link active'
                          data-bs-toggle='pill'
                          href='#place-bet'
                          style={disableInput ? { cursor: 'not-allowed' } : {}}
                          onClick={() => {
                            !disableInput && setBetMode(CRASH_BET_MODES.MANUAL)
                          }}
                          disabled={disableInput}
                        >
                          {t('gameTab.manual')}
                        </a>
                      </li>
                      <li className='nav-item'>
                        <a
                          className='nav-link'
                          data-bs-toggle='pill'
                          href='#autobet'
                          style={disableInput ? { cursor: 'not-allowed' } : {}}
                          onClick={() => {
                            !disableInput && setBetMode(CRASH_BET_MODES.AUTO)
                          }}
                          disabled={disableInput}
                        >
                          {t('gameTab.auto')}
                        </a>
                      </li>
                    </ul>
                  </div>
                  <div className='tab-content'>
                    <div id='place-bet' className='crash-manual-bet-wrapper tab-pane active'>
                      <div className='d-flex flex-column'>
                        <div className='crash-manual-bet-form-wrapper d-flex flex-column'>
                          <div className='mb-2 order-1 order-md-0'>
                            <label className='form-label'>{t('inputField.betAmount')}</label>
                            <div className=''>
                              <div className='input-wrapper'>
                                <div className='currency-icon'>
                                  {getCurrentSelectedCurrencyIcon()}
                                </div>
                                <input
                                  id='betAmountInput'
                                  value={betAmount}
                                  onChange={handleBetAmountChange}
                                  disabled={disableInput}
                                  aria-label='Username'
                                  type='number'
                                  min={0}
                                  className={`gameInput ${isInvalidBetAmount ? 'is-invalid' : ''}`}
                                  placeholder={t('inputField.betAmount')}
                                  aria-describedby='button-addon1'
                                  onKeyDown={blockInvalidChar}
                                />
                                <div className='action-group'>
                                  <div className='d-flex align-items-center gap-2'>
                                    <button
                                      type='button'
                                      onClick={halfBetAmount}
                                      className='bet-amount-btn border-0'
                                      disabled={disableHalf || disableInput}
                                    >
                                      {t('inputField.btn.half')}
                                    </button>
                                    {/* </span> */}
                                    <button
                                      type='button'
                                      onClick={doubleBetAmount}
                                      className='bet-amount-btn border-0'
                                      disabled={disableDouble || disableInput}
                                    >
                                      {t('inputField.btn.double')}
                                    </button>
                                    {isMaxBtnEnable && (
                                      <button
                                        type='button'
                                        onClick={maxBetAmount}
                                        className='bet-amount-btn border-0'
                                        disabled={disableMax || disableInput}
                                      >
                                        <a>{t('inputField.btn.max')}</a>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className='row gx-2 order-1 order-md-0'>
                            <div className='mb-2'>
                              <label className='form-label'>{t('inputField.cashoutAt')}</label>
                              <div className=''>
                                <div className='input-wrapper'>
                                  <div className='currency-icon'>
                                    {getCurrentSelectedCurrencyIcon()}
                                  </div>
                                  <input
                                    id='cashoutAtInput'
                                    aria-label='Username'
                                    type='number'
                                    placeholder={t('inputField.cashoutAt')}
                                    className={`gameInput ${(!targetPayout || targetPayout < MIN_PAYOUT.CRASH) ? 'is-invalid' : ''}`}
                                    aria-describedby='button-addon1'
                                    disabled={disableInput}
                                    min={0}
                                    step='0.01'
                                    max={(Number.MAX_SAFE_INTEGER * 0.01).toFixed(2)}
                                    value={targetPayout}
                                    onChange={handleTargetPayoutChange}
                                    onKeyDown={blockInvalidCharWithDecimal}
                                  />
                                  <div className='action-group'>
                                    <div className='d-flex align-items-center gap-2'>
                                      <button
                                        onClick={() => { setTargetPayout(value => value ? (+value + 1).toFixed(2) : 1) }}
                                        type='button'
                                        className='bet-amount-btn border-0'
                                        disabled={disableInput}
                                      >
                                        <span className=' d-inline-block' style={{ rotate: '90deg' }}>
                                          <LeftIcon />
                                        </span>
                                      </button>
                                      <button
                                        disabled={!targetPayout || targetPayout <= 1.1 || disableInput || targetPayout - 1 < MIN_PAYOUT.CRASH}
                                        onClick={() => { setTargetPayout(value => (+value - 1).toFixed(2)) }}
                                        type='button'
                                        className='bet-amount-btn border-0'
                                      >
                                        <span className=' d-inline-block' style={{ rotate: '-90deg' }}>
                                          <LeftIcon />
                                        </span>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              {!!autoRateError.length && (
                                <ErrorMessage
                                  className='color-red error-msg text-white'
                                  message={autoRateError}
                                />
                              )}
                            </div>
                          </div>

                          <div className='mb-2 order-1 order-md-0'>
                            <label className='form-label'>{t('inputField.netGain')}</label>
                            <div className='input-wrapper'>
                              <div className='currency-icon'>
                                {getCurrentSelectedCurrencyIcon()}
                              </div>
                              <input
                                id='netGain'
                                aria-label='Username'
                                type='number'
                                className='gameInput light-input pe-2'
                                style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                                placeholder='0'
                                value={getNetGainValue}
                              />
                            </div>
                          </div>
                          <div className='order-0'>
                            <CrashGameButton
                              // Below two lines used to check the bet mode ( whether to show Bet or Auto Bet)
                              isVisibleAutoBet={false}
                              isVisibleplacedBet
                              crashGameTimerData={crashGameTimerData}
                              handleCancelBetPlace={handleCancelBetPlace}
                              handleEscapeBet={handleEscapeBet}
                              handleBetPlace={handleBetPlace}
                              crashGameRoundStartedData={crashGameRoundStartedData}
                              crashGameRoundStoppedData={crashGameRoundStoppedData}
                              crashGameRoundOnHoldData={crashGameRoundOnHoldData}
                              setDisableInput={setDisableInput}
                              user={user}
                              betPlaceDisabled={betPlaceDisabled}
                              cancelAutoBet={cancelAutoBet}
                              betAmountError={betAmountError}
                              autoRateError={autoRateError}
                              autoEscapeResult={autoEscapeResult}
                              placeBetError={false}
                              setBetPlaceDisabled={setBetPlaceDisabled}
                              betHistoryData={betHistoryData}
                              betId={placedCrashBetId}
                              autoBetCounter={rollOverCount}
                              showLoading={
                                !crashGameTimerData?.data.runningStatus &&
                                !crashGameGraphTimerData?.data.runningStatus
                              }
                              // handleDemoBetPlace={handleDemoBetPlace}
                              betAmount={betAmount}
                              launched={launched}
                              setLaunched={setLaunched}
                              placeBetInAdvance={placeBetInAdvance}
                              setPlaceBetInAdvance={setPlaceBetInAdvance}
                              targetPayout={targetPayout}
                              isCashOut={isCashOut}
                              setIsCashOut={setIsCashOut}
                              currentRunningBet={currentRunningBet}
                              showCancelBet={showCancelBet}
                              setShowCancelBet={setShowCancelBet}
                              startBetAudio={startBetAudio}
                            />
                          </div>
                        </div>
                      </div>

                      {
                        betMode === CRASH_BET_MODES.MANUAL && (
                          <div className='lobby-win-wrapper d-none d-sm-block'>
                            <LobbyWin gameId={1} />
                          </div>
                        )
                      }
                    </div>

                    <div id='autobet' className='tab-pane fade auto-bet-tab'>
                      <div className='d-flex flex-column'>
                        <div className='nav-box px-0 pt-lg-0  order-2 order-lg-0'>
                          <ul className='nav nav-pills nav-fill w-100 mb-1 rounded' role='tablist'>
                            <li className='nav-item'>
                              <a
                                className='nav-link small rounded py-1 active'
                                data-bs-toggle='pill'
                                href='#controls'
                                onClick={() => {
                                  setAutoBetTab(AUTO_BET_TABS.CONTROLS)
                                }}
                              >
                                {t('gameTab.controls')}
                              </a>
                            </li>
                            <li className='nav-item'>
                              <a
                                className='nav-link small rounded py-1'
                                data-bs-toggle='pill'
                                href='#leaderboard'
                                onClick={() => {
                                  setAutoBetTab(AUTO_BET_TABS.LEADERBOARD)
                                }}
                              >
                                {t('gameTab.leaderboard')}
                              </a>
                            </li>
                          </ul>
                        </div>
                        {/* //mine/ */}
                        {autoBetTab === AUTO_BET_TABS.CONTROLS
                          ? (
                            <>
                              <div className='mb-2 order-1 order-md-0'>
                                <label className='form-label'>{t('inputField.betAmount')}</label>
                                {!!selectedWallet?.currency?.code && displayFiatCurrency && (
                                  <div>
                                    {convertedFiatBetAmount}
                                  </div>
                                )}
                                <div className='input-wrapper'>
                                  <div className='currency-icon'>
                                    {getCurrentSelectedCurrencyIcon()}
                                  </div>
                                  <input
                                    id='betAmountInput1'
                                    value={betAmount}
                                    onChange={handleBetAmountChange}
                                    disabled={disableInput}
                                    aria-label='Username'
                                    type='number'
                                    min={0}
                                    className={`gameInput ${isInvalidBetAmount ? 'is-invalid' : ''}`}
                                    placeholder={t('inputField.betAmount')}
                                    aria-describedby='button-addon1'
                                    onKeyDown={blockInvalidChar}
                                    // onFocus={() => {
                                    //   setBetAmountFocus(true)
                                    // }}
                                    // onBlur={() => {
                                    //   setBetAmountFocus(false)
                                    // }}
                                  />
                                  <div />

                                  {betAmountError !== '' && (
                                    <ErrorMessage
                                      className='color-red error-msg'
                                      message={betAmountError}
                                    />
                                  )}
                                  <div className='action-group'>
                                    <div className='d-flex align-items-center gap-2'>
                                      <button
                                        type='button'
                                        onClick={halfBetAmount}
                                        className='bet-amount-btn border-0'
                                        disabled={disableHalf || disableInput}
                                      >
                                        {t('inputField.btn.half')}
                                      </button>
                                      <button
                                        type='button'
                                        onClick={doubleBetAmount}
                                        className='bet-amount-btn border-0'
                                        disabled={disableDouble || disableInput}
                                      >
                                        {t('inputField.btn.double')}
                                      </button>
                                      {isMaxBtnEnable && (
                                        <button
                                          onClick={maxBetAmount}
                                          type='button'
                                          className='bet-amount-btn border-0'
                                          disabled={disableMax || disableInput}
                                        >
                                          <a>{t('inputField.btn.max')}</a>
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className='row gx-2 order-1 order-md-0'>
                                <div className='col-6 col-sm-6 mb-2'>
                                  <label className='form-label'>{t('inputField.cashoutAt')}</label>
                                  <div className='input-wrapper'>
                                    <input
                                      id='cashoutAtInput1'
                                      aria-label='Username'
                                      type='number'
                                      disabled={disableInput}
                                      placeholder={t('inputField.cashoutAt')}
                                      className={`gameInput ps-3 ${(!targetPayout || targetPayout < MIN_PAYOUT.CRASH) ? 'is-invalid' : ''}`}
                                      aria-describedby='button-addon1'
                                      value={targetPayout}
                                      onChange={handleTargetPayoutChange}
                                      onKeyDown={blockInvalidChar}
                                    />
                                    <div className='action-group'>
                                      <div className='d-flex align-items-center gap-2'>
                                        <button
                                          onClick={() => { setTargetPayout(value => value ? (+value + 1) : 1) }}
                                          type='button'
                                          className='bet-amount-btn border-0'
                                          disabled={disableInput}
                                        >
                                          <span className=' d-inline-block' style={{ rotate: '90deg' }}>
                                            <LeftIcon />
                                          </span>
                                        </button>
                                        <button
                                          disabled={!targetPayout || targetPayout <= 1.1 || disableInput}
                                          onClick={() => { setTargetPayout(value => value - 1) }}
                                          type='button'
                                          className='bet-amount-btn border-0'
                                        >
                                          <span className=' d-inline-block' style={{ rotate: '-90deg' }}>
                                            <LeftIcon />
                                          </span>
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className='col-6 col-sm-6 mb-2'>
                                  <label className='form-label'>{t('inputField.numbersOfBets')}</label>
                                  <input
                                    id='betAmountInput'
                                    aria-label='Username'
                                    type='number'
                                    disabled={disableInput}
                                    className={`gameInput ps-3 pe-2 ${(rollOverCount >= 0) ? '' : 'is-invalid'}`} // TO ADD PERCENTAGE ICON ADD THE FOLLOWING CLASS "percentage-icon"
                                    placeholder='0'
                                    min={0}
                                    aria-describedby='button-addon1'
                                    value={rollOverCount}
                                    onChange={(e) => {
                                      const validatedCount = validateBetCount(parseInt(e?.target?.value))
                                      setRollOverCount(validatedCount)
                                    }}
                                    // onFocus={() => {
                                    //   setBetCountFocus(true)
                                    // }}
                                    // onBlur={() => {
                                    //   setBetCountFocus(false)
                                    // }}
                                  />
                                </div>
                              </div>

                              <div className='mb-2 order-1 order-md-0'>
                                <label className='form-label'>{t('inputField.onWin')}</label>
                                <div className='input-wrapper'>
                                  <div className='on-action-group h-100'>
                                    <div className='d-flex align-items-center h-100 button-group'>
                                      <button
                                        type='button'
                                        disabled={disableInput}
                                        className={`btn bet-amount-btn -text ${!resetOnWin ? 'active' : ''}`}
                                        onClick={() => {
                                          setIncreasedByOnWin(0)
                                          setResetOnWin(false)
                                        }}
                                      >
                                        {t('buttonText.reset')}
                                      </button>
                                      <button
                                        type='button'
                                        disabled={disableInput}
                                        className={`btn bet-amount-btn -text ${resetOnWin ? 'active' : ''}`}
                                        onClick={() => {
                                          setResetOnWin(true)
                                        }}
                                      >
                                        {t('buttonText.increaseBy')}
                                      </button>
                                    </div>
                                  </div>

                                  <input
                                    id='betAmountInput'
                                    aria-label='Username'
                                    type='number'
                                    className='ps-3 gameInput percentage-icon'
                                    placeholder='0'
                                    aria-describedby='button-addon1'
                                    min={0}
                                    value={increasedByOnWin}
                                    onChange={(e) => {
                                      const validatedIncreasedBy = validateIncreasedAmount(parseFloat(e?.target?.value))
                                      setIncreasedByOnWin(validatedIncreasedBy)
                                    }}
                                    disabled={!resetOnWin || disableInput}
                                  />
                                </div>
                              </div>

                              <div className='mb-2 order-1 order-md-0'>
                                <label className='form-label'>{t('inputField.onLoss')}</label>
                                <div className='input-wrapper'>
                                  <div className='on-action-group h-100'>
                                    <div className='d-flex align-items-center h-100 button-group'>
                                      <button
                                        type='button'
                                        disabled={disableInput}
                                        className={`btn bet-amount-btn -text ${!resetOnLoss ? 'active' : ''}`}
                                        onClick={() => {
                                          setIncreasedByOnLoss(0)
                                          setResetOnLoss(false)
                                        }}
                                      >{t('buttonText.reset')}
                                      </button>
                                      <button
                                        type='button'
                                        disabled={disableInput}
                                        className={`btn bet-amount-btn -text ${resetOnLoss ? 'active' : ''}`}
                                        onClick={() => {
                                          setResetOnLoss(true)
                                        }}
                                      >{t('buttonText.increaseBy')}
                                      </button>
                                    </div>
                                  </div>
                                  <input
                                    id='betAmountInput'
                                    aria-label='Username'
                                    type='number'
                                    className='ps-3 gameInput percentage-icon'
                                    placeholder='0'
                                    min={0}
                                    aria-describedby='button-addon1'
                                    value={increasedByOnLoss}
                                    onChange={(e) => {
                                      const validatedIncreasedBy = validateIncreasedAmount(parseFloat(e?.target?.value))
                                      setIncreasedByOnLoss(validatedIncreasedBy)
                                    }}
                                    disabled={!resetOnLoss || disableInput}
                                  />
                                </div>
                              </div>

                              <div className='d-flex gap-3'>
                                <div className='mb-2 order-1 order-md-0 w-50'>
                                  <label className='form-label small mb-1'>{t('inputField.stopOnProfit')}</label>
                                  <div className='input-wrapper'>
                                    <div className='currency-icon'>
                                      {getCurrentSelectedCurrencyIcon()}
                                    </div>
                                    <input
                                      type='number'
                                      disabled={disableInput}
                                      aria-label='Username'
                                      id='stop_profit'
                                      placeholder='0.00000'
                                      className='gameInput pe-2'
                                      min={0}
                                      value={autoBetStopAmountOnProfit}
                                      onChange={(e) => setAutoBetStopAmountOnProfit(e?.target?.value)}
                                    />
                                  </div>
                                </div>
                                <div className='mb-2 order-1 order-md-0 w-50'>
                                  <label className='form-label small mb-1'>{t('inputField.stopOnLoss')}</label>
                                  <div className='input-wrapper'>
                                    <div className='currency-icon'>
                                      {getCurrentSelectedCurrencyIcon()}
                                    </div>
                                    <input
                                      type='number'
                                      disabled={disableInput}
                                      aria-label='Username'
                                      id='stop_profit'
                                      placeholder='0.00000'
                                      className='gameInput pe-2'
                                      min={0}
                                      value={autoBetStopAmountOnLoss}
                                      onChange={(e) => setAutoBetStopAmountOnLoss(e?.target?.value)}
                                    />
                                  </div>
                                </div>
                              </div>
                            </>
                            )
                          : (
                            <div className='auto-leaderboard-tab order-1 order-md-0'>
                              <CrashGamePlacedBets
                                crashGameTimerData={crashGameTimerData}
                                crashGameGraphTimerData={crashGameGraphTimerData}
                                crashGamePlacedBetData={crashGamePlacedBetData}
                                user={user}
                                cashoutBetAudio={cashoutBetAudio}
                                selectedCurrencyCode={selectedWallet?.currency?.code.toLowerCase()}
                              />
                              <div className='my-2'>
                                <label className='form-label'>{t('inputField.netGain')}</label>
                                <div className=''>
                                  <input
                                    id='netGain'
                                    aria-label='Username'
                                    type='number'
                                    className='gameInput percentage-icon light-input input-coin'
                                    style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                                    placeholder='0'
                                    value={getNetGainValue}
                                  />
                                </div>
                              </div>
                            </div>
                            )}
                        <div className='order-0 order-md-2'>
                          <CrashGameButton
                            isVisibleAutoBet
                            isVisibleplacedBet={false}
                            crashGameTimerData={crashGameTimerData}
                            handleCancelBetPlace={handleCancelBetPlace}
                            handleEscapeBet={handleEscapeBet}
                            handleBetPlace={handleBetPlace}
                            crashGameRoundStartedData={
                              crashGameRoundStartedData
                            }
                            crashGameRoundStoppedData={
                              crashGameRoundStoppedData
                            }
                            crashGameRoundOnHoldData={crashGameRoundOnHoldData}
                            setDisableInput={setDisableInput}
                            user={user}
                            betPlaceDisabled={betPlaceDisabled}
                            cancelAutoBet={cancelAutoBet}
                            betAmountError={betAmountError}
                            autoRateError={autoRateError}
                            autoEscapeResult={autoEscapeResult}
                            placeBetError={false}
                            setBetPlaceDisabled={setBetPlaceDisabled}
                            betHistoryData={betHistoryData}
                            betId={placedCrashBetId}
                            autoBetCounter={rollOverCount}
                            rollCounting={autoBetCounter}
                            confirmRollOver={confirmRollOver}
                            showLoading={
                              !crashGameTimerData?.data.runningStatus &&
                              !crashGameGraphTimerData?.data.runningStatus
                            }
                            betAmount={betAmount}
                            launched={launched}
                            setLaunched={setLaunched}
                            placeBetInAdvance={placeBetInAdvance}
                            setPlaceBetInAdvance={setPlaceBetInAdvance}
                            targetPayout={targetPayout}
                            isCashOut={isCashOut}
                            setIsCashOut={setIsCashOut}
                            currentRunningBet={currentRunningBet}
                            showCancelBet={showCancelBet}
                            setShowCancelBet={setShowCancelBet}
                            startBetAudio={startBetAudio}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
            <div className='game-section'>
              <section className='crash-game-section h-100'>
                <div
                  className={`game-card ${roundStarted ? '' : 'play-game-shadow'
                }`}
                >
                  <div className='content-box position-relative overflow-hidden'>
                    {/* <div className='game-history' id='expandContainer'>
                      <div
                        className={`game-btn-box ${isMobile ? 'd-none' : ''}`}
                      >
                        <CrashGameResultSection
                          crashGameRoundStoppedData={crashGameRoundStoppedData}
                        />
                      </div>
                      {isMobile && (
                        <div className='game-btn-box'>
                          <CrashGameResultSection
                            crashGameRoundStoppedData={
                              crashGameRoundStoppedData
                            }
                          />
                        </div>
                      )}
                    </div> */}
                    <div>
                      <CrashGameTimer
                        crashGameTimerData={crashGameTimerData}
                        crashGameGraphTimerData={crashGameGraphTimerData}
                        crashGameRoundStartedData={crashGameRoundStartedData}
                        crashGameRoundStoppedData={crashGameRoundStoppedData}
                        crashGameRoundOnHoldData={crashGameRoundOnHoldData}
                        setLaunched={setLaunched}
                        launched={launched}
                        setIsCashOut={setIsCashOut}
                        showPlayerResult={showPlayerResult}
                        setVolume={setVolume}
                        gameWiseSounds={gameWiseSounds}
                      />
                    </div>

                  </div>
                </div>
              </section>
            </div>
          </div>
          <GameSettingsFooter
            setIsMaxBtnEnable={setIsMaxBtnEnable}
            isMaxBtnEnable={isMaxBtnEnable}
            setEnableTheatreMode={setEnableTheatreMode}
            profit={profit}
            wins={winCount}
            losses={lossCount}
            wagered={wagered}
            showAnimation={false}
            showInstantBet={false}
            resetStats={resetStats}
            customGameId={currentGameId}
            showInfoModal={showInfoModal}
            setShowInfoModal={setShowInfoModal}
            enableTheatreMode={enableTheatreMode}
            setShowPlayerResult={setShowPlayerResult}
            showPlayerResult={showPlayerResult}
            isShowPlayerResultBtn
            onGameVolumeChange={onGameVolumeChange}
            currentGameVolume={gameWiseSounds.crash}
            isCurrentGameFav={isCurrentGameFav}
            gameName='crash'
          />
        </div>
        <AboutCurrentGame currentGame={t('gameName')} />

        <div className='game-bet-list-mobile'>
          <HighlightedBetsSection />
        </div>

        <GamePopup id='gameInfoModal' title={t('gameInfo')}>
          <GameRuleContent
            game={t('gameName')} setShowInfoModal={setShowInfoModal}
            gameMaxBet={crashGameSetting?.maxBetData}
          />
        </GamePopup>
      </div>

      <GamePopup id='fairnessModal' title={t('fairness')}>
        <FairnessContent
          currentClientSeed=''
          setCurrentClientSeed={() => { }}
          lastMyBet={resultData?.length ? resultData[0] : allRoundHistoryData?.rows?.length ? allRoundHistoryData?.rows[0] : []}
          nextServerSeedHash={crashGameRoundStartedData?.data?.roundSignature || ''}
          dispatch={dispatch}
          addToast={addToast}
          currentGame='Crash'
          generateClientSeed={() => { }}
        />
      </GamePopup>

      <GamePopup id='maxBetModal' title={t('maxBet')}>
        <EnableMaxBet handleMaxBtnEnable={handleMaxBtnEnable} />
      </GamePopup>
    </main>
  )
}

export default memo(CrashGame)

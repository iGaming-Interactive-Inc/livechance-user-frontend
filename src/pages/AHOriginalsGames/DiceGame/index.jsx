import 'rc-tooltip/assets/bootstrap_white.css'
import './DiceGame.scss'

import { CloseIcon, RollIcon } from '../../../icons'

import AboutCurrentGame from '../../../components/AboutCurrentGame'
import GamePopup from '../../../components/GamePopup'
import EnableMaxBet from '../../../components/GamePopupContent/EnableMaxBet'
import FairnessContent from '../../../components/GamePopupContent/FairnessContent'
import GameRuleContent from '../../../components/GamePopupContent/GameRuleContent'

import GameSettingsFooter from '../../GameSettingFooter'
import HighlightedBetsSection from '../../HighlightedBetsSection'
import BetConditionModal from './components/BetSidebar/BetConditionModal/BetConditionModal'
import { BetSidebar } from './components/BetSidebar/BetSidebar'
import DiceSlider from './components/DiceSlider'
import { gameName } from './diceGame.helper'
import DiceGameResultSection from './DiceGameResultSection'
import useDiceGameHooks from './hooks/useDiceGameHooks'

const DiceGame = () => {
  const {
    t,
    enableTheatreMode, betAmount, setBetAmount,
    diceGameSettings, selectedWallet, isMaxBtnEnable,
    calculatePotentialWin, timeoutId, handleAutoBet,
    placeBet, handleCancelAutoBet, betCount,
    setBetCount, autoBetStarted, increasedByOnWin,
    setIncreasedByOnWin, increasedByOnLoss,
    setIncreasedByOnLoss, autoBetStopAmountOnProfit,
    autoBetStopAmountOnLoss, setAutoBetStopAmountOnLoss,
    setAutoBetStopAmountOnProfit, showBetConditionModal,
    setShowBetConditionModal, setBetMode, betMode,
    multiplier, setMultiplier, number, isRollOver,
    setIsRollOver, onChangeRollOver, onNumberChange,
    winChance, onWinChanceChange, onMultiplierChange,
    isLoggedIn, isGameRunning, // setIsGameRunning,
    betResult, clientSeed, generateClientSeed,
    dispatch, addToast, isInstantBet,
    enableAnimation, setIsInsantBet,
    setEnableAnimation, setMaxBetEnabled,
    maxBetEnabled, profit, wins,
    losses, wagered, resetStats,
    currentGameId, isCurrentGameFav,
    showInfoModal, setShowInfoModal,
    gameWiseSounds, onGameVolumeChange,
    rollOverRef, setIsMaxBtnEnable, diceBetHistory,
    handleMaxBtnEnable, setEnableTheatreMode
  } = useDiceGameHooks()
  return (
    <main className='main-section pt-0'>
      <div className={`dice-game-wrap container ${enableTheatreMode ? 'dice-container px-3 px-xxl-5' : 'p-3 p-md-2'}`}>
        <div className='game-box-wrapper dice-game-box-wrapper'>
          <div className='place-bet-section dice-place-bet-section'>
            <BetSidebar
              betAmount={betAmount}
              setBetAmount={setBetAmount}
              diceGameSettings={diceGameSettings}
              selectedWallet={selectedWallet}
              maxBetEnabled={isMaxBtnEnable}
              calculatePotentialWin={calculatePotentialWin}
              timeoutId={timeoutId}
              handleAutoBet={handleAutoBet}
              placeBet={placeBet}
              handleCancelAutoBet={handleCancelAutoBet}
              betCount={betCount}
              setBetCount={setBetCount}
              autoBetStarted={autoBetStarted}
              increasedByOnWin={increasedByOnWin}
              setIncreasedByOnWin={setIncreasedByOnWin}
              increasedByOnLoss={increasedByOnLoss}
              setIncreasedByOnLoss={setIncreasedByOnLoss}
              autoBetStopAmountOnProfit={autoBetStopAmountOnProfit}
              autoBetStopAmountOnLoss={autoBetStopAmountOnLoss}
              setAutoBetStopAmountOnLoss={setAutoBetStopAmountOnLoss}
              setAutoBetStopAmountOnProfit={setAutoBetStopAmountOnProfit}
              setShowBetConditionModal={setShowBetConditionModal}
              setBetMode={setBetMode}
              betMode={betMode}
              multiplier={multiplier}
              winChance={winChance}
              isLoggedIn={isLoggedIn}
              // setIsGameRunning={setIsGameRunning}
              isGameRunning={isGameRunning}
            />
          </div>

          <div className='game-section dice-game-section'>
            <div className='slider-section justify-content-md-between p-2 p-md-3'>
              <div className='mobile-slider-box-border align-items-center h-100 justify-content-between d-flex flex-column gap-5'>
                <DiceGameResultSection />

                <DiceSlider diceGameSettings={diceGameSettings} onNumberChange={onNumberChange} betResult={betResult} isGameRunning={isGameRunning} />

                <div className='dice-game-position'>
                  <div className='d-flex gap-2 justify-content-between'>
                    <div className=''>
                      <label className='form-label'>{t('multiplier')}</label>
                      <div className='input-holder position-relative'>
                        <input
                          type='number'
                          className='form-control input-holder'
                          placeholder='Multiplier'
                          step='any'
                          min={0}
                          value={multiplier}
                          disabled={isGameRunning}
                          onChange={e => {
                            onMultiplierChange(parseFloat(e?.target?.value))
                            setMultiplier(parseFloat(e?.target?.value))
                          }}
                        />
                        <button type='button' className='input-btn'>
                          <CloseIcon />
                        </button>
                      </div>
                    </div>

                    <div className=''>
                      <label className='form-label'>{isRollOver ? t('rollOver') : t('rollUnder')}</label>
                      <div className='input-holder position-relative'>
                        <input
                          type='number'
                          className='form-control input-holder'
                          value={number}
                          placeholder={isRollOver ? t('rollOver') : t('rollUnder')}
                          disabled={isGameRunning}
                          readOnly
                        />
                        <button
                          type='button'
                          className='input-btn'
                          disabled={isGameRunning}
                          onClick={() => {
                            setIsRollOver(prev => !prev)
                            rollOverRef.current = !isRollOver
                            const bar = document.getElementsByClassName('rangeslider')
                            const fillBar = document.getElementsByClassName('rangeslider__fill')
                            if (isRollOver) {
                              // Changing color on roll under/roll over toggle
                              bar[0].style.background = '#f50303'
                              fillBar[0].style.background = '#00e0ea'
                            } else {
                              bar[0].style.background = '#00e0ea'
                              fillBar[0].style.background = '#f50303'
                            }
                            onChangeRollOver()
                          }}
                        >
                          <RollIcon />
                        </button>
                      </div>
                    </div>

                    <div className=''>
                      <label className='form-label'>{t('winChance')}</label>
                      <div className='input-holder position-relative'>
                        <input
                          type='number'
                          className='form-control'
                          disabled={isGameRunning}
                          value={
                            winChance
                          }
                          placeholder={t('winChance')}
                          onChange={(e) => {
                            onWinChanceChange(e?.target?.value ? parseFloat(e?.target?.value) : 0)
                          }}
                        />
                        <button type='button' className='input-btn'>
                          <RollIcon />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>

        <GameSettingsFooter
          isInstantBet={isInstantBet}
          enableAnimation={enableAnimation}
          setIsInsantBet={setIsInsantBet}
          setEnableAnimation={setEnableAnimation}
          setMaxBetEnabled={setMaxBetEnabled}
          maxBetEnabled={maxBetEnabled}
          setEnableTheatreMode={setEnableTheatreMode}
          profit={profit}
          wins={wins}
          losses={losses}
          wagered={wagered}
          showAnimation
          showInstantBet
          resetStats={resetStats}
          customGameId={currentGameId}
          isCurrentGameFav={isCurrentGameFav}
          showInfoModal={showInfoModal}
          setShowInfoModal={setShowInfoModal}
          enableTheatreMode={enableTheatreMode}
          isShowPlayerResultBtn={false}
          setIsMaxBtnEnable={setIsMaxBtnEnable}
          isMaxBtnEnable={isMaxBtnEnable}
          onGameVolumeChange={onGameVolumeChange}
          currentGameVolume={gameWiseSounds.dice}
          gameName={gameName}
        />

        <AboutCurrentGame currentGame={t('gameName')} />
        <div className='game-bet-list-mobile'>
          <HighlightedBetsSection />
        </div>
      </div>

      <GamePopup id='gameInfoModal' title={t('labels.gameInfo')}>
        <GameRuleContent game='dice' />
      </GamePopup>

      {showBetConditionModal &&
        <BetConditionModal
          showBetConditionModal={showBetConditionModal}
          setShowBetConditionModal={setShowBetConditionModal}
        />}

      <GamePopup id='fairnessModal' title={t('labels.fairness')}>
        <FairnessContent
          currentClientSeed={clientSeed || ''}
          setCurrentClientSeed={() => { }}
          lastMyBet={betResult || (diceBetHistory && diceBetHistory?.rows[0])}
          nextServerSeedHash={betResult?.nextServerSeedHash || ''}
          dispatch={dispatch}
          addToast={addToast}
          currentGame='Dice'
          generateClientSeed={generateClientSeed}
        />
      </GamePopup>

      <GamePopup id='maxBetModal' title={t('labels.maxBet')}>
        <EnableMaxBet handleMaxBtnEnable={handleMaxBtnEnable} />
      </GamePopup>
    </main>
  )
}

export default DiceGame

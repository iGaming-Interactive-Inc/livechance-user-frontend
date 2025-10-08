import './blackjack.scss'

import GamePopup from '../../../../components/GamePopup'
import GameRuleContent from '../../../../components/GamePopupContent/BlackjackGameRuleContent'
import EnableMaxBet from '../../../../components/GamePopupContent/EnableMaxBet'
import FairnessContent from '../../../../components/GamePopupContent/FairnessContent'
import HotKeysContent from '../../../../components/GamePopupContent/HotKeysContent'

import { DoubleIcon, HitIcon, SplitIcon, StandIcon } from '../../../../icons'
import { getCurrentSelectedCurrencyIcon } from '../../../../utils/common-functions'

import BlackJackContainer from './BlackjackContainer'
import GameSettingsFooter from '../../../GameSettingFooter'
import HighlightedBetsSection from '../../../HighlightedBetsSection'
import AboutCurrentGame from '../../../../components/AboutCurrentGame'
import LobbyWin from '../../../../components/LobbyWins/LobbyWin'

import useBlackjackGameHooks from './hooks/useBlackjackGameHooks'

const BlackjackGame = () => {
  const {
    t,
    isTheatreMode,
    betAmount,
    handleBetAmountChange,
    gameOn,
    halfBetAmount,
    doubleBetAmount,
    isMaxBtnEnable,
    maxBetAmount,
    showInsurance,
    onDealing,
    handleHitBet,
    handleStandBet,
    currentStateOfGame,
    advanceGame,
    currentStateOfSplitedGame,
    isInsuranceEnable,
    handleSplitBet,
    handleDoubleBet,
    handleInsurance,
    token,
    handlePlaceBet,
    isGameUILoaded,
    setIsGameAssetLoaded,
    isGameAssetLoaded,
    setIsGameUILoaded,
    setIsTheatreMode,
    handleMaxBtnEnable,
    currentClientSeed,
    setCurrentClientSeed,
    myBlackjackTransactions,
    nextServerSeed,
    dispatch,
    addToast
  } = useBlackjackGameHooks()
  return (
    <main className='main-section'>
      <section className='game-section blackjack-section'>
        <div className={`${!isTheatreMode ? 'custom-wrapper' : ''}`}>
          <div className='game-border'>
            <div className='game-box-wrapper'>
              <div className='place-bet-section'>
                <div className='form-box'>
                  <div className='d-flex flex-column'>
                    <div className='mb-2 order-2 order-lg-1'>
                      <label className='form-label'>{t('input.amount')}</label>
                      <div className='input-wrapper'>
                        <div className='currency-icon'>
                          {getCurrentSelectedCurrencyIcon()}
                        </div>
                        <input
                          type='number'
                          value={betAmount}
                          onChange={handleBetAmountChange}
                          className='gameInput'
                          disabled={gameOn}
                        />

                        <div className='action-group'>
                          <div className='d-flex align-items-center gap-2'>
                            <button type='button' className='bet-amount-btn border-0' onClick={halfBetAmount} disabled={gameOn}>
                              <span className='text'>{t('input.half')}</span>
                            </button>
                            <button type='button' className='bet-amount-btn border-0' onClick={doubleBetAmount} disabled={gameOn}>
                              <span className='text'>{t('input.double')}</span>
                            </button>
                            {isMaxBtnEnable && (
                              <button type='button' className='bet-amount-btn border-0' onClick={maxBetAmount} disabled={gameOn}>
                                <span className='text'>{t('input.max')}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className='d-flex flex-wrap gap-2 action-button-group order-0 order-lg-2'>
                      {!showInsurance
                        ? (
                          <>
                            <div className='flex-basis-49'>
                              <button type='button' className='action-button' disabled={!gameOn || onDealing} onClick={handleHitBet}>
                                <span className='text'>{t('buttons.hit')}</span>
                                <span className='icon'>
                                  <HitIcon />
                                </span>
                              </button>
                            </div>

                            <div className='flex-basis-49'>
                              <button type='button' className='action-button' disabled={!gameOn || onDealing} onClick={handleStandBet}>
                                <span className='text'>{t('buttons.stand')}</span>
                                <span className='icon'>
                                  <StandIcon />
                                </span>
                              </button>
                            </div>

                            <div className='flex-basis-49'>
                              <button type='button' className='action-button' disabled={!gameOn || !currentStateOfGame?.canSplit || advanceGame || !!currentStateOfSplitedGame?.splitBets?.length || onDealing || isInsuranceEnable} onClick={handleSplitBet}>
                                <span className='text'>{t('buttons.split')}</span>
                                <span className='icon'>
                                  <SplitIcon />
                                </span>
                              </button>
                            </div>

                            <div className='flex-basis-49'>
                              <button type='button' className='action-button' disabled={!gameOn || !currentStateOfGame?.canDouble || advanceGame || !!currentStateOfSplitedGame?.splitBets?.length || onDealing || isInsuranceEnable} onClick={handleDoubleBet}>
                                <span className='text'>{t('buttons.double')}</span>
                                <span className='icon'>
                                  <DoubleIcon />
                                </span>
                              </button>
                            </div>
                          </>
                          )
                        : (
                          <div className='d-flex flex-column w-100 action-button-group'>
                            <div className=''>
                              <label className='form-label'>{t('buttons.insurance')}</label>
                            </div>

                            <div className='flex-1 mb-2'>
                              <button type='button' className='w-100 action-button' onClick={() => handleInsurance(true)}>
                                <span className='text'>{t('buttons.acceptInsurance')}</span>
                              </button>
                            </div>

                            <div className='flex-1'>
                              <button type='button' className='w-100 action-button' onClick={() => handleInsurance(false)}>
                                <span className='text'>{t('buttons.noInsurance')}</span>
                              </button>
                            </div>
                          </div>
                          )}
                    </div>

                    <div className='order-lg-3'>
                      {token
                        ? <button type='button' className='w-100 game-button' onClick={handlePlaceBet} disabled={!isGameUILoaded || gameOn || showInsurance || onDealing}>{t('buttons.play')}</button>
                        : <button type='button' className='w-100 game-button' data-bs-toggle='modal' data-bs-target='#registerModal'>{t('buttons.play')}</button>}
                    </div>
                  </div>
                  <LobbyWin gameId={3} />
                </div>
              </div>

              <div className='game-section'>
                <BlackJackContainer setIsGameAssetLoaded={setIsGameAssetLoaded} isGameAssetLoaded={isGameAssetLoaded} setIsGameUILoaded={setIsGameUILoaded} />
              </div>
            </div>

            <GameSettingsFooter
              setEnableTheatreMode={setIsTheatreMode}
            />
          </div>
          <AboutCurrentGame currentGame='Blackjack' />
        </div>
        <div className='game-bet-list-mobile'>
          <HighlightedBetsSection />
        </div>
      </section>

      {/* MAX BET MODAL START */}
      <GamePopup id='maxBetModal' title={t('gameFooter.settingMenuList.maxBet')}>
        <EnableMaxBet handleMaxBtnEnable={handleMaxBtnEnable} />
      </GamePopup>

      {/* GAME INFO MODAL START */}
      <GamePopup id='gameInfoModal' title={t('gameFooter.settingMenuList.gameInfo')}>
        <GameRuleContent game='blackjack' />
      </GamePopup>

      {/* HOTKEYS MODAL START */}
      <GamePopup id='hotkeysModal' title='Hot keys'>
        <HotKeysContent />
      </GamePopup>

      {/* FAIRNESS MODAL START */}
      <GamePopup id='fairnessModal' title={t('gameFooter.fairness')}>
        <FairnessContent
          currentClientSeed={currentClientSeed || ''}
          setCurrentClientSeed={setCurrentClientSeed}
          lastMyBet={myBlackjackTransactions?.rows[0]}
          nextServerSeedHash={nextServerSeed}
          dispatch={dispatch}
          addToast={addToast}
          currentGame='BlackJack'
          generateClientSeed={() => { }}
        />
      </GamePopup>
    </main>
  )
}

export default BlackjackGame

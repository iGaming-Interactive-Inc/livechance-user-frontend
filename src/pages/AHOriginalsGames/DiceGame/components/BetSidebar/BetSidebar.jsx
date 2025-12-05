import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { removeStrategy, setInitialStrategies, setSelectedStrategy, setStrategyId, setStrategyMode } from '../../../../../redux-store/redux-slices/strategy'
import { BET_MODES } from '../../../../../utils/constants'
import { DEFAULT_DICE_GAME_STRATEGIES } from '../../DiceGameConstants'
import './BetSidebar.scss'
import CreateStrategy from './CreateStrategyModal'
import UserDisclaimer from './UsageDisclaimer/UserDisclaimer'
import LobbyWin from '../../../../../components/LobbyWins/LobbyWin'
import { getCurrentSelectedCurrencyIcon } from '../../../../../utils/common-functions'

export const BetSidebar = (props) => {
  const {
    betAmount,
    setBetAmount,
    diceGameSettings,
    selectedWallet,
    maxBetEnabled,
    calculatePotentialWin,
    timeoutId,
    handleAutoBet,
    placeBet,
    handleCancelAutoBet,
    betCount,
    setBetCount,
    autoBetStarted,
    increasedByOnWin,
    setIncreasedByOnWin,
    increasedByOnLoss,
    setIncreasedByOnLoss,
    autoBetStopAmountOnProfit,
    autoBetStopAmountOnLoss,
    setAutoBetStopAmountOnLoss,
    setAutoBetStopAmountOnProfit,
    setShowBetConditionModal,
    setBetMode,
    betMode,
    multiplier,
    winChance,
    isLoggedIn,
    isGameRunning
  } = props
  const dispatch = useDispatch()
  const { t } = useTranslation('diceGame')
  const buttonRef = useRef(null)
  const [resetOnWin, setResetOnWin] = useState(false)
  const [resetOnLoss, setResetOnLoss] = useState(false)
  const [deleteStrategy, setDeleteStrategy] = useState(0)
  const [showCreateStrategyModal, setShowCreateStrategyModal] = useState(false)
  const [userDisclaimerModal, setUserDisclaimerModal] = useState({ show: false, showAgain: true, clicked: false })
  const { strategies, selectedStrategy } = useSelector(state => state.strategy)

  const handleClickOutside = (event) => {
    if (buttonRef.current && !buttonRef.current.contains(event.target)) {
      setDeleteStrategy(0)
    }
  }

  useEffect(() => {
    if (deleteStrategy === 1) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
    if (deleteStrategy === 2) {
      dispatch(removeStrategy())
      setDeleteStrategy(0)
    }
  }, [deleteStrategy])

  useEffect(() => {
    if (betMode !== BET_MODES.STRATEGY) {
      dispatch(setStrategyMode(false))
      return
    }
    dispatch(setStrategyMode(true))
  }, [betMode])

  useEffect(() => {
    const strategiesSaved = JSON.parse(localStorage.getItem('strategiesSaved'))
    const userDisclaimer = JSON.parse(localStorage.getItem('userDisclaimer'))
    if (strategiesSaved?.length) {
      dispatch(setInitialStrategies(strategiesSaved))
    } else {
      dispatch(setInitialStrategies(DEFAULT_DICE_GAME_STRATEGIES))
    }

    if (userDisclaimer) {
      setUserDisclaimerModal(userDisclaimer)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('strategiesSaved', JSON.stringify(strategies))
  }, [strategies])

  useEffect(() => {
    localStorage.setItem('userDisclaimer', JSON.stringify(userDisclaimerModal))
  }, [userDisclaimerModal])

  return (
    <>
      <div className='content-box d-flex flex-column bet-slider-wrapper'>
        <div className='bet-type-form-wrapper'>
          <div className='nav-box auto-manual-tab'>
            <ul className='nav nav-pills nav-fill w-100 mb-1' id='pills-tab' role='tablist'>
              <li className='nav-item flex-1 d-flex' role='presentation'>
                <button
                  onClick={() => {
                    setBetMode(BET_MODES.MANUAL)
                  }}
                  disabled={isGameRunning}
                  className={`nav-link w-100 justify-content-center ${betMode === BET_MODES.MANUAL ? 'active' : ''} `}
                  id='pills-manual-tab'
                  type='button'
                >{t('tabs.manual')}
                </button>
              </li>
              <li className='nav-item flex-1 d-flex' role='presentation'>
                <button
                  className={`nav-link w-100 justify-content-center ${betMode === BET_MODES.AUTO ? 'active' : ''} `}
                  id='pills-auto-tab'
                  type='button' role='tab'
                  onClick={() => {
                    setBetMode(BET_MODES.AUTO)
                  }}
                  disabled={isGameRunning}
                >{t('tabs.auto')}
                </button>
              </li>
              <li className='nav-item flex-1' role='presentation'>
                <button
                  className={`nav-link w-100 d-block justify-content-center ${betMode === BET_MODES.STRATEGY ? 'active' : ''} `}
                  id='pills-strategy-tab'
                  type='button'
                  onClick={() => {
                    setBetMode(BET_MODES.STRATEGY)
                    setUserDisclaimerModal(state => ({ ...state, show: true }))
                  }}
                  disabled={isGameRunning}
                >
                  Strategy
                </button>
              </li>
            </ul>
          </div>

          <div className='tab-content' id='pills-tabContent'>
            {/* Manual BET */}
            <div
              className={`tab-pane ${betMode === BET_MODES.MANUAL ? 'show active' : ''} fade`}
              id='pills-manual'
            >
              <div className='d-flex manual-bet-wrapper'>
                <div className='manual-bet-wrapper-form-fields'>
                  <div className='mb-2 order-1 order-md-0'>
                    <label className='form-label'><span>{t('labels.amount')}</span></label>
                    <div className='input-wrapper'>
                      <div className='currency-icon'>
                        {getCurrentSelectedCurrencyIcon()}
                      </div>

                      <input
                        type='number'
                        value={betAmount}
                        disabled={isGameRunning}
                        onChange={(e) => {
                          setBetAmount(parseFloat(e?.target?.value))
                        }}
                        placeholder={t('labels.amount')}
                        className='gameInput'
                      />
                      <div className='action-group'>
                        <div className='d-flex align-items-center gap-2'>
                          <button
                            type='button'
                            className='bet-amount-btn border-0'
                            onClick={() => {
                              const minBetAmt = parseFloat(
                                diceGameSettings?.minBet?.[
                                  selectedWallet?.currency?.code
                                ]
                              )
                              if (minBetAmt <= parseFloat(betAmount / 2)) {
                                setBetAmount(parseFloat(betAmount / 2))
                              }
                            }}
                            disabled={isGameRunning}
                          >
                            {t('inputs.half')}
                          </button>

                          <button
                            type='button'
                            className='bet-amount-btn border-0'
                            onClick={() => {
                              const maxBetAmt = parseFloat(
                                diceGameSettings?.maxBet?.[
                                  selectedWallet?.currency?.code
                                ]
                              )
                              if (maxBetAmt >= parseFloat(betAmount * 2)) {
                                setBetAmount(parseFloat(betAmount * 2))
                              }
                            }}
                            disabled={isGameRunning}
                          >
                            {t('inputs.double')}
                          </button>

                          {maxBetEnabled &&
                            <button
                              type='button'
                              className='bet-amount-btn border-0'
                              onClick={() => {
                                const maxBetAmt = parseFloat(
                                  diceGameSettings?.maxBet?.[
                                    selectedWallet?.currency?.code
                                  ]
                                )
                                setBetAmount(maxBetAmt || 1)
                              }}
                              disabled={isGameRunning}
                            >
                              {t('buttons.max')}
                            </button>}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className='order-1 order-md-0 mb-2'>
                    <label className='form-label'>{t('labels.profitOnWin')}</label>

                    <div className='input-wrapper'>
                      <div className='currency-icon'>
                        {getCurrentSelectedCurrencyIcon()}
                      </div>
                      <input
                        type='text'
                        value={calculatePotentialWin()}
                        placeholder={t('labels.profitOnWin')}
                        disabled={isGameRunning}
                        readOnly
                        className='gameInput light-input'
                      />
                    </div>
                  </div>

                </div>

                <div className='mb-2 order-1 order-md-0'>
                  {isLoggedIn
                    ? (
                      <button
                        className='game-button w-100'
                        disabled={!multiplier || !betAmount || !winChance || isGameRunning}
                        onClick={() => {
                          placeBet(false)
                        }}
                      >
                        <div>
                          {t('buttons.play')}
                        </div>
                      </button>)
                    : <button type='button' className='game-button w-100' data-bs-toggle='modal' data-bs-target='#registerModal'>Play</button>}
                </div>
              </div>
            </div>
            {/* Manual BET END */}

            {/* AUTO BET */}
            <div className={`tab-pane ${betMode === BET_MODES.AUTO ? 'show active' : ''} fade`} id='pills-auto'>
              <div className='auto-bet-wrapper'>
                <div className='auto-bet-wrapper-form-fields'>
                  <div className='mb-2 order-1 order-lg-0'>
                    <label className='form-label'><span>{t('labels.amount')}</span></label>
                    <div className='input-wrapper'>
                      <div className='currency-icon'>
                        {getCurrentSelectedCurrencyIcon()}
                      </div>
                      <input
                        type='number'
                        placeholder={t('labels.amount')}
                        value={betAmount}
                        disabled={isGameRunning}
                        onChange={(e) => {
                          setBetAmount(parseFloat(e?.target?.value))
                        }}
                        className='gameInput'
                      />
                      <div className='action-group'>
                        <div className='d-flex align-items-center gap-2'>
                          <button
                            type='button'
                            className='bet-amount-btn border-0'
                            disabled={isGameRunning}
                            onClick={() => {
                              const minBetAmt = parseFloat(
                                diceGameSettings?.minBet?.[
                                  selectedWallet?.currency?.code
                                ]
                              )
                              if (minBetAmt <= parseFloat(betAmount / 2)) {
                                setBetAmount(parseFloat(betAmount / 2))
                              }
                            }}
                          >
                            {t('inputs.half')}
                          </button>

                          <button
                            type='button'
                            className='bet-amount-btn border-0'
                            disabled={isGameRunning}
                            onClick={() => {
                              const maxBetAmt = parseFloat(
                                diceGameSettings?.maxBet?.[
                                  selectedWallet?.currency?.code
                                ]
                              )
                              if (maxBetAmt >= parseFloat(betAmount * 2)) {
                                setBetAmount(parseFloat(betAmount * 2))
                              }
                            }}
                          >
                            {t('inputs.double')}
                          </button>

                          {maxBetEnabled &&
                            <button
                              type='button'
                              className='bet-amount-btn border-0'
                              disabled={isGameRunning}
                              onClick={() => {
                                const maxBetAmt = parseFloat(
                                  diceGameSettings?.maxBet?.[
                                    selectedWallet?.currency?.code
                                  ]
                                )
                                setBetAmount(maxBetAmt || 1)
                              }}
                            >
                              {t('buttons.max')}
                            </button>}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className='mb-2 order-1 order-lg-0'>
                    <label className='form-label'>{t('inputs.noOfBets')}</label>
                    <div className='input-wrapper'>
                      <div className='currency-icon'>
                        {getCurrentSelectedCurrencyIcon()}
                      </div>
                      <input
                        type='text'
                        className='gameInput'
                        placeholder={t('inputs.noOfBets')}
                        value={betCount}
                        disabled={isGameRunning}
                        onChange={(e) =>
                          setBetCount(
                            e?.target?.value
                              ? parseInt(e?.target?.value)
                              : ''
                          )}
                      />
                    </div>
                  </div>

                  <div className='mb-2 order-1 order-lg-0'>
                    <label className='form-label'>{t('labels.onWin')}</label>
                    <div className='input-wrapper'>
                      <div className='on-action-group h-100'>
                        <div className='d-flex align-items-center h-100 button-group'>
                          <button
                            type='button'
                            className={`btn bet-amount-btn py-0 h-100 ${!resetOnWin ? 'active' : ''}`}
                            onClick={() => {
                              setIncreasedByOnWin(0)
                              setResetOnWin(false)
                            }}
                            disabled={isGameRunning}
                          >
                            {t('buttons.reset')}
                          </button>

                          <button
                            type='button'
                            className={`btn bet-amount-btn py-0 h-100 text-nowrap mx-1 ${resetOnWin ? 'active' : ''}`}
                            onClick={() => {
                              setResetOnWin(true)
                            }}
                            disabled={isGameRunning}
                          >
                            {t('buttons.increaseBy')}
                          </button>
                        </div>
                      </div>

                      <input
                        type='number'
                        className='gameInput ps-2'
                        placeholder='0.00'
                        value={increasedByOnWin}
                        onChange={(e) => setIncreasedByOnWin(e?.target?.value)}
                        disabled={!resetOnWin || isGameRunning}
                      />
                    </div>
                  </div>

                  <div className='mb-2 order-1 order-lg-0'>
                    <label className='form-label'>{t('labels.onLoss')}</label>
                    <div className='input-wrapper'>
                      <div className='on-action-group h-100'>
                        <div className='d-flex align-items-center h-100 button-group'>
                          <button
                            type='button'
                            className={`btn bet-amount-btn py-0 h-100 ${!resetOnLoss ? 'active' : ''}`}
                            onClick={() => {
                              setIncreasedByOnLoss(0)
                              setResetOnLoss(false)
                            }}
                            disabled={isGameRunning}
                          >
                            {t('buttons.reset')}
                          </button>

                          <button
                            type='button'
                            className={`btn bet-amount-btn py-0 text-nowrap mx-1 h-100 ${resetOnLoss ? 'active' : ''}`}
                            onClick={() => {
                              setResetOnLoss(true)
                            }}
                            disabled={isGameRunning}
                          >
                            {t('buttons.increaseBy')}
                          </button>
                        </div>
                      </div>
                      <input
                        type='number'
                        className='gameInput ps-2'
                        placeholder='0.00'
                        value={increasedByOnLoss}
                        onChange={(e) => setIncreasedByOnLoss(e?.target?.value)}
                        disabled={!resetOnLoss || isGameRunning}
                      />
                    </div>
                  </div>

                  <div className='d-flex gap-2'>
                    <div className='mb-2 order-1 order-lg-0 w-100'>
                      <label className='form-label d-flex justify-content-between'><span>{t('labels.stopOnProfit')}</span></label>
                      <div className='input-group'>
                        <input
                          type='text'
                          value={autoBetStopAmountOnProfit}
                          placeholder='Number of Bets'
                          disabled={isGameRunning}
                          onChange={(e) => setAutoBetStopAmountOnProfit(e?.target?.value)}
                          className='gameInput ps-2'
                        />
                      </div>
                    </div>

                    <div className='mb-2 order-1 order-lg-0 w-100'>
                      <label className='form-label d-flex justify-content-between'><span>{t('labels.stopOnLoss')}</span></label>
                      <div className='input-group'>
                        <input
                          type='text'
                          value={autoBetStopAmountOnLoss}
                          disabled={isGameRunning}
                          placeholder='Number of Bets'
                          onChange={(e) => setAutoBetStopAmountOnLoss(e?.target?.value)}
                          className='gameInput ps-2'
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className='mb-2 order-0 order-lg-1'>
                  {isLoggedIn
                    ? (
                      <button
                        className='game-button w-100'
                        disabled={!multiplier || !betAmount || !winChance}
                        onClick={() => {
                          if (timeoutId) {
                            handleCancelAutoBet()
                            return
                          }
                          handleAutoBet()
                        }}
                      >
                        {autoBetStarted
                          ? (
                            <div>
                              <span className='d-block'>{t('inputs.cancel')}</span>
                            </div>
                            )
                          : (
                            <div>
                              {t('buttons.startAutoBet')}
                            </div>
                            )}
                      </button>)
                    : <button type='button' className='game-button w-100' data-bs-toggle='modal' data-bs-target='#registerModal'>{t('buttons.startAutoBet')}</button>}
                </div>
              </div>
            </div>
            {/* AUTO BET END */}

            {/* STRATEGY */}
            <div
              className={`tab-pane ${betMode === BET_MODES.STRATEGY ? 'show active' : ''} fade`}
              id='pills-strategy'
            >
              <div className='strategy-bet-wrapper'>
                <div className='strategy-bet-wrapper-form-fields'>
                  <div className='mb-2 order-1 order-lg-0'>
                    <label className='form-label d-flex justify-content-between'><span>Amount</span></label>
                    <div className='input-wrapper'>
                      <div className='currency-icon'>
                        {getCurrentSelectedCurrencyIcon()}
                      </div>
                      <input
                        type='number'
                        placeholder='Amount'
                        value={betAmount}
                        disabled={isGameRunning}
                        onChange={(e) => {
                          setBetAmount(parseFloat(e?.target?.value))
                        }}
                        className='gameInput'
                      />
                      <div className='action-group'>
                        <div className='d-flex align-items-center gap-2'>
                          <button
                            type='button'
                            className='bet-amount-btn border-0'
                            onClick={() => {
                              const minBetAmt = parseFloat(
                                diceGameSettings?.minBet?.[
                                  selectedWallet?.currency?.code
                                ]
                              )
                              if (minBetAmt <= parseFloat(betAmount / 2)) {
                                setBetAmount(parseFloat(betAmount / 2))
                              }
                            }}
                            disabled={isGameRunning}
                          >
                            {t('inputs.half')}
                          </button>

                          <button
                            type='button'
                            className='bet-amount-btn border-0'
                            onClick={() => {
                              const maxBetAmt = parseFloat(
                                diceGameSettings?.maxBet?.[
                                  selectedWallet?.currency?.code
                                ]
                              )
                              if (maxBetAmt >= parseFloat(betAmount * 2)) {
                                setBetAmount(parseFloat(betAmount * 2))
                              }
                            }}
                            disabled={isGameRunning}
                          >
                            {t('inputs.double')}
                          </button>

                          {maxBetEnabled &&
                            <button
                              type='button'
                              className='bet-amount-btn border-0'
                              onClick={() => {
                                const maxBetAmt = parseFloat(
                                  diceGameSettings?.maxBet?.[
                                    selectedWallet?.currency?.code
                                  ]
                                )
                                setBetAmount(maxBetAmt || 1)
                              }}
                              disabled={isGameRunning}
                            >
                              {t('buttons.max')}
                            </button>}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className='mb-2 order-1 order-lg-0'>
                    <label className='form-label'>{t('inputs.noOfBets')}</label>
                    <div className='input-wrapper'>
                      <div className='currency-icon'>
                        {getCurrentSelectedCurrencyIcon()}
                      </div>
                      <input
                        type='text'
                        className='gameInput'
                        value={betCount}
                        placeholder={t('inputs.noOfBets')}
                        onChange={(e) => {
                          setBetCount(
                            e?.target?.value
                              ? parseInt(e?.target?.value)
                              : '')
                        }}
                        disabled={isGameRunning}
                      />
                      {/* <span className=' position-absolute end-0'>
                        <img src='/assets/images/dice/new/infinite-mathematical.png' alt='Math icon' />
                      </span> */}
                    </div>
                  </div>

                  {/* Strategy */}
                  <div className='mb-2 order-1 order-lg-0'>
                    <label className='form-label d-flex justify-content-between align-items-center'>
                      <span>{t('labels.selectStrategy')}</span>
                      <button
                        type='button'
                        className='border-0 bg-transparent text-white fw-bold'
                        onClick={(e) => {
                          setShowCreateStrategyModal(true)
                        }}
                        disabled={isGameRunning}
                      >
                        {t('buttons.createStrategy')}
                      </button>
                    </label>
                    <select
                      onChange={(e) =>
                        dispatch(setSelectedStrategy(e.target.value))}
                      className='form-control'
                      id='strategy_select_box'
                      value={selectedStrategy}
                      disabled={isGameRunning}
                    >
                      {strategies.map(strategy =>
                        <option
                          key={strategy.label}
                          value={strategy.label}
                        >
                          {strategy.label}
                        </option>)}
                    </select>
                  </div>

                  <div className='mb-2 order-1 order-lg-0 dice-amt-btn-wrap'>
                    <label className='form-label d-flex justify-content-between'>
                      <span>
                        {t('labels.condition')}
                      </span>

                      <button
                        type='button'
                        className='fw-bold text-white border-0 bg-transparent'
                        onClick={(e) => {
                          setShowBetConditionModal(true)
                        }}
                        disabled={isGameRunning}
                      >
                        {t('buttons.editStrategy')}
                      </button>
                    </label>
                    <div className='d-flex gap-2'>
                      {strategies?.filter(strategy => strategy?.label === selectedStrategy).map(condition =>
                        condition.blocks.map((block, index) =>
                          <button
                            type='button'
                            key={block.id}
                            className='condition-button'
                            onClick={() => {
                              dispatch(setStrategyId(block.id))
                              setShowBetConditionModal(true)
                            }}
                          >
                            {index + 1}
                          </button>
                        ))}

                    </div>
                  </div>
                </div>
                <div className='order-0 order-lg-1'>
                  {isLoggedIn
                    ? (
                      <button
                        className='game-button w-100'
                        disabled={!multiplier || !betAmount || !winChance}
                        onClick={() => {
                          if (timeoutId) {
                            handleCancelAutoBet()
                            return
                          }
                          handleAutoBet()
                        }}
                      >
                        {autoBetStarted
                          ? (
                            <div>
                              <span className='d-block'>{t('inputs.cancel')}</span>
                            </div>
                            )
                          : (
                            <div>
                              {t('buttons.startAutoBet')}
                            </div>
                            )}
                      </button>)
                    : <button type='button' className='game-button w-100' data-bs-toggle='modal' data-bs-target='#registerModal'>{t('buttons.startAutoBet')}</button>}
                </div>
              </div>
            </div>

            {/* STRATEGY END */}
          </div>

        </div>
        <LobbyWin gameId={2} />
      </div>
      {showCreateStrategyModal &&
        <CreateStrategy
          setShowBetConditionModal={setShowBetConditionModal}
          setShowCreateStrategyModal={setShowCreateStrategyModal}
        />}
      {(userDisclaimerModal.show && !userDisclaimerModal.clicked) && <UserDisclaimer userDisclaimerModal={userDisclaimerModal} setUserDisclaimerModal={setUserDisclaimerModal} />}
    </>
  )
}

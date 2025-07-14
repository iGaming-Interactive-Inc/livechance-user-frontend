import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { removeStrategy, setInitialStrategies, setSelectedStrategy, setStrategyId, setStrategyMode } from '../../../../../redux-store/redux-slices/strategy'
import { BET_MODES } from '../../../../../utils/constants'
import CreateStrategy from './CreateStrategyModal'
import './BetSidebar.scss'
import UserDisclaimer from './UsageDisclaimer/UserDisclaimer'
import WonderGirlSection from '../../../../../components/WonderGirlSection'
import { DEFAULT_DICE_GAME_STRATEGIES } from '../../DiceGameConstants'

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
      <div className='bet-section'>
        <div className='form-box px-3 pt-3'>
          <div className='d-flex flex-column-reverse flex-lg-column'>
            <ul className='nav nav-pills nav-small mx-0 mb-md-3' id='pills-tab' role='tablist'>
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
                ><img src='/assets/images/dice/new/strategy-icon.png' alt='Strategy' width='15' className='align-text-bottom' />
                </button>
              </li>
            </ul>
            <div className='tab-content' id='pills-tabContent'>
              <div
                className={`tab-pane ${betMode === BET_MODES.MANUAL ? 'show active' : ''} fade`}
                id='pills-manual'
              >
                <div className='row'>
                  <div className='mb-3 mb-md-2 col-12'>
                    <label className='form-label d-flex justify-content-between'><span>{t('labels.amount')}</span></label>
                    <div className='input-group'>
                      <input
                        type='number'
                        className='form-control input-coin'
                        style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                        value={betAmount}
                        disabled={isGameRunning}
                        onChange={(e) => {
                          setBetAmount(parseFloat(e?.target?.value))
                        }}
                        placeholder={t('labels.amount')}
                      />
                      {/* <span className='icon pt-2 px-1' style={{ width: '26px', backgroundColor: '#000625' }}>
                        <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                      </span> */}
                      <button
                        type='button'
                        className='btn bet-amount-btn input-group-text py-0 fw-bold px-4 px-lg-3'
                        onClick={() => {
                          const minBetAmt = parseFloat(
                            diceGameSettings?.minBet?.[
                              selectedWallet?.currency?.code
                            ]
                          )
                          if (minBetAmt <= parseFloat(betAmount / 2)) {
                            setBetAmount(parseFloat(betAmount / 2))
                          }
                          // setBetInputBtnStatus((prev) => ({
                          //   ...prev,
                          //   isHalf: true
                          // }))
                        }}
                        disabled={isGameRunning}
                      >
                        {t('inputs.half')}
                      </button>
                      <button
                        type='button'
                        className='btn bet-amount-btn input-group-text py-0 fw-bold px-4 px-lg-3'
                        onClick={() => {
                          const maxBetAmt = parseFloat(
                            diceGameSettings?.maxBet?.[
                              selectedWallet?.currency?.code
                            ]
                          )
                          if (maxBetAmt >= parseFloat(betAmount * 2)) {
                            setBetAmount(parseFloat(betAmount * 2))
                          }
                          // setBetInputBtnStatus((prev) => ({
                          //   ...prev,
                          //   isHalf: false
                          // }))
                        }}
                        disabled={isGameRunning}
                      >
                        {t('inputs.double')}
                      </button>
                      {maxBetEnabled &&
                        <button
                          type='button'
                          className='btn bet-amount-btn py-0 text-nowrap fw-bold input-group-text'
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
                  <div className='col-12 mb-3 order-2 order-lg-1'>
                    <div className='d-flex'>
                      <label className='form-label'>{t('labels.profitOnWin')}</label>
                    </div>
                    <div className='input-holder position-relative'>
                      <div className='input-group'>
                        <input
                          type='text'
                          className='form-control input-coin'
                          style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                          value={calculatePotentialWin()}
                          placeholder={t('labels.profitOnWin')}
                          disabled={isGameRunning}
                          readOnly
                        />
                        {/* <span className='icon pt-2 px-1' style={{ width: '26px', backgroundColor: '#000625' }}>
                          <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                        </span> */}
                      </div>
                    </div>
                  </div>
                  <div className='col-xl-12 mb-3 order-1 order-lg-2'>
                    {isLoggedIn
                      ? (
                        <button
                          className='btn btn-bet dice-bet w-100'
                          disabled={!multiplier || !betAmount || !winChance || isGameRunning}
                          onClick={() => {
                            placeBet(false)
                          }}
                        >
                          <div>
                            {t('buttons.play')}
                          </div>
                        </button>)
                      : <button type='button' className='btn btn-bet dice-bet w-100' data-bs-toggle='modal' data-bs-target='#registerModal'>Play</button>}
                  </div>
                  <div className='col-xl-12 order-2 order-lg-3'>
                    {/* <img src='/assets/images/dice/dice-sidebar-img.png' alt='Img' className='img-fluid' /> */}
                    <WonderGirlSection altImg='/assets/images/dice/dice-sidebar-img.png' />
                  </div>

                </div>
              </div>
              {/* AUTO BET */}
              <div
                className={`tab-pane ${betMode === BET_MODES.AUTO ? 'show active' : ''} fade`}
                id='pills-auto'
              >
                <div className='row'>
                  <div className='col-xl-12 mb-3 mb-md-2 order-1 order-lg-0'>
                    <label className='form-label d-flex justify-content-between'><span>{t('labels.amount')}</span></label>
                    <div className='input-group'>
                      <input
                        type='number'
                        className='form-control input-coin'
                        style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                        placeholder={t('labels.amount')}
                        value={betAmount}
                        disabled={isGameRunning}
                        onChange={(e) => {
                          setBetAmount(parseFloat(e?.target?.value))
                        }}
                      />
                      {/* <span className='icon pt-2 px-1' style={{ width: '26px', backgroundColor: '#000625' }}>
                        <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                      </span> */}
                      <button
                        type='button'
                        className='btn bet-amount-btn py-0 fw-bold input-group-text px-4 px-lg-3'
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
                        className='btn bet-amount-btn py-0 fw-bold input-group-text px-4 px-lg-3'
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
                          className='btn text-nowrap bet-amount-btn py-0 fw-bold input-group-text'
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
                  <div className='col-12 mb-3 mb-md-2 order-1 order-lg-0'>
                    <label className='form-label'>{t('inputs.noOfBets')}</label>
                    <input
                      type='text'
                      className='form-control'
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
                  <div className='col-xl-12 mb-3 mb-md-2 order-1 order-lg-0'>
                    <label className='form-label'>{t('labels.onWin')}</label>
                    <div className='input-group input-tab-section'>
                      <span className='input-group-text p-0 border-0'>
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
                      </span>
                      <span className='input-group-text p-0 border-0'>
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
                      </span>
                      <input
                        type='number'
                        className='form-control input-percentage'
                        placeholder='0.00'
                        value={increasedByOnWin}
                        onChange={(e) => setIncreasedByOnWin(e?.target?.value)}
                        disabled={!resetOnWin || isGameRunning}
                      />
                    </div>
                  </div>
                  <div className='col-xl-12 mb-3 mb-md-2 order-1 order-lg-0'>
                    <label className='form-label'>{t('labels.onLoss')}</label>
                    <div className='input-group input-tab-section'>
                      <span className='input-group-text p-0 border-0'>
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
                      </span>
                      <span className='input-group-text p-0 border-0'>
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
                      </span>
                      <input
                        type='number'
                        className='form-control input-percentage'
                        placeholder='0.00'
                        value={increasedByOnLoss}
                        onChange={(e) => setIncreasedByOnLoss(e?.target?.value)}
                        disabled={!resetOnLoss || isGameRunning}
                      />
                    </div>
                  </div>
                  <div className='col-12 mb-3 mb-md-2 order-1 order-lg-0'>
                    <label className='form-label d-flex justify-content-between'><span>{t('labels.stopOnProfit')}</span></label>
                    <div className='input-group'>
                      <input
                        type='text'
                        className='form-control input-coin'
                        style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                        value={autoBetStopAmountOnProfit}
                        placeholder='Number of Bets'
                        disabled={isGameRunning}
                        onChange={(e) => setAutoBetStopAmountOnProfit(e?.target?.value)}
                      />
                      {/* <span className='icon pt-2 px-1' style={{ width: '26px', backgroundColor: '#000625' }}>
                        <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                      </span> */}
                    </div>
                  </div>
                  <div className='col-12 mb-3 mb-md-2 order-1 order-lg-0'>
                    <label className='form-label d-flex justify-content-between'><span>{t('labels.stopOnLoss')}</span></label>
                    <div className='input-group'>
                      <input
                        type='text'
                        className='form-control input-coin'
                        style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                        value={autoBetStopAmountOnLoss}
                        disabled={isGameRunning}
                        placeholder='Number of Bets'
                        onChange={(e) => setAutoBetStopAmountOnLoss(e?.target?.value)}
                      />
                      {/* <span className='icon pt-2 px-1' style={{ width: '26px', backgroundColor: '#000625' }}>
                        <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                      </span> */}
                    </div>
                  </div>
                  <div className='col-xl-12 mb-3 order-0 order-lg-1'>
                    {isLoggedIn
                      ? (
                        <button
                          className='btn btn-bet dice-bet w-100'
                          disabled={!multiplier || !betAmount || !winChance}
                          onClick={() => {
                            // if (betCount >= 1) {
                            if (timeoutId) {
                              // if user cancels the auto betting in between
                              handleCancelAutoBet()
                              return
                            }
                            handleAutoBet()
                            // }
                          }}
                        >
                          {autoBetStarted
                            ? (
                              <div>
                                <span className='d-block'>{t('inputs.cancel')}</span>
                                {/* <p>{`(${betCount} ${t('bets')})`}</p> */}
                              </div>
                              )
                            : (
                              <div>
                                {t('buttons.startAutoBet')}
                              </div>
                              )}
                        </button>)
                      : <button type='button' className='btn btn-bet dice-bet w-100' data-bs-toggle='modal' data-bs-target='#registerModal'>{t('buttons.startAutoBet')}</button>}
                  </div>
                </div>
              </div>
              {/* AUTO BET */}

              {/* STRATEGY */}
              <div
                className={`tab-pane ${betMode === BET_MODES.STRATEGY ? 'show active' : ''} fade`}
                id='pills-strategy'
              >
                <div className='row'>
                  <div className='col-12 mb-3 mb-md-2 order-1 order-lg-0'>
                    <label className='form-label d-flex justify-content-between'><span>Amount</span></label>
                    <div className='input-group'>
                      <input
                        type='number'
                        className='form-control input-coin'
                        style={{ '--input-coin-img': `url('/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png')` }}
                        placeholder='Amount'
                        value={betAmount}
                        disabled={isGameRunning}
                        onChange={(e) => {
                          setBetAmount(parseFloat(e?.target?.value))
                        }}
                      />
                      {/* <span className='icon pt-2 px-1' style={{ width: '26px', backgroundColor: '#000625' }}>
                        <img src={`/assets/images/currency/currency-${selectedWallet?.currency?.code.toLowerCase() || 'default'}.png`} className='img-fluid' alt='Icon' />
                      </span> */}
                      <button
                        type='button'
                        className='btn bet-amount-btn py-0 fw-bold input-group-text px-4 px-lg-3'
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
                        className='btn bet-amount-btn py-0 fw-bold input-group-text px-4 px-lg-3'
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
                          className='btn bet-amount-btn py-0 text-nowrap fw-bold input-group-text'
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
                  <div className='col-12 mb-3 mb-md-2 order-1 order-lg-0'>
                    <label className='form-label'>{t('inputs.noOfBets')}</label>
                    <div className='input-group'>
                      <input
                        type='text'
                        className='form-control'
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
                      {/* <span className='input-group-text border-0 px-3'>
                        <img src='/assets/images/dice/new/infinite-mathematical.png' alt='Math icon' />
                      </span> */}
                    </div>
                  </div>
                  {/* Strategy */}
                  <div className='col-12 mb-3 mb-md-2 order-1 order-lg-0'>
                    <label className='form-label'>{t('labels.selectStrategy')}</label>
                    {/* <div className='input-group'> */}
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
                  <div className='col-12 mb-3 order-1 order-lg-0 dice-amt-btn-wrap'>
                    <label className='form-label'>{t('labels.condition')}</label>
                    <div className='d-flex'>
                      {strategies?.filter(strategy => strategy?.label === selectedStrategy).map(condition =>
                        condition.blocks.map((block, index) =>
                          <button
                            type='button'
                            key={block.id}
                            className='btn bet-amount-btn bet-amount-btn-wh-60 fs-5 mx-1'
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
                  <div className='col-12 mb-md-3 order-1 order-lg-0 dice-amt-btn-wrap'>
                    <button
                      type='button'
                      className='btn bet-amount-btn py-2 mb-3 w-100'
                      onClick={(e) => {
                        setShowCreateStrategyModal(true)
                      }}
                      disabled={isGameRunning}
                    >
                      {t('buttons.createStrategy')}
                    </button>
                    <button
                      type='button'
                      className='btn bet-amount-btn py-2 mb-3 w-100'
                      onClick={(e) => {
                        setShowBetConditionModal(true)
                      }}
                      disabled={isGameRunning}
                    >
                      {t('buttons.editStrategy')}
                    </button>
                    <button
                      type='button'
                      ref={buttonRef}
                      className='btn bet-amount-btn py-2 mb-3 w-100'
                      style={{ backgroundColor: deleteStrategy === 1 ? 'red' : '' }}
                      onClick={() => {
                        setDeleteStrategy(prevState => (prevState + 1))
                      }}
                      disabled={isGameRunning}
                    >
                      {deleteStrategy === 1 ? t('buttons.confirmDeleteStrategy') : t('buttons.deleteStrategy')}
                    </button>
                  </div>
                  <div className='col-12 mb-3 order-0 order-lg-1'>
                    {isLoggedIn
                      ? (
                        <button
                          className='btn btn-bet dice-bet w-100'
                          disabled={!multiplier || !betAmount || !winChance}
                          onClick={() => {
                            // if (betCount >= 1) {
                            if (timeoutId) {
                              // if user cancels the auto betting in between
                              handleCancelAutoBet()
                              return
                            }
                            handleAutoBet()
                            // }
                          }}
                        >
                          {autoBetStarted
                            ? (
                              <div>
                                <span className='d-block'>{t('inputs.cancel')}</span>
                                {/* <p>{`(${betCount} ${t('bets')})`}</p> */}
                              </div>
                              )
                            : (
                              <div>
                                {t('buttons.startAutoBet')}
                              </div>
                              )}
                        </button>)
                      : <button type='button' className='btn btn-bet dice-bet w-100' data-bs-toggle='modal' data-bs-target='#registerModal'>{t('buttons.startAutoBet')}</button>}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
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

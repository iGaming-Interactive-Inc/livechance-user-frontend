import React, { useCallback, useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCopy } from '@fortawesome/free-solid-svg-icons'
import { generateString, copyToClipboard, getCardPoints } from '../../utils/helper'
import { checkFairnessBlackjackGame } from '../../redux-store/redux/thunk/Games/blackjack'
import { useTranslation } from 'react-i18next'
import { CARD_DECK_MAPPING } from '../../utils/CardsMapping'
import { checkFairnessRouletteGame } from '../../redux-store/redux/thunk/Games/rouletteGame'
import RouletteTable from '../../pages/AHOriginalsGames/Roulette/RouletteGame/components/RouletteTable'
import { checkFairnessCrashGame } from '../../redux-store/redux/thunk/Games/crashGame'
import { useSelector } from 'react-redux'
import { checkFairnessDiceGame } from '../../redux-store/redux/thunk/Games/diceGame'
import DiceFairnessSlider from '../../pages/AHOriginalsGames/DiceGame/components/DiceFairnessSlider'

const cardPointsText = ({ acePoints, cardPoints }) => acePoints === cardPoints ? `${cardPoints}` : `${acePoints}, ${cardPoints}`
const availableGames = ['BlackJack', 'Roulette', 'Crash', 'Dice']
const debounceDelay = 700

const FairnessContent = ({ currentClientSeed, setCurrentClientSeed, lastMyBet, nextServerSeedHash, dispatch, addToast, currentGame, generateClientSeed }) => {
  const { t } = useTranslation('gameCommon')

  const [pfClientSeed, setPfClientSeed] = useState('')
  const [pfServerSeed, setPfServerSeed] = useState('')
  const [cardDeckToShow, setCardDeckToShow] = useState([])
  const [rouletteResult, setRouletteResult] = useState(null)
  const [diceResult, setDiceResult] = useState(null)
  const [crashResult, setCrashResult] = useState(null)
  const { selectedRoundHashForFairness } = useSelector(state => state.crashGame)
  const { selectedBetDetailForFairness } = useSelector(state => state.diceGame)
  const [selectedGame, setSelectedGame] = useState(currentGame)
  const { serverSeedHashes } = useSelector((state) => state.user)

  const isCrashBet = currentGame === 'Crash'
  const nextServerSeedHashStarting = currentGame && serverSeedHashes && serverSeedHashes[`${currentGame.charAt(0).toLowerCase() + currentGame.slice(1) || ''}GameServerSeedHash`]

  useEffect(() => {
    if (selectedGame) {
      setRouletteResult(null)
      setCardDeckToShow([])
      setCrashResult(null)
      setDiceResult(null)
    }
  }, [selectedGame])

  useEffect(() => {
    if (selectedRoundHashForFairness) {
      setSelectedGame('Crash')
      setPfServerSeed(selectedRoundHashForFairness)
      const verifyTabButton = document.getElementById('verify-tab')
      if (verifyTabButton) {
        verifyTabButton.click()
      }
    }
  }, [selectedRoundHashForFairness])

  useEffect(() => {
    if (selectedBetDetailForFairness) {
      setSelectedGame('Dice')
      setPfClientSeed(selectedBetDetailForFairness?.clientSeed)
      setPfServerSeed(selectedBetDetailForFairness?.serverSeed)
      const verifyTabButton = document.getElementById('verify-tab')
      if (verifyTabButton) {
        verifyTabButton.click()
      }
    }
  }, [selectedBetDetailForFairness])

  const handleCopyCode = (value) => {
    const isCopySuccessful = copyToClipboard(value)
    if (!isCopySuccessful) return addToast({ message: t('fairnessContent.messages.copyNotSupported'), appearance: 'error' })

    addToast({ message: t('fairnessContent.messages.copied'), appearance: 'success' })
    return null
  }

  useEffect(() => {
    let timeoutId

    const handleInputChange = () => {
      if (selectedGame === 'Crash') {
        if (pfServerSeed) {
          clearTimeout(timeoutId)
          timeoutId = setTimeout(() => {
            checkFairness(pfServerSeed, '')
          }, debounceDelay)
        } else {
          setCrashResult(null)
        }
      } else {
        if (pfClientSeed && pfServerSeed) {
          clearTimeout(timeoutId)
          timeoutId = setTimeout(() => {
            checkFairness(pfServerSeed, pfClientSeed)
          }, debounceDelay)
        } else {
          setCardDeckToShow([])
          setRouletteResult(null)
          setDiceResult(null)
        }
      }
    }

    handleInputChange()

    return () => {
      clearTimeout(timeoutId) // Clear the timeout on component unmount
    }
  }, [pfClientSeed, pfServerSeed, selectedGame, debounceDelay])

  const changeClientSeed = () => {
    if (currentGame !== 'Dice') setCurrentClientSeed(generateString(16))
    else generateClientSeed()
  }

  const checkFairness = async (serverSeed, clientSeed) => {
    try {
      if (selectedGame === 'BlackJack') {
        const res = await dispatch(checkFairnessBlackjackGame({
          payload: {
            data: {
              serverSeed: serverSeed,
              clientSeed: clientSeed
            }
          }
        }))
        const { payload } = res
        if (payload?.cardDeck?.length) setCardDeckToShow(payload?.cardDeck)
        else setCardDeckToShow([])
      } else if (selectedGame === 'Roulette') {
        const res = await dispatch(checkFairnessRouletteGame({
          payload: {
            data: {
              serverSeed: serverSeed,
              clientSeed: clientSeed
            }
          }
        }))
        const { payload } = res
        if (payload?.result) setRouletteResult(payload?.result)
        else setRouletteResult(null)
      } else if (selectedGame === 'Crash') {
        const res = await dispatch(checkFairnessCrashGame({
          payload: {
            data: {
              roundHash: serverSeed
            }
          }
        }))
        const { payload } = res
        if (payload) setCrashResult(payload)
        else setCrashResult(null)
      } else if (selectedGame === 'Dice') {
        const res = await dispatch(checkFairnessDiceGame({
          payload: {
            data: {
              serverSeed: serverSeed,
              clientSeed: clientSeed
            }
          }
        }))
        const { payload } = res
        if (payload?.result) {
          setDiceResult(payload?.result)
        } else setDiceResult(null)
      }
    } catch (e) {
      console.log(e)
    }
  }

  const handlePfInputChange = useCallback((e, type) => {
    const { value } = e.target
    if (type === 'clientSeed') setPfClientSeed(value)
    else if (type === 'serverSeed') setPfServerSeed(value)
  }, [])

  return (
    <form>
      <ul className='nav nav-pills' id='myTab' role='tablist'>
        <li className='nav-item' role='presentation'>
          <button className='nav-link active' id='seeds-tab' data-bs-toggle='tab' data-bs-target='#seeds' type='button' role='tab' aria-controls='seeds' aria-selected='true'>{t('fairnessContent.tabs.seeds')}</button>
        </li>
        <li className='nav-item' role='presentation'>
          <button className='nav-link' id='verify-tab' data-bs-toggle='tab' data-bs-target='#verify' type='button' role='tab' aria-controls='verify' aria-selected='false'>{t('fairnessContent.tabs.verify')}</button>
        </li>
      </ul>

      <div className='tab-content auth-modal-form' id='myTabContent'>
        <div className='tab-pane fade show active' id='seeds' role='tabpanel' aria-labelledby='seeds-tab'>
          <div className='content-wrap'>
            <div className='content-box'>
              <div className='row justify-content-center'>
                {!isCrashBet
                  ? (
                    <div className='col-sm-12'>
                      <label className='form-label'>{t('fairnessContent.labels.lastSeed')}</label>
                      <div className='input-group mb-3'>
                        <input type='text' className='form-control small pe-5' value={lastMyBet?.clientSeed || ''} />
                        <span className='addon addon-right cursor-pointer'>
                          <button type='button' className='input-btn' onClick={() => handleCopyCode(lastMyBet?.clientSeed || '')}>
                            <FontAwesomeIcon icon={faCopy} />
                          </button>
                        </span>
                      </div>
                    </div>)
                  : (
                    <div className='col-sm-12'>
                      <label className='form-label'>{t('fairnessContent.labels.lastCrash')}</label>
                      <div className='input-group mb-3'>
                        <input type='text' className='form-control small pe-5' value={lastMyBet?.crashRate || ''} />
                        <span className='addon addon-right cursor-pointer'>
                          <button type='button' className='input-btn' onClick={() => handleCopyCode(lastMyBet?.crashRate || '')}>
                            <FontAwesomeIcon icon={faCopy} />
                          </button>
                        </span>
                      </div>
                    </div>
                    )}
                <div className='col-sm-12'>
                  <label className='form-label'>{isCrashBet ? t('fairnessContent.labels.lastHash') : t('fairnessContent.labels.lastServerSeed')}</label>
                  <div className='input-group mb-3'>
                    <input type='text' className='form-control small pe-5' value={isCrashBet ? lastMyBet?.roundHash : (lastMyBet?.serverSeed || '')} />
                    <span className='addon addon-right cursor-pointer'>
                      <button type='button' className='input-btn' onClick={() => handleCopyCode(isCrashBet ? lastMyBet?.roundHash : (lastMyBet?.serverSeed || ''))}>
                        <FontAwesomeIcon icon={faCopy} />
                      </button>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className='body-footer-box'>
            <p className='pera-text'>{t('fairnessContent.labels.rotateSeed')}</p>
            <div className='row justify-content-center w-100 gx-0'>
              {!isCrashBet && (
                <div className='col-sm-12'>
                  <label className='form-label'>{t('fairnessContent.labels.newSeed')} <span className='text-danger ms-1'>*</span></label>
                  <div className='input-group mb-3'>
                    <input type='text' className='form-control small pe-5' value={currentClientSeed} />
                    <span className='addon addon-right cursor-pointer'>
                      <button type='button' className='input-btn' onClick={changeClientSeed}>
                        <span className='text'>{t('fairnessContent.labels.change')}</span>
                      </button>
                    </span>
                  </div>
                </div>)}
              <div className='col-sm-12'>
                <label className='form-label'>{isCrashBet ? t('fairnessContent.labels.roundSign') : t('fairnessContent.labels.newServerSeed')}</label>
                <div className='input-group mb-3'>
                  <input type='text' className='form-control small pe-5' value={nextServerSeedHash || nextServerSeedHashStarting} />
                  <span className='addon addon-right cursor-pointer'>
                    <button type='button' className='input-btn' onClick={() => handleCopyCode(nextServerSeedHash || nextServerSeedHashStarting)}>
                      <FontAwesomeIcon icon={faCopy} />
                    </button>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className='tab-pane fade' id='verify' role='tabpanel' aria-labelledby='verify-tab'>
          <div className='content-wrap'>
            <div className='content-box'>
              <div className='fairness-cards-wrap'>
                {selectedGame === 'BlackJack' && !!cardDeckToShow?.length &&
                  (
                    <>
                      <div className='fairness-cards-container'>
                        <div className='fairness-cards-box'>
                          <h6 className='label-text'>{t('fairnessContent.labels.dealer')}</h6>
                          <div className='card-wrap'>
                            <div className='card-box'>
                              <label className='points-label'>{cardPointsText(getCardPoints(cardDeckToShow.slice(0, 4).filter((element, index) => index % 2 === 1)))}</label>
                              <div className='img-box'>
                                <img src={CARD_DECK_MAPPING[cardDeckToShow[1][2]][4]} className='img-fluid d-block mx-auto' alt='Card Img' />
                              </div>
                              <div className='img-box'>
                                <img src={CARD_DECK_MAPPING[cardDeckToShow[3][2]][4]} className='img-fluid d-block mx-auto' alt='Card Img' />
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className='fairness-cards-box'>
                          <h6 className='label-text'>{t('fairnessContent.labels.player')}</h6>
                          <div className='card-wrap'>
                            <div className='card-box'>
                              <label className='points-label'>{cardPointsText(getCardPoints(cardDeckToShow.slice(0, 4).filter((element, index) => index % 2 === 0)))}</label>
                              <div className='img-box'>
                                <img src={CARD_DECK_MAPPING[cardDeckToShow[0][2]][4]} className='img-fluid d-block mx-auto' alt='Card Img' />
                              </div>
                              <div className='img-box'>
                                <img src={CARD_DECK_MAPPING[cardDeckToShow[2][2]][4]} className='img-fluid d-block mx-auto' alt='Card Img' />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className='fairness-scroll-cards-container'>
                        <div className='card-scroll-box'>
                          {cardDeckToShow?.length > 4 && cardDeckToShow?.slice(4, cardDeckToShow?.length).map((card, idx) => (
                            <div key={idx} className='img-box'>
                              <img src={CARD_DECK_MAPPING[card[2]][4]} className='img-fluid d-block mx-auto' alt='Card Img' />
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                {selectedGame === 'Roulette' && !!rouletteResult && (
                  <div className='roulette-section'>
                    <div className='game-wrap'>
                      <div className='game-box modal-table-roulette'>
                        <RouletteTable
                          isReadOnly
                          betAmount={0}
                          setAmountLock={() => { }}
                          rouletteGameSetting={{}}
                          betDetailsMap={{}}
                          setBetDetailsMap={() => { }}
                          selectedChip=''
                          amountLock=''
                          setBetDetailsUndoSequence={() => { }}
                          rouletteResult={rouletteResult}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {selectedGame === 'Crash' && !!crashResult && (
                  <div className='crash-result-container text-white h1 font-weight-bold text-center'>
                    <strong>{crashResult?.crashRate}x </strong>
                    <div className='h6'>
                      {t('fairnessContent.labels.roundSignature')} {crashResult?.signature}
                      <i
                        className='fas fa-copy text-muted ms-2'
                        role='button'
                        onClick={() => {
                          handleCopyCode(crashResult?.signature)
                        }}
                      />
                    </div>
                  </div>
                )}

                {selectedGame === 'Dice' && !!diceResult && (
                  <DiceFairnessSlider diceResult={diceResult} />
                )}
              </div>
            </div>
          </div>
          <div className='body-footer-box'>
            <div className='row justify-content-center w-100'>
              <div className='col-sm-12 p-0'>
                <label className='form-label'>{t('fairnessContent.labels.game')}</label>
                <div className='input-group mb-3'>
                  <select className='form-select' value={selectedGame} onChange={(e) => setSelectedGame(e.target.value)}>
                    {availableGames?.map(game => (
                      <option key={game} value={game}>{game}</option>
                    ))}
                  </select>
                </div>
              </div>
              {!(selectedGame === 'Crash') && (
                <div className='col-sm-12 p-0'>
                  <label className='form-label'>{t('fairnessContent.labels.clientSeed')}</label>
                  <div className='input-group mb-3'>
                    <input type='text' className='form-control' value={pfClientSeed} onChange={(e) => handlePfInputChange(e, 'clientSeed')} />
                  </div>
                </div>)}
              <div className='col-sm-12 p-0'>
                <label className='form-label'>{(selectedGame === 'Crash') ? t('fairnessContent.labels.roundHash') : t('fairnessContent.labels.serverSeed')}</label>
                <div className='input-group mb-3'>
                  <input type='text' className='form-control' value={pfServerSeed} onChange={(e) => handlePfInputChange(e, 'serverSeed')} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}

export default FairnessContent

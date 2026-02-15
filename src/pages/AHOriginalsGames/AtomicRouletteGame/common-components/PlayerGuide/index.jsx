import { useState } from 'react'
import { ChipsIcon, InfoIcon } from '../../../../../icons'
import { formatWalletAmount } from '../../../../../utils/common-functions'
import './playerguide.scss'
import { useDispatch, useSelector } from 'react-redux'
import { resetCreatorMode } from '../../redux/slices/atomicRouletteGame.slice'
import { isMobile } from 'react-device-detect'
import { KYC_LEVELS, KYC_STATUS } from '../../../../../utils/constants'
import { setHostKycPopup, setPendingKycPopup, setRejectedKycPopup, setSumsubKycLevelName } from '../../../../../redux-store/redux-slices/sumsub.slice'
import TermsOfServiceModal from '../../../../../components/LegalPopups/TermsOfServiceModal'
import PrivacyPolicyModal from '../../../../../components/LegalPopups/PrivacyPolicyModal'
import RulesModal from '../../../../../components/LegalPopups/RulesModal'

const PlayerGuide = ({ setOpenPlayersGuide, hostView, costToEnter, handleEnterGame }) => {
  const { sumsubKycStatus } = useSelector(state => state.user)
  const dispatch = useDispatch()
  const [showTooltip, setShowTooltip] = useState(false)
  const [legalModal, setLegalModal] = useState({ open: false, type: null })

  const openLegal = (type) => {
    setLegalModal({ open: true, type })
    // We don't close player guide here because user might want to come back
    // and legal modals are overlays that can sit on top
  }

  const closeLegal = () => setLegalModal({ open: false, type: null })

  const handleLetsPlay = () => {
    if (!hostView) handleEnterGame()

    dispatch(resetCreatorMode())

    if (process.env.REACT_APP_SKIP_KYC === 'true') {
      setOpenPlayersGuide(false)
      return
    }

    const requiredKycLevel = KYC_LEVELS.ADVANCED
    const kycStatus = sumsubKycStatus?.advancedKyc
    if (kycStatus === KYC_STATUS.ON_HOLD || kycStatus === KYC_STATUS.PENDING) {
      // dispatch pending status popup
      dispatch(setPendingKycPopup(true))
      return
    }
    if (kycStatus === KYC_STATUS.REJECTED || kycStatus === KYC_STATUS.FAILED) {
      // dispatch rejection status popup
      dispatch(setRejectedKycPopup(true))
      return
    }
    if (kycStatus !== KYC_STATUS.COMPLETED) {
      dispatch(setSumsubKycLevelName(requiredKycLevel))
      dispatch(setHostKycPopup(true))
      return
    }
    setOpenPlayersGuide(false)
  }

  const handleTooltipToggle = () => {
    if (isMobile) {
      setShowTooltip(!showTooltip)
    }
  }

  const handleMouseEnter = () => {
    if (!isMobile) {
      setShowTooltip(true)
    }
  }

  const handleMouseLeave = () => {
    if (!isMobile) {
      setShowTooltip(false)
    }
  }

  return (
    <>
      <section>
        <div className=''>
          <div className='text-center heading-section'>
            {hostView
              ? (
                <p className='how-to-heading'>
                  Play Live & Earn
                </p>)
              : (
                <p className='how-to-heading'>
                  How to play
                </p>)}
            <p className='mb-0'>
              <span className='me-1'>LIVE</span>Atomic Roulette
            </p>
          </div>
          <div className='body-section'>
            <p className='text-center'>
              Atomic Roulette is a Live Player Automatic Roulette Game synced to the Atomic Clock - the clock we use to determine real time. The ball spins every 30 seconds
              at :00 and :30
            </p>

            {hostView &&
              <p className='text-center'>
                By playing live, you can earn chips based on engagement in your lobbies
              </p>}

            <div>
              {!hostView
                ? (
                  <div>
                    <ul className='text-center list-unstyled d-flex flex-column gap-3'>
                      <li>
                        <span>
                          <b className='me-1'>
                            Step 1:
                          </b>
                          Select your Hosted Lobby
                        </span>
                      </li>

                      {/* <li>
                        <span>
                          <b className='me-1'>
                            Step 2:
                          </b>
                          Set your default play per round and # of rounds
                        </span>
                      </li> */}

                      <li>
                        <span>
                          <b className='me-1'>
                            Step 2:
                          </b>
                          Start Playing. Leave the game at any time
                        </span>
                      </li>
                    </ul>
                  </div>)
                : (
                  <div>
                    <ul className='text-center list-unstyled d-flex flex-column gap-1 position-relative'>
                      <div
                        className='info-icon position-absolute'
                        onClick={handleTooltipToggle}
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                      >
                        <div className='position-relative'>
                          <div className={`position-absolute tooltip-modal-content ${showTooltip ? 'show' : ''}`}>
                            <ul className='list-unstyled'>
                              <li>
                                <b>
                                  Total Play:
                                </b>
                                <span>
                                &nbsp; Earn 1.5% of all players Total Play in your Lobbies. Both BlueChips and LiveCash
                                </span>
                              </li>

                              {/* <li>
                                <b>
                                  Headcount X Spins:
                                </b>
                                <span>
                                &nbsp; Earn 10k BlueChips and 1 LiveCash for every 1000 Player Spins
                                </span>
                              </li> */}

                              <li>
                                <b>
                                  Cover Fees:
                                </b>
                                <span>
                                  &nbsp;Earn 1k BlueChips and 1 LiveCash for every 1k BlueChips
                                </span>
                              </li>

                              <li>
                                <b>
                                  Tips:
                                </b>
                                <span>
                                  &nbsp;Earn 80% of all Tips
                                </span>
                              </li>
                            </ul>
                          </div>
                          <InfoIcon />
                        </div>
                      </div>
                      <li>
                        <span>
                          <b>
                            Total Amount Played
                          </b>
                        </span>
                      </li>

                      {/* <li>
                        <span>
                          <b>
                            Headcount X Spins
                          </b>
                        </span>
                      </li> */}

                      <li>
                        <span>
                          <b>
                            Cover Fees
                          </b>
                        </span>
                      </li>

                      <li>
                        <span>
                          <b>
                            Tips
                          </b>
                        </span>
                      </li>
                    </ul>
                  </div>
                  )}

            </div>

            {hostView &&
              <div>
                <p className='text-center'>
                  To continue, you will need to verify that you are 21+ and not located in a prohibited territory
                </p>
              </div>}

            <div>
              <p className='text-center'>
                By clicking this button you agree to the terms and conditions and certify you are over 21 years old
              </p>
            </div>
            {!hostView &&
              <div>
                <p className='text-center cost-to-enter'>
                  {`The cost to enter the lobby you selected is: ${formatWalletAmount(costToEnter)}`} <ChipsIcon />
                </p>
              </div>}
            <div>
              <button onClick={handleLetsPlay}>
                Let's Play
              </button>
            </div>
            <div>
              <p className='footer-links'>
                <a className='cursor-pointer' onClick={() => openLegal('privacy')}>
                  Privacy Policy <span> | </span>
                </a>

                <a className='cursor-pointer' onClick={() => openLegal('terms')}>
                  Terms of Service  <span> | </span>
                </a>
                <a className='cursor-pointer' onClick={() => openLegal('rules')}>
                  Sweeps rules
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
      <TermsOfServiceModal
        show={legalModal.open && legalModal.type === 'terms'}
        onClose={closeLegal}
      />
      <PrivacyPolicyModal
        show={legalModal.open && legalModal.type === 'privacy'}
        onClose={closeLegal}
      />
      <RulesModal
        show={legalModal.open && legalModal.type === 'rules'}
        onClose={closeLegal}
      />
    </>
  )
}

export default PlayerGuide

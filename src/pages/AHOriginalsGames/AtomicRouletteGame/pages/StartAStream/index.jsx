
import { NavLink } from 'react-router-dom/cjs/react-router-dom.min'
import Webcam from 'react-webcam'
import './joinStream.scss'

import TimeSpin from '../../common-components/CustomTimeSpin'

import { formatStreamStartTime, getTotalStreamDuration } from '../../utils/common-functions'
import { DEFAULT_ENTRY_FEES_OPTIONS, STREAM_RATINGS } from '../../utils/constants'
import useStartAStreamController from './useStartAStreamController'

import CommonPopup from '../../../../../components/CommonPopup'
import { CommonButton } from '../../../../../components/CustomButton'
// import { CommonInput } from '../../../../../components/CustomInput'
import CustomSelect from '../../../../../components/CustomSelect'
import RadioTabs from '../../../../../components/RadioTabs'
import { ChipWithGlowIcon, DownIcon, LiveCashWithGlowIcon, UpIcon } from '../../../../../icons'
import PlayerGuide from '../../common-components/PlayerGuide'
import KycVerification from '../../../../KycVerification'
import { KYC_STATUS, KYC_STATUS_MESSAGES } from '../../../../../utils/constants'
import StreamTypeSelectionCard from './StreamTypeSelectionCard'
import GoLiveConfirmationPopup from './GoLiveConfirmationPopup/GoLiveConfirmationPopup'
import RulesModal from '../../../../../components/LegalPopups/RulesModal'

const StartAStream = () => {
  const {
    user,
    toggle,
    isOn,
    // defaultBet,
    // defaultBetAmount,
    // setDefaultBet,
    // setDefaultBetAmount,
    // activeTab,
    // setActiveTab,
    ratingTab,
    setRatingTab,
    setLobbyName,
    // setLobbyPassword,
    setLobbyDescription,
    // setSaveSetupForNextTime,
    setAgreement,
    micOn,
    setMicOn,
    cameraOn,
    setCameraOn,
    handlePublishStream,
    preview,
    image,
    handleRemovePoster,
    fileValidation,
    // defaultBetError,
    // setDefaultBetError,
    // defaultBetAmountError,
    // setDefaultBetAmountError,
    lobbyNameError,
    setLobbyNameError,
    // lobbyPasswordError,
    // setLobbyPasswordError,
    lobbyDescriptionError,
    setLobbyDescriptionError,
    lobbyName,
    lobbyDescription,
    // lobbyPassword,
    fileError,
    // setupNextError,
    // setSetupNextError,
    agreementError,
    setAgreementError,
    defaultEntryFees,
    setDefaultEntryFees,
    defaultEntryFeesError,
    setDefaultEntryFeesError,
    handlePosterUpload,
    videoConstraints,
    timeLeft,
    tableData,
    setOpenRuleRegulationsPopUp,
    openRuleRegulationsPopUp,
    openGoLivePopup,
    setOpenGoLivePopup,
    openPlayersGuide,
    setOpenPlayersGuide,
    openHostKycPopup,
    handleKycPopupClose,
    openPendingKycPopup,
    openRejectedKycPopup,
    openApprovedKycPopup,
    handleCloseApprovedKYCPopup,
    handleSetCreatorMode,
    isCreatorModeEnabled,
    screenShareEnabled,
    handleToggleScreenShare,
    screenShareError
  } = useStartAStreamController()

  return (
    <>
      <section className='lobby-setup-section'>
        <div className='roulette-wrapper'>
          <div className='d-flex align-content-center justify-content-between px-3'>
            <div>
              <p className='mb-0 roulette-text'>
                Atomic Roulette
              </p>
              <h2>
                {user ? user.userName : 'Host Name'}
              </h2>
            </div>
            <div>
              <TimeSpin />
            </div>
          </div>
          <div className='d-flex parent-section flex-column flex-lg-row'>
            <div className='d-flex left-section'>
              <section className='stream-section w-100'>
                <div className='d-flex justify-content-between align-items-center w-100 host-video'>
                  {cameraOn
                    ? (<Webcam
                        width='100%'
                        height='100%'
                        audio={false}
                        videoConstraints={videoConstraints}
                        mirrored
                       />)
                    : (
                      <div className='host-user-profile position-absolute w-100 h-100 d-flex align-items-center justify-content-center'>
                        <img src='/assets/images/video-back-2.png' alt='video back' style={{ width: '10%' }} />
                      </div>
                      )}
                  <div className='d-flex justify-content-between host-footer align-items-center'>
                    <div className=''>
                      <ul className='p-0 m-0 d-flex gap-4 list-unstyled'>
                        <li>
                          {
                            micOn
                              ? <img src='/assets/images/mic.svg' alt='micOn' onClick={() => { setMicOn(false) }} />
                              : <img src='/assets/images/unmute.svg' alt='micOff' onClick={() => { setMicOn(true) }} />
                          }
                        </li>
                        <li>
                          {
                            cameraOn
                              ? <img src='/assets/images/camera.svg' alt='cameraOff' onClick={() => { setCameraOn(false) }} />
                              : <img src='/assets/images/no-video.svg' alt='cameraOn' onClick={() => { setCameraOn(true) }} />
                          }
                        </li>
                        <li>
                          <span
                            onClick={handleToggleScreenShare}
                            title={screenShareEnabled ? 'Stop screen share' : 'Enable screen share'}
                            style={{
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '24px',
                              height: '24px',
                              borderRadius: '4px',
                              background: screenShareEnabled ? 'rgba(76, 175, 80, 0.3)' : 'transparent',
                              border: screenShareEnabled ? '1px solid #4CAF50' : '1px solid transparent'
                            }}
                          >
                            <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke={screenShareEnabled ? '#4CAF50' : '#fff'} strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                              <rect x='2' y='3' width='20' height='14' rx='2' ry='2' />
                              <line x1='8' y1='21' x2='16' y2='21' />
                              <line x1='12' y1='17' x2='12' y2='21' />
                            </svg>
                          </span>
                        </li>
                      </ul>
                    </div>

                    {screenShareError && <span className='error-message text-danger fs-large'>{screenShareError}</span>}
                    {!screenShareEnabled && (
                      <p className='text-muted mb-0 mt-1' style={{ fontSize: '0.7rem' }}>
                        Enable screen sharing to play Baccarat &amp; Blackjack
                      </p>
                    )}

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
                <div className='px-3 w-100'>
                  <CommonButton
                    variant='live'
                    label='Go Live'
                    className='w-100'
                    goLive
                    onClick={() => {
                      setOpenGoLivePopup(true)
                    }}
                  />

                  <div className='check-box' style={{ marginTop: '20px' }}>
                    <label className='label-container mb-0' htmlFor='agreementId'>
                      I have read the <NavLink to='#' onClick={() => setOpenRuleRegulationsPopUp(true)}>Streamer Rules</NavLink>

                      <input type='checkbox' name='agreementOne' id='agreementId' onChange={(e) => { setAgreementError(''); setAgreement(e.target.checked) }} />
                      <span className='check-mark' />
                    </label>
                    {agreementError && <span className='error-message text-danger fs-large'>{agreementError}</span>}
                  </div>

                  <div className='d-none d-lg-block'>
                    <div className='leader-board-section'>
                      <p>
                        Live sessions stats {isOn ? <UpIcon onClick={toggle} /> : <DownIcon onClick={toggle} />}
                      </p>
                      {isOn &&
                        <div className='table-responsive leaderboard-table'>
                          <table width='100%'>
                            <thead>
                              <tr>
                                <th>
                                  Date / time
                                </th>
                                <th>
                                  Time live
                                </th>
                                <th>
                                  Meeting Id
                                </th>
                                <th>
                                  Total # of <br /> players
                                </th>
                                <th>
                                  Players total Play<br /> (chips)
                                </th>
                                <th>
                                  Players total Play<br />(cash)
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {
                                tableData?.map((row, index) => (
                                  <tr key={index}>
                                    <td>
                                      {formatStreamStartTime(row?.createdAt)}
                                    </td>
                                    <td>{getTotalStreamDuration(row?.createdAt, row?.deletedAt)}</td>
                                    <td>{row?.meetingId}</td>
                                    <td>{row?.noOfUsers}</td>
                                    <td>
                                      <div className='d-flex align-items-center'>
                                        {row?.blueChipWinningAmount}
                                        <ChipWithGlowIcon
                                          style={{
                                            width: '1.5rem',
                                            minWidth: '1.5rem',
                                            height: '1.5rem',
                                            minHeight: '1.5rem'
                                          }}
                                        />
                                      </div>
                                    </td>

                                    <td>
                                      {row?.sweepsWinningAmount}
                                      <LiveCashWithGlowIcon
                                        style={{
                                          width: '1.5rem',
                                          minWidth: '1.5rem',
                                          height: '1.5rem',
                                          minHeight: '1.5rem'
                                        }}
                                      />
                                    </td>
                                  </tr>
                                ))
                                }
                            </tbody>
                          </table>
                        </div>}
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <div className='right-section'>
              {/* <h3>
                Default Bets
              </h3>

              <div className='default-section d-flex flex-column gap-3'>
                <div className='d-flex justify-content-between align-items-center'>
                  <label>
                    Default Bet
                  </label>

                  <div>
                    <CustomSelect
                      options={DEFAULT_BETS_OPTIONS}
                      placeholder='Select'
                      value={DEFAULT_BETS_OPTIONS.find(obj => obj.label === defaultBet?.label)}
                      defaultValue={DEFAULT_BETS_OPTIONS.find(obj => obj.label === defaultBet?.label)}
                      onChange={(e) => {
                        setDefaultBet(e)
                        setDefaultBetError('')
                      }}
                    />
                    {defaultBetError && <span className='error-message text-danger fs-large'>{defaultBetError}</span>}
                  </div>
                </div>

                <div className='d-flex justify-content-between align-items-center'>
                  <label>
                    Default Amount
                  </label>

                  <div>
                    <CustomSelect
                      options={DEFAULT_BETS_AMOUNT_OPTIONS}
                      placeholder='Select'
                      defaultIcon='true'
                      className='w-100'
                      value={DEFAULT_BETS_AMOUNT_OPTIONS.find(obj => obj.label === defaultBetAmount?.label)}
                      defaultValue={DEFAULT_BETS_AMOUNT_OPTIONS.find(obj => obj.label === defaultBetAmount?.label)}
                      onChange={(e) => {
                        setDefaultBetAmount(e)
                        setDefaultBetAmountError('')
                      }}
                    />
                    {defaultBetAmountError && <span className='error-message text-danger fs-large'>{defaultBetAmountError}</span>}
                  </div>
                </div>
              </div> */}

              <div>
                <div className='d-flex flex-column gap-3'>
                  <StreamTypeSelectionCard
                    onSelectCard={() => {
                      handleSetCreatorMode(false)
                    }}
                    title='Play with Balance'
                    desc='Stream Live using your real BlueChips and LiveCash balances'
                    isActive={!isCreatorModeEnabled}
                  />
                  <StreamTypeSelectionCard
                    onSelectCard={() => {
                      handleSetCreatorMode(true)
                    }}
                    title='Creator Mode'
                    desc='Stream Live for fun without using your real coin balances.'
                    isActive={isCreatorModeEnabled}
                  />
                </div>

                <h3 className='mb-2 mt-1'>
                  Lobby Setup
                </h3>

                <div className=''>
                  {/* <div className='mb-3'>
                    <RadioTabs options={STREAM_OPTIONS} selectedValue={activeTab} onChange={setActiveTab} />
                  </div> */}
                  <div className='radio-tabs-input'>
                    {/* {activeTab === 'public' && */}
                    <section>
                      <div className='position-relative'>
                        <textarea
                          placeholder='Enter Lobby Name'
                          className='text-area w-100'
                          style={{ height: '75px' }}
                          rows={3}
                          value={lobbyName}
                          onChange={(e) => {
                            if (e.target.value.length <= 20) {
                              setLobbyName(e.target.value)
                            }
                            setLobbyNameError('')
                          }}
                          maxLength={20}
                        />
                        <p className='char-count'>
                          {`CHAR COUNT: ${lobbyName.length}/20`}
                        </p>
                        {lobbyNameError && <span className='error-message text-danger fs-large'>{lobbyNameError}</span>}
                      </div>

                      <div className='position-relative'>
                        <textarea
                          className='text-area'
                          placeholder='Lobby description'
                          value={lobbyDescription}
                          onChange={(e) => {
                            if (e.target.value.length <= 60) {
                              setLobbyDescription(e.target.value)
                              setLobbyDescriptionError('')
                            }
                          }}
                          maxLength={60}
                        />
                        <p className='char-count'>
                          {`CHAR COUNT: ${lobbyDescription.length}/60`}
                        </p>
                        {lobbyDescriptionError && <span className='error-message text-danger fs-large'>{lobbyDescriptionError}</span>}
                      </div>
                    </section>
                    {/* } */}

                    {/* {activeTab === 'private' &&
                      <section>
                        <div>
                          <CommonInput
                            placeholder='Enter Lobby Name'
                            className='w-100'
                            type='text'
                            value={lobbyName}
                            onChange={(e) => {
                              setLobbyName(e.target.value)
                              setLobbyNameError('')
                            }}
                          />
                          {lobbyNameError && <span className='error-message text-danger fs-large'>{lobbyNameError}</span>}
                        </div>

                        <div>
                          <CommonInput
                            type='password'
                            placeholder='Choose lobby password'
                            className='w-100'
                            value={lobbyPassword}
                            onChange={(e) => {
                              setLobbyPassword(e.target.value)
                              setLobbyPasswordError('')
                            }}
                          />
                          {lobbyPasswordError && <span className='error-message text-danger fs-large'>{lobbyPasswordError}</span>}
                        </div>

                        <div className='position-relative'>
                          <textarea
                            className='text-area'
                            placeholder='Lobby description'
                            value={lobbyDescription}
                            onChange={(e) => {
                              setLobbyDescription(e.target.value)
                              setLobbyDescriptionError('')
                            }}
                          />
                          <p className='char-count'>
                            {`CHAR COUNT: ${lobbyDescription.length}/60`}
                          </p>
                        </div>
                        {lobbyDescriptionError && <span className='error-message text-danger fs-large'>{lobbyDescriptionError}</span>}
                      </section>} */}
                  </div>
                </div>

                <div className='rating-option'>
                  <h3>
                    Choose rating
                  </h3>

                  <div className='rating-info'>
                    <p className='d-flex gap-3'>
                      <img src='/assets/images/rating-info.svg' alt='Stream Poster' />
                      <span>
                        Improperly rating your lives may get you banned as stated in the Hosting Rules/Regulations.
                      </span>
                    </p>
                  </div>
                  <div className='rating-tabs'>
                    <RadioTabs options={STREAM_RATINGS} selectedValue={ratingTab} onChange={setRatingTab} ratingValue />
                    <div className=''>
                      {ratingTab === 'G'}
                      {ratingTab === 'R'}
                      {ratingTab === '∞'}
                    </div>
                  </div>

                  <p className='g-audiences'>
                    {ratingTab === 'g' &&
                      <span>G -Safe for all audiences.</span>}

                    {ratingTab === 'r' &&
                      <span>
                        R - Proceed with caution. User discretion is advised
                      </span>}
                    {ratingTab === 'x' &&
                      <span>
                        Explicit content.
                      </span>}
                  </p>
                </div>
              </div>

              <div className='d-flex justify-content-between align-items-center'>
                <label>
                  Cost to enter
                </label>
                <div>
                  <CustomSelect
                    options={DEFAULT_ENTRY_FEES_OPTIONS}
                    placeholder='Select'
                    value={DEFAULT_ENTRY_FEES_OPTIONS.find(obj => obj.label === defaultEntryFees?.label)}
                    defaultValue={DEFAULT_ENTRY_FEES_OPTIONS.find(obj => obj.label === defaultEntryFees?.label)}
                    onChange={(e) => {
                      setDefaultEntryFees(e)
                      setDefaultEntryFeesError('')
                    }}
                  />
                  {defaultEntryFeesError && <span className='error-message text-danger fs-large'>{defaultEntryFeesError}</span>}
                </div>
              </div>

              <div>
                <h3>
                  Thumbnail picture
                </h3>

                <div className='profile-picture'>
                  <div>
                    <img src='/assets/images/user-icon.svg' alt='' />
                  </div>
                  <div>
                    <div className='file-upload'>
                      {!preview &&
                        <input
                          type='file'
                          accept='image/*'
                          id='asset-upload-file'
                          onChange={fileValidation}
                        />}
                      {preview && (
                        <div style={{ marginTop: 10 }}>
                          <img src={preview} alt='Preview' width='200' />
                        </div>
                      )}
                      {
                        !image &&
                          <button>
                            Upload
                          </button>
                      }
                      {
                        image &&
                          <>
                            <button type='button' onClick={handlePosterUpload}>
                              Upload
                            </button>
                            <button type='button' onClick={handleRemovePoster}>
                              Remove
                            </button>
                          </>
                      }
                    </div>
                    <p>
                      Image will displayed as the lobby thumbnail & when the host camera is turned off.
                    </p>
                    <p>
                      720x450px recommended.
                    </p>
                  </div>
                </div>
                {fileError && <span className='error-message text-danger fs-large'>{fileError}</span>}
              </div>

              {/* <div className='check-box'>
                <label className='label-container mb-3' htmlFor='saveSetupForNextTime'>Save setup for next time
                  <input
                    type='checkbox' name='saveSetupForNextTime' id='saveSetupForNextTime'
                    onChange={(e) => { setSetupNextError(''); setSaveSetupForNextTime(e.target.checked) }}
                  />
                  <span className='check-mark' />
                </label>
                {setupNextError && <span className='error-message text-danger fs-large'>{setupNextError}</span>}
              </div> */}

              {/* <div className='check-box'>
                <label className='label-container mb-0' htmlFor='agreementId'>
                  I have read the <NavLink to='#' onClick={() => setOpenRuleRegulationsPopUp(true)}>Hosting Rules and Regulations</NavLink>

                  <input type='checkbox' name='agreementOne' id='agreementId' onChange={(e) => { setAgreementError(''); setAgreement(e.target.checked) }} />
                  <span className='check-mark' />
                </label>
                {agreementError && <span className='error-message text-danger fs-large'>{agreementError}</span>}
              </div> */}
            </div>
          </div>
        </div>
      </section>
      <RulesModal
        show={openRuleRegulationsPopUp}
        onClose={() => setOpenRuleRegulationsPopUp(false)}
      />

      {openPlayersGuide &&
        <CommonPopup
          modalCloseHandler={() => {
            setOpenRuleRegulationsPopUp(false)
          }}
          closeOnOutsideClick
          id='howtoplay'
          modalBodyClasses='p-0'
          modalDialogClass='how-to-play-dialog justify-content-center'
          modalContentClass='how-to-play'
          RulesModal
        >
          <PlayerGuide
            setOpenPlayersGuide={setOpenPlayersGuide}
            handleEnterGame={() => {
              setOpenPlayersGuide(false)
            }}
            hostView
          />
        </CommonPopup>}

      {
          openHostKycPopup &&
            <CommonPopup
              modalCloseHandler={handleKycPopupClose}
              id='kycpopup'
              modalBodyClasses='kyc-popup-body'
              modalDialogClass='how-to-play-dialog justify-content-center'
              modalContentClass='how-to-play'
              RulesModal
            >
              <KycVerification />
            </CommonPopup>
        }
      {
          openPendingKycPopup && (
            <CommonPopup
              closeOnOutsideClick
              modalCloseHandler={() => handleKycPopupClose(KYC_STATUS.PENDING)}
              id='pending-kyc-popup'
              modalBodyClasses='kyc-popup-body'
              modalDialogClass='how-to-play-dialog justify-content-center'
              modalContentClass='how-to-play'
              RulesModal
              headerImage='/assets/images/png/pending-orange-icon.png'
            >
              <p style={{ fontSize: '0.9rem' }}>{KYC_STATUS_MESSAGES.PENDING_OR_ON_HOLD.title}</p>
              <h2 className='fw-bolder'>{KYC_STATUS_MESSAGES.PENDING_OR_ON_HOLD.subTitle}</h2>
              <p className='text-light mt-1'>{KYC_STATUS_MESSAGES.PENDING_OR_ON_HOLD.message}</p>
              <button
                className='btn btn-primary w-100'
                onClick={() => handleKycPopupClose(KYC_STATUS.PENDING)}
              >
                Return Home
              </button>
            </CommonPopup>
          )
        }
      {
          openRejectedKycPopup && (
            <CommonPopup
              closeOnOutsideClick
              modalCloseHandler={() => handleKycPopupClose(KYC_STATUS.REJECTED)}
              id='rejected-kyc-popup'
              modalBodyClasses='kyc-popup-body'
              modalDialogClass='how-to-play-dialog justify-content-center'
              modalContentClass='how-to-play'
              RulesModal
              headerImage='/assets/images/png/rejected-red-icon.png'
            >
              <p style={{ fontSize: '0.9rem' }}>{KYC_STATUS_MESSAGES.REJECTED.title}</p>
              <h2 className='fw-bolder'>{KYC_STATUS_MESSAGES.REJECTED.subTitle}</h2>
              <p className='text-light mt-1'>{KYC_STATUS_MESSAGES.REJECTED.message}</p>
              <button
                className='btn btn-primary w-100'
                onClick={() => handleKycPopupClose(KYC_STATUS.REJECTED)}
              >
                Resubmit Documents
              </button>
            </CommonPopup>
          )
        }
      {
          openApprovedKycPopup && (
            <CommonPopup
              closeOnOutsideClick
              modalCloseHandler={handleCloseApprovedKYCPopup}
              id='approved-kyc-popup'
              modalBodyClasses='kyc-popup-body'
              modalDialogClass='how-to-play-dialog justify-content-center'
              modalContentClass='how-to-play'
              RulesModal
              headerImage='/assets/images/png/verified-green-tick.png'
            >
              <p style={{ fontSize: '0.9rem' }}>{KYC_STATUS_MESSAGES.COMPLETED.title}</p>
              <h2 className='fw-bolder'>{KYC_STATUS_MESSAGES.COMPLETED.subTitle}</h2>
              <p className='text-light mt-1'>{KYC_STATUS_MESSAGES.COMPLETED.message}</p>
            </CommonPopup>
          )
        }

      <GoLiveConfirmationPopup
        isOpen={openGoLivePopup}
        onClose={() => setOpenGoLivePopup(false)}
        onGoLive={handlePublishStream}
        onOpenRules={() => setOpenRuleRegulationsPopUp(true)}
      />
    </>
  )
}

export default StartAStream

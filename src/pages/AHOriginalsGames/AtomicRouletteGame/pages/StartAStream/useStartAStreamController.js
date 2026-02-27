import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory, useLocation } from 'react-router-dom'

import { ZegoExpressEngine } from 'zego-express-engine-webrtc'

import { useToast } from '../../../../../components/CustomAddToast'
import { useUtcTime } from '../../game-helper/useUtcTime'
import { addStreamPoster, fetchZegoCloudToken, getAtomicRouletteDefaultGameDetails, getAtomicRouletteLastRoundsDetails, hostPublishStream, saveAtomicRouletteDefaultGameDetails } from '../../redux/thunk/atomicRouletteGame'
import { DEFAULT_BETS_AMOUNT_OPTIONS, DEFAULT_BETS_OPTIONS, generateStreamId } from '../../utils/constants'
import { setDefaultBetDetailsForStreamer, setIsThisFirstStream, setNumberOfFreeSpins } from '../../utils/sessionStorage'
import { setApprovedKycPopup, setHostKycPopup, setPendingKycPopup, setRejectedKycPopup } from '../../../../../redux-store/redux-slices/sumsub.slice'
import { KYC_STATUS, ROUTE_PATHS } from '../../../../../utils/constants'
import { setCreatorMode } from '../../redux/slices/atomicRouletteGame.slice'

const useStartAStreamController = () => {
  // const timer = new EasyTimer()
  const history = useHistory()
  const dispatch = useDispatch()
  const meetingId = generateStreamId()
  const { addToast } = useToast()
  const { openHostKycPopup, openPendingKycPopup, openRejectedKycPopup, openApprovedKycPopup } = useSelector((state) => state.sumsub)

  const { user } = useSelector((state) => state.user)
  const { hostAllRoundDetails, defaultGameDetails: defaultBetDetailsOfStreamer, creatorModeState: { isCreatorModeEnabled } = {} } = useSelector((state) => state.atomicRouletteGame)

  const appID = Number(process.env.REACT_APP_ZEGO_CLOUD_APP_ID)
  const server = process.env.REACT_APP_ZEGO_CLOUD_SERVER_URL

  const [isOn, setIsOn] = useState(true)
  const toggle = () => setIsOn(prev => !prev)

  const location = useLocation()
  const { previousPath } = location.state || {}
  const LOBBY_BASE = '/casino/game/atomic-roulette/host-lobby'

  // const defaultBetDetailsOfStreamer = getDefaultBetDetailsForStreamer()

  // const [timeLeft, setTimeLeft] = useState(0)
  // const [activeTab, setActiveTab] = useState('public')
  const [ratingTab, setRatingTab] = useState('G')
  const [lobbyName, setLobbyName] = useState('')
  const [lobbyDescription, setLobbyDescription] = useState('')
  const [lobbyPassword, setLobbyPassword] = useState('')
  const [defaultBet, setDefaultBet] = useState({ id: '1', value: 'COLOR', label: 'Black', betNumber: 2, betDetail: '9_2' })
  const [defaultBetAmount, setDefaultBetAmount] = useState({ id: '1', value: '1', label: '1' })
  const [defaultEntryFees, setDefaultEntryFees] = useState({ id: 1, value: '0', label: 'Free' })
  const [openPlayersGuide, setOpenPlayersGuide] = useState(true)

  useEffect(() => {
    if (previousPath && previousPath.startsWith(LOBBY_BASE)) {
      setOpenPlayersGuide(false)
    }
  }, [previousPath])

  const [micOn, setMicOn] = useState(true)
  const [cameraOn, setCameraOn] = useState(true)
  // const [saveSetupForNextTime, setSaveSetupForNextTime] = useState(false)
  const [agreement, setAgreement] = useState(false)

  // Screen share for bet-behind casino games
  const [screenShareEnabled, setScreenShareEnabled] = useState(false)
  const [screenShareError, setScreenShareError] = useState('')

  const handleToggleScreenShare = async () => {
    if (screenShareEnabled) {
      if (window.__screenShareStream) {
        window.__screenShareStream.getTracks().forEach(t => t.stop())
        window.__screenShareStream = null
      }
      setScreenShareEnabled(false)
      return
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: 'browser' },
        preferCurrentTab: true,
        selfBrowserSurface: 'include'
      })
      window.__screenShareStream = stream
      stream.getVideoTracks()[0].onended = () => {
        window.__screenShareStream = null
        setScreenShareEnabled(false)
      }
      setScreenShareEnabled(true)
      setScreenShareError('')
    } catch (err) {
      console.error('Screen share permission denied:', err)
      setScreenShareError('Screen share denied')
      setScreenShareEnabled(false)
    }
  }

  // const [defaultBetError, setDefaultBetError] = useState('')
  // const [defaultBetAmountError, setDefaultBetAmountError] = useState('')
  const [lobbyNameError, setLobbyNameError] = useState('')
  // const [lobbyPasswordError, setLobbyPasswordError] = useState('')
  const [lobbyDescriptionError, setLobbyDescriptionError] = useState('')
  const [defaultEntryFeesError, setDefaultEntryFeesError] = useState('')
  // const [setupNextError, setSetupNextError] = useState('')
  const [agreementError, setAgreementError] = useState('')

  // zego cloud configurations
  const [zg, setZg] = useState(null)
  const [audioDeviceList, setAudioDeviceList] = useState([])
  const [videoDeviceList, setVideoDeviceList] = useState([])
  const [version, setVersion] = useState(0.00)
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [fileError, setFileError] = useState(null)

  const videoConstraints = {
    width: 1280,
    height: 720,
    facingMode: 'user'
  }

  const handleSetCreatorMode = (isCreatorMode) => {
    dispatch(setCreatorMode(isCreatorMode))
  }

  const [openRuleRegulationsPopUp, setOpenRuleRegulationsPopUp] = useState(false)
  const [openGoLivePopup, setOpenGoLivePopup] = useState(false)

  const tableData = hostAllRoundDetails?.data?.slice(0, 10)
  const time = useUtcTime()

  const utcSeconds = time.getUTCSeconds()
  const utcMilliseconds = time.getUTCMilliseconds()
  const nextTarget = utcSeconds < 30 ? 30 : 60

  const msLeft = (nextTarget - utcSeconds) * 1000 - utcMilliseconds
  const timeLeft = Math.ceil(msLeft / 1000)

  const publishStreamParams = {
    userId: +user?.id,
    meetingId: meetingId,
    name: lobbyName,
    description: lobbyDescription,
    ...(lobbyPassword && { password: lobbyPassword }),
    ...(defaultEntryFees && { entryFees: defaultEntryFees?.value }),
    ratingId: ratingTab,
    isCreatorMode: isCreatorModeEnabled
  }

  // This will validate the image file
  const fileValidation = (e) => {
    const file = e.target.files[0]
    console.log('file======', file)
    if (!file) return

    const allowedExtensions = /(\.jpg|\.jpeg|\.png|\.gif|\.webp)$/i
    if (!allowedExtensions.exec(file.name)) {
      setFileError('Only image file format allowed.')
      return
    }

    // Set image and preview
    setImage(file)
    setPreview(URL.createObjectURL(file))
    setFileError(null)
  }
  const handlePosterUpload = () => {
    if (!image || !(image instanceof File)) {
      console.warn('No valid file to upload')
      setFileError('Please select an image first')
      return
    }

    const formData = new FormData()
    formData.append('imageFile', image)

    // Add any additional required fields
    formData.append('userId', user?.id)
    formData.append('meetingId', meetingId)

    console.log('Uploading file:', image.name)
    dispatch(addStreamPoster(formData))
  }

  const handleRemovePoster = () => {
    setImage(null)
    setPreview(null)
  }

  const enumDevices = async () => {
    const deviceInfo = await zg.enumDevices()
    const audioDeviceList = deviceInfo?.microphones.map((item, index) => {
      if (!item.deviceName) item.deviceName = `microphone${index}`
      return item
    }) || []
    audioDeviceList.push({ deviceID: 0, deviceName: '禁止' })

    const videoDeviceList = deviceInfo?.cameras.map((item, index) => {
      if (!item.deviceName) item.deviceName = `camera${index}`
      return item
    }) || []
    videoDeviceList.push({ deviceID: 0, deviceName: '禁止' })

    // const speakerDeviceList = deviceInfo?.speakers.map((item, index) => {
    //   if (!item.deviceName) item.deviceName = `speakers${index}`
    //   return item
    // }) || []
    // speakerDeviceList.push({ deviceID: 0, deviceName: '禁止' })

    setAudioDeviceList(audioDeviceList)
    setVideoDeviceList(videoDeviceList)
  }

  const createZegoExpressEngineOption = () => {
    const zg = new ZegoExpressEngine(appID, server)
    setVersion(zg.getVersion() || 0)
    window.zg = zg
    setZg(zg)
  }

  const checkSystemRequirements = async () => {
    try {
      const result = await zg.checkSystemRequirements()
      if (
        !result.webRTC ||
        (!result.videoCodec.H264 && !result.videoCodec.VP8) ||
        (!result.camera && !result.microphone)
      ) {
        return false
      }
      enumDevices()
      return true
    } catch (err) {
      console.error('checkSystemRequirements', err)
      return false
    }
  }

  const checkIfSystemIsFit = async () => {
    if (!zg) {
      console.log('📷zg First connect the engine --->', zg)
    } else {
      const result = await checkSystemRequirements()
      if (result) {
        enumDevices()
      } else {
        console.log('📷result --->', result)
      }
    }
  }

  const handleSetDefaultBetStates = () => {
    const defaultSettings = {
      defaultBet: defaultBet,
      defaultBetAmount: defaultBetAmount,
      lobbyName: lobbyName,
      lobbyDescription: lobbyDescription,
      lobbyPassword: lobbyPassword,
      micOn: micOn,
      cameraOn: cameraOn,
      agreement: agreement,
      userId: user?.id,
      defaultEntryFees: defaultEntryFees,
      screenShareEnabled: screenShareEnabled
    }
    setDefaultBetDetailsForStreamer(defaultSettings)
    dispatch(saveAtomicRouletteDefaultGameDetails(defaultSettings))
  }

  const handleValidate = () => {
    let isValid = false
    // if (!defaultBet) {
    //   setDefaultBetError('Please select a default bet.')
    // }
    // if (!defaultBetAmount) {
    //   setDefaultBetAmountError('Please select a default amount.')
    // }
    if (!lobbyName) {
      setLobbyNameError('Please select a lobby name')
    }
    // if (activeTab === 'private' && !lobbyPassword) {
    //   setLobbyPasswordError('Please select a lobby password')
    // }
    if (!lobbyDescription) {
      setLobbyDescriptionError('Please select a lobby description')
    }
    // if (!hostName) {
    //   setHostNameError('Please select a host name')
    // }
    // if (!image) {
    //   setFileError('Please select a image')
    // }
    if (!agreement) {
      setAgreementError('Please select a checkbox')
    }

    if (!defaultEntryFees) {
      setDefaultEntryFeesError('Please select entry fees')
    }
    if (lobbyName && lobbyDescription && agreement && defaultEntryFees) {
      // if (activeTab === 'private') {
      //   if (lobbyPassword) {
      //     isValid = true
      //   }
      // } else {
      isValid = true
      // }
    }
    return isValid
  }

  const handlePublishStream = async () => {
    if (handleValidate()) {
      sessionStorage.removeItem('creatorModeStream')
      handleSetDefaultBetStates()
      await dispatch(hostPublishStream(publishStreamParams))

      const location = {
        pathname: `/@${user?.userName}`,
        state: {
          microphoneDevicesVal: audioDeviceList[0]?.deviceName,
          // speakerDeviceVal: speakerDeviceVal?.deviceName || speakerDeviceList[0]?.deviceName,
          cameraDevicesVal: videoDeviceList[0]?.deviceName,
          version: version,
          cameraOn: cameraOn,
          micOn: micOn,
          isCreatorMode: isCreatorModeEnabled,
          isPublishStream: true
        }
      }

      history.push(location)
    }
  }

  // Code for KYC popups

  const handleKycPopupClose = (kycPopUp) => {
    if (kycPopUp === KYC_STATUS.PENDING) {
      // Close Pending KYC Popup
      dispatch(setPendingKycPopup(false))
      history.push(ROUTE_PATHS.HOME)
      return
    }

    if (kycPopUp === KYC_STATUS.REJECTED) {
      // Close Rejected KYC Popup
      dispatch(setRejectedKycPopup(false))
      // history.push(ROUTE_PATHS.HOME)
      dispatch(setHostKycPopup(true))
      return
    }

    // Close KYC Popup
    dispatch(setHostKycPopup(false))
  }

  const handleCloseApprovedKYCPopup = () => {
    dispatch(setApprovedKycPopup(false))
    setOpenPlayersGuide(false)
  }
  // useEffect(() => {
  //   setTimeLeft(calculateTimeLeft())

  //   timer.start({ precision: 'seconds' })
  //   timer.addEventListener('secondsUpdated', () => {
  //     setTimeLeft(calculateTimeLeft())
  //   })

  //   return () => timer.stop()
  // }, [])

  useEffect(() => {
    checkIfSystemIsFit()
  }, [zg])

  useEffect(() => {
    if (fileError) {
      addToast({ message: 'Please upload a image file ', appearance: 'error' })
    }
  }, [fileError])

  useEffect(() => {
    createZegoExpressEngineOption()
    dispatch(fetchZegoCloudToken())
    setTimeout(() => {
      const data = {
        limit: 5, offset: 0
      }
      dispatch(getAtomicRouletteLastRoundsDetails(data))
    }, 2000)

    setIsThisFirstStream(true)
    setNumberOfFreeSpins(0)
  }, [])

  useEffect(() => {
    if (user?.id) {
      dispatch(getAtomicRouletteDefaultGameDetails({ userId: user?.id }))
    }
  }, [user?.id])

  useEffect(() => {
    if (defaultBetDetailsOfStreamer) {
      setLobbyName(defaultBetDetailsOfStreamer?.lobbyName)
      setLobbyDescription(defaultBetDetailsOfStreamer?.lobbyDescription)
      setLobbyPassword(defaultBetDetailsOfStreamer?.lobbyPassword)
      setDefaultBet(DEFAULT_BETS_OPTIONS.find(opt => opt.betDetail === defaultBetDetailsOfStreamer?.betDetails))
      setDefaultBetAmount(DEFAULT_BETS_AMOUNT_OPTIONS.find(opt => opt.value === defaultBetDetailsOfStreamer?.defaultBetAmount?.value))
      setMicOn(defaultBetDetailsOfStreamer?.micOn || true)
      setCameraOn(defaultBetDetailsOfStreamer?.cameraOn || true)
      setAgreement(defaultBetDetailsOfStreamer?.agreement || false)
    }
  }, [defaultBetDetailsOfStreamer])

  return {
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
  }
}

export default useStartAStreamController

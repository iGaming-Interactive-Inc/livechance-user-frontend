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

const useStartAStreamController = () => {
  // const timer = new EasyTimer()
  const history = useHistory()
  const dispatch = useDispatch()
  const meetingId = generateStreamId()
  const { addToast } = useToast()
  const { openHostKycPopup, openPendingKycPopup, openRejectedKycPopup, openApprovedKycPopup } = useSelector((state) => state.sumsub)

  const { user } = useSelector((state) => state.user)
  const { hostAllRoundDetails, defaultGameDetails: defaultBetDetailsOfStreamer } = useSelector((state) => state.atomicRouletteGame)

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

  const [openRuleRegulationsPopUp, setOpenRuleRegulationsPopUp] = useState(false)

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
    ratingId: ratingTab
  }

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
      history.push(ROUTE_PATHS.HOME)
      return
    }

    // Close KYC Popup
    dispatch(setHostKycPopup(false))
  }

  const handleCloseApprovedKYCPopup = () => {
    dispatch(setApprovedKycPopup(false))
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

  const validateSubmit = () => {
    // setDefaultBetError('')
    // setDefaultBetAmountError('')
    setLobbyNameError('')
    // setLobbyPasswordError('')
    setLobbyDescriptionError('')
    // setSetupNextError('')
    setAgreementError('')
    setDefaultEntryFeesError('')

    if (!lobbyName) {
      setLobbyNameError('Please enter lobby name')
      return false
    }

    if (!lobbyDescription) {
      setLobbyDescriptionError('Please enter lobby description')
      return false
    }

    // if (activeTab === 'private' && !lobbyPassword) {
    //   setLobbyPasswordError('Please enter lobby password')
    //   return false
    // }

    if (!defaultEntryFees) {
      setDefaultEntryFeesError('Please select your entry fees')
      return false
    }

    // if (!defaultBet) {
    //   setDefaultBetError('Please select your default bet')
    //   return false
    // }

    // if (!defaultBetAmount) {
    //   setDefaultBetAmountError('Please select your default bet amount')
    //   return false
    // }

    // if (!saveSetupForNextTime) {
    //   setSetupNextError('Please check this option')
    //   return false
    // }

    if (!agreement) {
      setAgreementError('Please check this option')
      return false
    }

    return true
  }

  const hostView = previousPath && previousPath.startsWith(LOBBY_BASE)

  // useEffect(() => {
  //   const savedDefaultBets = getDefaultBetDetailsForStreamer()
  //   if (savedDefaultBets?.bet && savedDefaultBets?.amount) {
  //     const betObject = DEFAULT_BETS_OPTIONS.find((item) => item?.value === savedDefaultBets?.bet)
  //     const betAmountObject = DEFAULT_BETS_AMOUNT_OPTIONS.find((item) => item?.value === savedDefaultBets?.amount)
  //     setDefaultBet(betObject)
  //     setDefaultBetAmount(betAmountObject)
  //   }
  // }, [])

  useEffect(() => {
    // call getAtomicRouletteLastRoundsDetails api, on component mount
    dispatch(getAtomicRouletteDefaultGameDetails())
    dispatch(getAtomicRouletteLastRoundsDetails({ page: 1 }))
  }, [dispatch])

  useEffect(() => {
    if (defaultBetDetailsOfStreamer && !hostView) {
      const betObject = DEFAULT_BETS_OPTIONS.find((item) => item?.value === defaultBetDetailsOfStreamer?.bet)
      const betAmountObject = DEFAULT_BETS_AMOUNT_OPTIONS.find((item) => item?.value === defaultBetDetailsOfStreamer?.amount)
      setDefaultBet(betObject)
      setDefaultBetAmount(betAmountObject)
    }
  }, [defaultBetDetailsOfStreamer, hostView])

  const handleEnterGame = () => {
    history.push('/casino/game/atomic-roulette/play', { meetingId: meetingId, hostView })
  }

  const handleSubmit = async () => {
    const isValid = validateSubmit()
    if (!isValid) return

    const params = {
      bet: defaultBet.value,
      amount: defaultBetAmount.value
    }

    dispatch(saveAtomicRouletteDefaultGameDetails(params))

    // if (saveSetupForNextTime) {
    setNumberOfFreeSpins(3)
    setIsThisFirstStream(true)
    setDefaultBetDetailsForStreamer(params)
    // }

    const result = await dispatch(hostPublishStream(publishStreamParams)).unwrap()

    if (result.success) {
      await dispatch(fetchZegoCloudToken({ meetingId: meetingId })).unwrap()
      if (!hostView) handleEnterGame()
    }
  }

  const handleSubmitPrevious = () => {
    const isValid = validateSubmit()
    if (!isValid) return

    // if (saveSetupForNextTime) {
    const params = {
      bet: defaultBet.value,
      amount: defaultBetAmount.value
    }
    setDefaultBetDetailsForStreamer(params)
    // }
    handleEnterGame()
  }

  useEffect(() => {
    const zg = new ZegoExpressEngine(appID, server)
    setZg(zg)

    const version = zg.getVersion()
    setVersion(version)

    const audioDeviceList = []
    const videoDeviceList = []

    zg.enumDevices().then((devices) => {
      devices &&
        devices.microphones.map((item, index) => {
          if (!item.deviceName) {
            item.deviceName = 'microphone' + index
          }

          audioDeviceList.push({
            ...item,
            type: 'audioInput'
          })

          return item
        })

      devices &&
        devices.cameras.map((item, index) => {
          if (!item.deviceName) {
            item.deviceName = 'camera' + index
          }

          videoDeviceList.push({
            ...item,
            type: 'videoInput'
          })

          return item
        })

      setAudioDeviceList(audioDeviceList)
      setVideoDeviceList(videoDeviceList)
    })
  }, [appID, server])

  return {
    isOn,
    toggle,
    ratingTab,
    setRatingTab,
    lobbyName,
    setLobbyName,
    lobbyDescription,
    setLobbyDescription,
    lobbyPassword,
    setLobbyPassword,
    defaultBet,
    setDefaultBet,
    defaultBetAmount,
    setDefaultBetAmount,
    cameraOn,
    setCameraOn,
    micOn,
    setMicOn,
    // saveSetupForNextTime,
    // setSaveSetupForNextTime,
    agreement,
    setAgreement,
    handleSubmit,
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
    openPlayersGuide,
    setOpenPlayersGuide,
    openHostKycPopup,
    handleKycPopupClose,
    openPendingKycPopup,
    openRejectedKycPopup,
    openApprovedKycPopup,
    handleCloseApprovedKYCPopup
  }
}

export default useStartAStreamController

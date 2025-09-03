import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'

import { ZegoExpressEngine } from 'zego-express-engine-webrtc'

import { useToast } from '../../../../../components/CustomAddToast'
import { addStreamPoster, fetchZegoCloudToken, getAtomicRouletteDefaultGameDetails, getAtomicRouletteLastRoundsDetails, hostPublishStream, saveAtomicRouletteDefaultGameDetails } from '../../redux/thunk/atomicRouletteGame'
import { DEFAULT_BETS_AMOUNT_OPTIONS, DEFAULT_BETS_OPTIONS, generateStreamId } from '../../utils/constants'
import { setDefaultBetDetailsForStreamer } from '../../utils/sessionStorage'

const useStartAStreamController = () => {
  // const timer = new EasyTimer()
  const history = useHistory()
  const dispatch = useDispatch()
  const meetingId = generateStreamId()
  const { addToast } = useToast()

  const { user } = useSelector((state) => state.user)
  const { hostAllRoundDetails, defaultGameDetails: defaultBetDetailsOfStreamer } = useSelector((state) => state.atomicRouletteGame)

  const appID = Number(process.env.REACT_APP_ZEGO_CLOUD_APP_ID)
  const server = process.env.REACT_APP_ZEGO_CLOUD_SERVER_URL

  const [isOn, setIsOn] = useState(true)
  const toggle = () => setIsOn(prev => !prev)

  // const defaultBetDetailsOfStreamer = getDefaultBetDetailsForStreamer()

  // const [timeLeft, setTimeLeft] = useState(0)
  const [activeTab, setActiveTab] = useState('public')
  const [ratingTab, setRatingTab] = useState('G')
  const [lobbyName, setLobbyName] = useState('')
  const [lobbyDescription, setLobbyDescription] = useState('')
  const [lobbyPassword, setLobbyPassword] = useState('')
  const [defaultBet, setDefaultBet] = useState('')
  const [defaultBetAmount, setDefaultBetAmount] = useState('')
  const [defaultEntryFees, setDefaultEntryFees] = useState('')

  const [micOn, setMicOn] = useState(true)
  const [cameraOn, setCameraOn] = useState(true)
  const [saveSetupForNextTime, setSaveSetupForNextTime] = useState(false)
  const [agreement, setAgreement] = useState(false)

  const [defaultBetError, setDefaultBetError] = useState('')
  const [defaultBetAmountError, setDefaultBetAmountError] = useState('')
  const [lobbyNameError, setLobbyNameError] = useState('')
  const [lobbyPasswordError, setLobbyPasswordError] = useState('')
  const [lobbyDescriptionError, setLobbyDescriptionError] = useState('')
  const [defaultEntryFeesError, setDefaultEntryFeesError] = useState('')
  const [setupNextError, setSetupNextError] = useState('')
  const [agreementError, setAgreementError] = useState('')

  // zego cloud configurations
  const [zg, setZg] = useState(null)
  const [audioDeviceList, setAudioDeviceList] = useState([])
  const [videoDeviceList, setVideoDeviceList] = useState([])
  const [version, setVersion] = useState(0.00)
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [fileError, setFileError] = useState(null)

  const publishStreamParams = {
    userId: +user?.id,
    meetingId: meetingId,
    name: lobbyName,
    description: lobbyDescription,
    ...(lobbyPassword && { password: lobbyPassword }),
    ...(defaultEntryFees && { entryFees: defaultEntryFees?.value }),
    ratingId: ratingTab
  }

  // This will validate the image file
  const fileValidation = () => {
    const fileInput = document.getElementById('asset-upload-file')
    const filePath = fileInput.value
    const allowedExtensions = /(\.jpg|\.jpeg|\.png|\.gif|\.webp)$/i
    setImage(fileInput.files[0])
    setPreview(URL.createObjectURL(fileInput.files[0]))
    setFileError(null)

    if (!allowedExtensions.exec(filePath)) {
      setFileError('Only Image file format allowed.')
    }
  }
  const handlePosterUpload = (e) => {
    if (!image) return

    const data = new FormData()
    data.append('imageFile', image)
    dispatch(addStreamPoster(data))
  }

  useEffect(() => {
    handlePosterUpload()
  }, [image])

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
    }
    const result = await checkSystemRequirements()
    if (result) {
      enumDevices()
    } else {
      console.log('📷result --->', result)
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
      saveSetupForNextTime: saveSetupForNextTime,
      agreement: agreement,
      userId: user?.id,
      defaultEntryFees: defaultEntryFees
    }
    setDefaultBetDetailsForStreamer(defaultSettings)
    if (saveSetupForNextTime) {
      dispatch(saveAtomicRouletteDefaultGameDetails(defaultSettings))
    }
  }

  const handleValidate = () => {
    let isValid = false
    if (!defaultBet) {
      setDefaultBetError('Please select a default bet.')
    }
    if (!defaultBetAmount) {
      setDefaultBetAmountError('Please select a default amount.')
    }
    if (!lobbyName) {
      setLobbyNameError('Please select a lobby name')
    }
    if (activeTab === 'private' && !lobbyPassword) {
      setLobbyPasswordError('Please select a lobby password')
    }
    if (!lobbyDescription) {
      setLobbyDescriptionError('Please select a lobby description')
    }
    // if (!hostName) {
    //   setHostNameError('Please select a host name')
    // }
    // if (!image) {
    //   setFileError('Please select a image')
    // }
    if (!saveSetupForNextTime) {
      setSetupNextError('Please select a checkbox')
    }
    if (!agreement) {
      setAgreementError('Please select a checkbox')
    }

    if (!defaultEntryFees) {
      setDefaultEntryFeesError('Please select entry fees')
    }
    if (defaultBet && defaultBetAmount && lobbyName && lobbyDescription && agreement && defaultEntryFees) {
      if (activeTab === 'private') {
        if (lobbyPassword) {
          isValid = true
        }
      } else {
        isValid = true
      }
    }
    return isValid
  }

  const handlePublishStream = async () => {
    if (handleValidate()) {
      handleSetDefaultBetStates()
      dispatch(hostPublishStream(publishStreamParams))

      const location = {
        pathname: `/casino/game/atomic-roulette/host-lobby/${user?.id}/${meetingId}/game`,
        state: {
          microphoneDevicesVal: audioDeviceList[0]?.deviceName,
          // speakerDeviceVal: speakerDeviceVal?.deviceName || speakerDeviceList[0]?.deviceName,
          cameraDevicesVal: videoDeviceList[0]?.deviceName,
          version: version,
          cameraOn: cameraOn,
          micOn: micOn
        }
      }
      history.push(location)
    }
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
    dispatch(getAtomicRouletteLastRoundsDetails())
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
      setSaveSetupForNextTime(defaultBetDetailsOfStreamer?.saveSetupForNextTime || false)
      setAgreement(defaultBetDetailsOfStreamer?.agreement || false)
    }
  }, [defaultBetDetailsOfStreamer])

  return {
    user,
    // timeLeft,
    toggle,
    isOn,
    defaultBet,
    defaultBetAmount,
    setDefaultBet,
    setDefaultBetAmount,
    activeTab,
    setActiveTab,
    ratingTab,
    setRatingTab,
    setLobbyName,
    setLobbyPassword,
    setLobbyDescription,
    setSaveSetupForNextTime,
    setAgreement,
    micOn,
    setMicOn,
    cameraOn,
    setCameraOn,
    handlePublishStream,
    // disableGoLiveButton,
    preview,
    image,
    handleRemovePoster,
    fileValidation,
    defaultBetError,
    setDefaultBetError,
    defaultBetAmountError,
    setDefaultBetAmountError,
    lobbyNameError,
    setLobbyNameError,
    lobbyPasswordError,
    setLobbyPasswordError,
    lobbyDescriptionError,
    setLobbyDescriptionError,
    lobbyName,
    lobbyDescription,
    lobbyPassword,
    fileError,
    setupNextError,
    setSetupNextError,
    agreementError,
    setAgreementError,
    hostAllRoundDetails,
    defaultEntryFees,
    setDefaultEntryFees,
    defaultEntryFeesError,
    setDefaultEntryFeesError
  }
}

export default useStartAStreamController

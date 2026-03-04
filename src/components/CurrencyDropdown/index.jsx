import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import currencyList from '../../utils/currency.json'

import 'rc-tooltip/assets/bootstrap_white.css'
import { ChipsIcon, NoteIcon, PlusIcon } from '../../icons'
import { setSelectedWallet } from '../../redux-store/redux-slices/Users/user'
import { getAllCurrency } from '../../redux-store/redux/thunk/gameSetting'
import { fetchUserInformation, togglePrimaryWallet } from '../../redux-store/redux/thunk/Users/User'
import { formatWalletAmount, getAmountByCurrencyCode, getWalletById } from '../../utils/common-functions'
import { setCurrentSelectedCurrency } from '../../utils/common-services/cookie.services'
import { CURRENCY_CODE } from '../../utils/constants'
import { useToast } from '../CustomAddToast'
import './CurrencyDropdown.scss'
import { isMobile } from 'react-device-detect'
import { useLocation } from 'react-router-dom'
import { setCreatorModeSelectedWallet } from '../../pages/AHOriginalsGames/AtomicRouletteGame/redux/slices/atomicRouletteGame.slice'

const CurrencyDropdown = (props) => {
  const { addToast } = useToast()
  const dispatch = useDispatch()

  const location = useLocation()

  const { user, selectedWallet } = useSelector((state) => state.user)
  const { allCurrencies } = useSelector((state) => state.gameSetting)
  const { isCreatorModeEnabled, liveCashWallet, selectedWallet: creatorModeSelectedWallet } = useSelector((state) => state.atomicRouletteGame.creatorModeState)
  const { activeGameId, streamProfile } = useSelector((state) => state.atomicRouletteGame)
  const isOnProfileStreamPage = location.pathname.startsWith('/@') && streamProfile?.user?.id === user?.id && activeGameId
  const isOnStreamerPage = (location.pathname.includes('/host-lobby/') && location.pathname.includes('/game')) || isOnProfileStreamPage
  const isCreatorModeActive = isCreatorModeEnabled && isOnStreamerPage
  const allCurencyObj = {}
  const updatedCurrencyList = {}

  const [activeIndex, setActiveIndex] = useState(0)

  if (allCurrencies && allCurrencies && allCurrencies.length > 0) {
    allCurrencies.forEach(element => {
      allCurencyObj[element.code.toLowerCase()] = element.id
    })
    Object.keys(currencyList).forEach(key => {
      if (allCurencyObj[key]) {
        updatedCurrencyList[key] = currencyList[key]
      }
    })
  }

  // const dropdownRef = useRef(null) // Ref for the dropdown container

  // Close the dropdown if the user clicks outside of it
  // const handleClickOutside = (event) => {
  //   if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
  //     // setIsDropdownOpen(false)
  //   }
  // }

  const handleWalletChange = async (index) => {
    if (isCreatorModeActive && index === 1) {
      // In creator mode, switching to SC uses the fake balance
      setActiveIndex(0)
      dispatch(setCreatorModeSelectedWallet({ currencyId: '1', amount: liveCashWallet?.amount, currencyCode: 'SC' }))
      return
    }
    // GC in creator mode falls through to normal wallet switch
    setActiveIndex(index - 1)
    if (isCreatorModeActive && index === 2) {
      // Tell creator mode state we're on GC so hooks know to use real wallet
      dispatch(setCreatorModeSelectedWallet({ currencyId: '2', currencyCode: 'GC' }))
    }
    const payload = { walletId: index }
    const result = await dispatch(togglePrimaryWallet({ payload, addToast }))
    if (togglePrimaryWallet.fulfilled.match(result)) {
      dispatch(getAllCurrency())
      dispatch(fetchUserInformation())
      const newWallet = getWalletById(user?.wallets, index)
      setCurrentSelectedCurrency(index)
      dispatch(setSelectedWallet(newWallet))
    }
  }

  useEffect(() => {
    if (isCreatorModeActive) {
      setActiveIndex(creatorModeSelectedWallet?.currencyId === '2' ? 1 : 0)
    } else if (selectedWallet && selectedWallet?.currency?.id) {
      setActiveIndex(selectedWallet?.currency?.id - 1)
    }
  }, [selectedWallet, user?.wallets, user?.wallets?.length, user, isCreatorModeActive, creatorModeSelectedWallet?.currencyId])

  const isInGame = location.pathname.includes('/casino/play-game/')

  return (
    <>
      <section className='me-2 me-sm-4'>
        <div className='wallet-section d-flex gap-2 align-items-center'>
          <ul className=' list-unstyled d-flex m-0 p-0'>
            <li
              className={`d-flex align-items-center ${activeIndex === 1 ? 'activeIndex-1' : ''}`}
              onClick={() => handleWalletChange(2)}
            >
              {isInGame && activeIndex === 1 ? '(In Game)' : user?.wallets ? (isMobile ? formatWalletAmount(getAmountByCurrencyCode(user?.wallets, CURRENCY_CODE.GC).toFixed(2)) : getAmountByCurrencyCode(user?.wallets, CURRENCY_CODE.GC).toFixed(2)) : 0.00}
              <div className='icon-bg'>
                <ChipsIcon />
              </div>
            </li>
            <li
              className={`d-flex align-items-center ${activeIndex === 0 ? 'activeIndex' : ''}`}
              onClick={() => handleWalletChange(1)}
            >
              {isCreatorModeActive
                ? (isMobile ? formatWalletAmount(liveCashWallet?.amount?.toFixed(2)) : liveCashWallet?.amount?.toFixed(2))
                : isInGame && activeIndex === 0 ? '(In Game)' : user?.wallets ? (isMobile ? formatWalletAmount(getAmountByCurrencyCode(user?.wallets, CURRENCY_CODE.SC).toFixed(2)) : getAmountByCurrencyCode(user?.wallets, CURRENCY_CODE.SC).toFixed(2)) : 0.00}
              <div className='icon-bg2'>
                <NoteIcon />
              </div>
            </li>

          </ul>
          <button
            className='plus-icon border-0' data-bs-toggle='modal' data-bs-target='#walletModal'
            onClick={() => window.dispatchEvent(new CustomEvent('sensitive-overlay-opened'))}
          >
            <PlusIcon />
          </button>
        </div>
      </section>
    </>
  )
}

export default CurrencyDropdown

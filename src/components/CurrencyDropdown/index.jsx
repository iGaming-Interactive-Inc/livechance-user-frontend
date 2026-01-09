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
import { CURRENCY_CODE, ORIGINAL_GAME_PROVIDER } from '../../utils/constants'
import { useToast } from '../CustomAddToast'
import './CurrencyDropdown.scss'
import { isMobile } from 'react-device-detect'
import { useLocation } from 'react-router-dom'

const CurrencyDropdown = (props) => {
  const { addToast } = useToast()
  const dispatch = useDispatch()

  const location = useLocation()

  const { selectedCasinoGame } = useSelector(state => state.casinoGame)
  const { user, selectedWallet } = useSelector((state) => state.user)
  const { allCurrencies } = useSelector((state) => state.gameSetting)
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
    setActiveIndex(index - 1)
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
    if (selectedWallet && selectedWallet?.currency?.id) {
      setActiveIndex(selectedWallet?.currency?.id - 1)
    }
  }, [selectedWallet, user?.wallets, user?.wallets?.length, user])

  const isInGame = location.pathname.includes('/casino/play-game/') && selectedCasinoGame?.provider?.name !== ORIGINAL_GAME_PROVIDER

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
              {isInGame && activeIndex === 0 ? '(In Game)' : user?.wallets ? (isMobile ? formatWalletAmount(getAmountByCurrencyCode(user?.wallets, CURRENCY_CODE.SC).toFixed(2)) : getAmountByCurrencyCode(user?.wallets, CURRENCY_CODE.SC).toFixed(2)) : 0.00}
              <div className='icon-bg2'>
                <NoteIcon />
              </div>
            </li>

          </ul>
          <button className='plus-icon border-0' data-bs-toggle='modal' data-bs-target='#walletModal'>
            <PlusIcon />
          </button>
        </div>
      </section>
    </>
  )
}

export default CurrencyDropdown

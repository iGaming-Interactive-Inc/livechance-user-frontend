import React, { useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
// import { useToasts } from 'react-toast-notifications'
import currencyList from '../../utils/currency.json'
import { useToasts } from 'react-toast-notifications'
// import { updateCurrencySetting } from '../../redux-store/redux/thunk/gameSetting'
// import { useTranslation } from 'react-i18next'
import './CurrencyDropdown.scss'
// import Tooltip from 'rc-tooltip'
import 'rc-tooltip/assets/bootstrap_white.css'
import { ChipsIcon, NoteIcon, PlusIcon } from '../../icons'
import { getAmountByCurrencyCode } from '../../utils/common-functions'
import { CURRENCY_CODE } from '../../utils/constants'
import { togglePrimaryWallet } from '../../redux-store/redux/thunk/Users/User'

const CurrencyDropdown = (props) => {
  // const { handleSelectWallet } = props
  const { addToast } = useToasts()
  const dispatch = useDispatch()
  // const { t } = useTranslation('home')
  const { user } = useSelector((state) => state.user)
  const { allCurrencies } = useSelector((state) => state.gameSetting)
  // const { ref } = useComponentVisible(false)
  const allCurencyObj = {}
  const updatedCurrencyList = {}
  // const { addToast } = useToasts()
  const filteredWallet = useMemo(() => user?.wallets?.filter((info) => info?.primary === true), [user?.wallets])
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

  // const customHandleSelectWallet = async (wallet) => {
  //   console.log('✌️wallet --->', wallet)
  //   // setIsComponentVisible(false)
  //   // handleSelectWallet(wallet)
  //   // if (wallet?.id) {
  //   //   try {
  //   //     const params = {
  //   //       walletId: wallet?.id
  //   //     }
  //   //     dispatch(updateCurrencySetting({ params }))
  //   //   } catch (e) {
  //   //     addToast(e.message, { appearance: 'error' })
  //   //   }
  //   // }
  // }

  // const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef(null) // Ref for the dropdown container

  // const toggleDropdown = () => {
  //   setIsDropdownOpen(!isDropdownOpen)
  // }

  // Close the dropdown if the user clicks outside of it
  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      // setIsDropdownOpen(false)
    }
  }

  React.useEffect(() => {
    document.addEventListener('click', handleClickOutside)
    return () => {
      document.removeEventListener('click', handleClickOutside)
    }
  }, [])

  const [activeIndex, setActiveIndex] = useState(0)
  const handleWalletChange = (index) => {
    setActiveIndex(index)
    const payload = { walletId: filteredWallet[0]?.walletId }
    dispatch(togglePrimaryWallet({ payload, addToast }))
  }

  return (
    <>
      <section className='me-2 me-sm-4'>
        <div className='wallet-section d-flex gap-2 align-items-center'>
          <ul className=' list-unstyled d-flex m-0 p-0'>
            <li
              className={`d-flex align-items-center ${activeIndex === 0 ? 'activeIndex' : ''}`}
              onClick={() => handleWalletChange(0)}
            >
              {user?.wallets ? getAmountByCurrencyCode(user?.wallets, CURRENCY_CODE.SC) : 0.00}
              <div className='icon-bg'>
                <ChipsIcon />
              </div>
            </li>
            <li
              className={`d-flex align-items-center ${activeIndex === 1 ? 'activeIndex' : ''}`}
              onClick={() => handleWalletChange(1)}
            >
              {user?.wallets ? getAmountByCurrencyCode(user?.wallets, CURRENCY_CODE.GC) : 0.00}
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

import React, { useMemo, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
// import { useToasts } from 'react-toast-notifications'
import useComponentVisible from '../../Hooks/useComponentVisible'
import currencyList from '../../utils/currency.json'
// import { useToasts } from 'react-toast-notifications'
// import { updateCurrencySetting } from '../../redux-store/redux/thunk/gameSetting'
// import { useTranslation } from 'react-i18next'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faAngleDown
} from '@fortawesome/free-solid-svg-icons'
import './CurrencyDropdown.scss'
// import Tooltip from 'rc-tooltip'
import 'rc-tooltip/assets/bootstrap_white.css'
import { ChipsIcon, DollarIcn, NoteIcon, PlusIcon } from '../../icons'

const CurrencyDropdown = (props) => {
  // const { handleSelectWallet } = props
  // const { addToast } = useToasts()
  // const dispatch = useDispatch()
  // const { t } = useTranslation('home')
  const { user, selectedWallet } = useSelector((state) => state.user)
  const { allCurrencies } = useSelector((state) => state.gameSetting)
  const { ref } = useComponentVisible(false)
  const allCurencyObj = {}
  const updatedCurrencyList = {}
  // const { addToast } = useToasts()
  console.log(selectedWallet, '--------')
  const filteredWallet = useMemo(() => user?.wallets?.filter((info) => info?.primary === true), [user?.wallets])
  console.log(filteredWallet, '--------')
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

  const customHandleSelectWallet = async (wallet) => {
    console.log('✌️wallet --->', wallet)
    // setIsComponentVisible(false)
    // handleSelectWallet(wallet)
    // if (wallet?.id) {
    //   try {
    //     const params = {
    //       walletId: wallet?.id
    //     }
    //     dispatch(updateCurrencySetting({ params }))
    //   } catch (e) {
    //     addToast(e.message, { appearance: 'error' })
    //   }
    // }
  }

  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef(null) // Ref for the dropdown container

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen)
  }

  // Close the dropdown if the user clicks outside of it
  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsDropdownOpen(false)
    }
  }

  React.useEffect(() => {
    document.addEventListener('click', handleClickOutside)
    return () => {
      document.removeEventListener('click', handleClickOutside)
    }
  }, [])

  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <>
      <section className='me-2 me-sm-4'>
        <div className='wallet-section d-flex gap-2 align-items-center'>
          <ul className=' list-unstyled d-flex m-0 p-0'>
            <li
              className={`d-flex align-items-center ${activeIndex === 0 ? 'activeIndex' : ''}`}
              onClick={() => setActiveIndex(0)}
            >
              540.00
              <div className='icon-bg'>
                <ChipsIcon />
              </div>
            </li>
            <li
              className={`d-flex align-items-center ${activeIndex === 1 ? 'activeIndex' : ''}`}
              onClick={() => setActiveIndex(1)}
            >
              851.70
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

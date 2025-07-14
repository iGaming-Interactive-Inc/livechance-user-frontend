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
import { DollarIcn } from '../../icons'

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

  // const statusHandler = () => {
  //   addToast('Fill kyc detail before deposit/withdrawal', { appearance: 'error' })
  // }

  return (
    <div ref={ref} className='wallet-wrap'>
      <div className='btn-box'>
        <div className='dropdown' ref={dropdownRef}> {/* Add ref here */}
          <span className='btn text-btn' onClick={toggleDropdown}> {/* Add onClick handler */}
            <span className='text'>
              {selectedWallet?.amount ? parseFloat(selectedWallet?.amount).toFixed(2) : '0.00'}
            </span>
            <span className='icon'>
              {/* <img
                src={`/assets/images/currency/currency-${selectedWallet?.currency?.code?.toLowerCase() || 'default'}.png`}
                className='img-fluid'
                alt='Icon'
                style={{ width: '20px', height: '20px' }}
              /> */}
              <DollarIcn className='header-dollar-icons' />
            </span>
            <FontAwesomeIcon icon={faAngleDown} />
          </span>
          <ul className={`dropdown-menu ${isDropdownOpen ? 'show' : ''}`} aria-labelledby='dropdownMenuButton1'> {/* Conditional class */}
            <li>
              <a className='dropdown-item' onClick={() => customHandleSelectWallet(selectedWallet)}>
                <div className='d-flex justify-content-between align-items-center'>
                  <span className='text'>
                    {parseFloat(selectedWallet?.amount).toFixed(2)}
                  </span>
                  <span className='d-flex align-items-center ms-3'>
                    <span className='icon me-2'>
                      <img
                        src={`/assets/images/currency/currency-${selectedWallet?.currency?.code?.toLowerCase() || 'default'}.png`}
                        className='img-fluid'
                        alt='Icon'
                        style={{ minWidth: '20px', height: '20px' }}
                      />
                    </span>
                  </span>
                </div>
              </a>
            </li>
            <li>
              <a className='dropdown-item' onClick={() => customHandleSelectWallet(selectedWallet)}>
                <div className='d-flex justify-content-between align-items-center'>
                  <span className='text'>{parseFloat(selectedWallet?.nonCashAmount).toFixed(2)}</span>
                  <span className='d-flex align-items-center ms-3'>
                    <span className='me-2'>Bonus Balance</span>
                  </span>
                </div>
              </a>
            </li>
          </ul>
        </div>
        {/* {user?.sumsubKycStatus === 'completed'
          ? ( */}
        <button type='button' className='btn secondary-btn-color header-wrallet-btn' data-bs-toggle='modal' data-bs-target='#walletModal'>
          <span className='text'>Wallet</span>
          <img src='/assets/images/common/wallet.png' className='icon' alt='wallet' width={15} />
        </button>
        {/* )
          : (
            <Tooltip
              placement='top'
              trigger={['hover']}
              overlayStyle={{ fontSize: '16px', zIndex: 10000 }}
              overlay={
                <span>Fill kyc detail before deposit/withdrawal</span>
              }
            >
              <button className='btn secondary-btn wallet-btn' onClick={statusHandler}>
                <span className='text'>Wallet</span>
                <img src='/assets/images/common/wallet.png' className='icon' alt='wallet' width={15} />
              </button>
            </Tooltip>)} */}
      </div>
    </div>
  )
}

export default CurrencyDropdown

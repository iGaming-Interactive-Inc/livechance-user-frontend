import React, { useEffect, useMemo, useReducer, useState } from 'react'
import { useToasts } from 'react-toast-notifications'
import { useHistory } from 'react-router-dom'
import DepositSection from '../WalletSections/DepositSection'
import WithdrawSection from '../WalletSections/WithdrawalSection'
import { useSelector } from 'react-redux'
import { cryptoToFiat } from '../../utils/helper'
import { CryptoNetworkList } from '../WalletSections/constant'
import { ROUTE_PATHS } from '../../utils/constants'
import { ChipsIcon, NoteIcon, PlusIcon } from '../../icons'

const convertReducer = (state, action) => {
  switch (action?.type) {
    case 'toFiatConvert': {
      const { fiatAmount, cryptoAmount } = action?.value
      return ({ ...state, fiatAmount, cryptoAmount })
    }
    case 'toCryptoConvert': {
      const { fiatAmount, cryptoAmount } = action?.value
      return ({ ...state, fiatAmount, cryptoAmount })
    }
    case 'resetConversionState': {
      return ({ fiatAmount: 0, cryptoAmount: 0 })
    }
    default: return ({ ...state })
  }
}

const TABS = Object.freeze({
  DEPOSIT: Symbol('Deposit'),
  WITHDRAW: Symbol('Withdraw')
})

const WalletPopupContent = ({ setWalletPopup }) => {
  const history = useHistory()
  const { addToast } = useToasts()
  const { allCurrencies } = useSelector((state) => state.gameSetting)
  const { user, selectedWallet } = useSelector((state) => state.user)
  const primaryCurrency = useMemo(() => allCurrencies?.find((currency) => currency?.primary)?.code || 'USD', [allCurrencies])
  const [cryptoCurrencies, setCryptoCurrencies] = useState({})
  const [selectedCurrency, setSelectedCurrency] = useState(null)
  const [selectedCryptoNetwork, setSelectedCryptoNetwork] = useState(null)
  const [selectedTab, setSelectedTab] = useState(TABS.DEPOSIT)
  const [cryptoNetwork, setCryptoNetwork] = useState(Object.keys(CryptoNetworkList)[0])

  const [conversionState, convertDispatch] = useReducer(convertReducer, { fiatAmount: 0, cryptoAmount: 0 })

  useEffect(() => {
    // filter out crypto currencies and map with user wallet's respective currency also set initial selected currency
    if (allCurrencies?.length && user?.wallets?.length) {
      const currencies = {}
      allCurrencies?.forEach((curr) => {
        if (!curr?.isFiat) {
          currencies[curr?.code] = user?.wallets?.find(wallet => wallet?.currencyId === curr?.id)
        }
      })
      if (currencies && currencies[Object.keys(currencies)[0]]) setSelectedCurrency(selectedCurrency ? currencies[selectedCurrency?.currency?.code] : currencies[Object.keys(currencies)[0]])
      setCryptoCurrencies(currencies)
    }
  }, [allCurrencies, user?.wallets])

  useEffect(() => {
    (async () => {
      if (selectedCurrency?.currency?.code && conversionState?.fiatAmount) {
        const convertedValue = await cryptoToFiat(selectedWallet?.currency?.code, selectedCurrency?.currency?.code, conversionState?.fiatAmount)
        const value = { fiatAmount: conversionState?.fiatAmount, cryptoAmount: convertedValue }
        convertDispatch({ type: 'toCryptoConvert', value })
      }
      if (selectedCurrency?.currency?.code) {
        setSelectedCryptoNetwork(CryptoNetworkList[selectedCurrency?.currency?.code][0]?.networkName)
      }
    })()
  }, [selectedCurrency?.currency?.code])

  const handleCurrencyChange = (currency) => {
    setSelectedCurrency(currency)
    setCryptoNetwork(currency?.currency?.code)
    convertDispatch({ type: 'resetConversionState' })
  }

  const handleTabChange = (tab) => {
    if (tab !== selectedTab) {
      setSelectedTab(tab)
      convertDispatch({ type: 'resetConversionState' })
      setSelectedCurrency(cryptoCurrencies[Object.keys(cryptoCurrencies)[0]])
      setCryptoNetwork(Object.keys(CryptoNetworkList)[0])
    }
  }

  const handleConversion = async (e, isFiat) => {
    const amount = e.target.value
    let value = { ...conversionState }
    let convertedValue = 0
    if (isFiat) {
      convertedValue = await cryptoToFiat(selectedWallet?.currency?.code, selectedCurrency?.currency?.code, +amount)
      value = { fiatAmount: +amount, cryptoAmount: +convertedValue }
    } else {
      convertedValue = await cryptoToFiat(selectedCurrency?.currency?.code, selectedWallet?.currency?.code, +amount)
      value = { fiatAmount: +convertedValue, cryptoAmount: +amount }
    }
    convertDispatch({ type: isFiat ? 'toCryptoConvert' : 'toFiatConvert', value })
    return value
  }

  const statusHandler = () => {
    addToast('KYC must be completed', { appearance: 'error' })
    history.push(ROUTE_PATHS.KYC)
    setWalletPopup(true)
  }

  const coinData = [
    {
      amount: '10K',
      price: '$10',
      free: 'Free 10.10',
    },
    {
      amount: '20K',
      price: '$20',
      free: 'Free 20.20',
    },
    {
      amount: '30K',
      price: '$30',
      free: 'Free 30.30',
    },
    {
      amount: '40K',
      price: '$10',
      free: 'Free 10.10',
    },
    {
      amount: '50K',
      price: '$20',
      free: 'Free 20.20',
    },
    {
      amount: '60K',
      price: '$30',
      free: 'Free 30.30',
    },
  ];


  return (
    <>
      <div>
        <div>
          <p>
            Purchase BlueChips
          </p>
        </div>
        <div className='d-flex justify-content-between wallet-bundle-section flex-column flex-lg-row'>
          <p>
            Select the amount you would like to purchase and <br /> proceed to check out. 100% secure.
          </p>

          <ul className='d-flex list-unstyled mb-0 align-items-center gap-3 p-3'>
            <li className='d-flex gap-2 align-items-center'>
              <span>
                1
              </span>
              Choose Bundle
            </li>

            <li className='d-flex gap-2 align-items-center'>
              <span>
                2
              </span>
              Checkout on next page
            </li>
          </ul>
        </div>

        <div className='coin-group-parent mt-3'>
          {coinData.map((item, index) => (
            <div className='coin-group position-relative' key={index}>
              <div className='coin-wrapper'>
                <div className='large-coin position-relative'>
                  <ChipsIcon />
                  <p className='amount position-absolute'>{item.amount}</p>
                </div>
              </div>

              <div className='group-bottom'>
                <h4>{item.price}</h4>
                <p>
                  {item.free}
                  <NoteIcon />
                </p>
              </div>

              <div className='position-absolute top-0 end-0'>
                <button className='pulse-icon'>
                  <PlusIcon />
                </button>
              </div>
              <div className='p-4 gap-3 position-absolute inset-0 group-overlay h-100 w-100 d-flex justify-content-center align-items-center flex-column'>
                <div className='d-flex gap-4'>
                  <span className='d-flex gap-2 align-items-center'>
                    10K
                    <ChipsIcon />
                  </span>
                  <span className='d-flex gap-2 align-items-center'>
                    10
                    <NoteIcon />
                  </span>
                </div>

                <div className='d-flex flex-column'>
                  <span>
                    Price:
                  </span>
                  <h5 className='m-0'>
                    $10
                  </h5>
                </div>

                <div className='buy-button w-100'>
                  <button className='common-btn w-100'>
                    Buy
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>


        {/* <ul className='nav nav-pills' id='myTab' role='tablist'>
          <li className='nav-item' role='presentation'>
            <button className='nav-link active' id='deposit-tab' data-bs-toggle='tab' data-bs-target='#deposit' type='button' role='tab' aria-controls='deposit' aria-selected='true' onClick={() => handleTabChange(TABS.DEPOSIT)}>Deposit</button>
          </li>
          <li className='nav-item' role='presentation'>
            {user?.sumsubKycStatus === 'completed'
              ? <button className='nav-link' id='withdraw-tab' data-bs-toggle='tab' data-bs-target='#withdraw' type='button' role='tab' aria-controls='withdraw' aria-selected='false' onClick={() => handleTabChange(TABS.WITHDRAW)}>Withdraw</button>
              : <button className='nav-link' type='button' role='tab' onClick={() => statusHandler()}>Withdraw</button>}
          </li>
        </ul>
        <div className='tab-content' id='myTabContent'>
          <DepositSection
            selectedWallet={selectedWallet}
            primaryCurrency={primaryCurrency}
            cryptoCurrencies={cryptoCurrencies}
            selectedCurrency={selectedCurrency}
            selectedNetwork={selectedCryptoNetwork}
            networkList={cryptoNetwork}
            setSelectedNetwork={setSelectedCryptoNetwork}
            conversionState={conversionState}
            setConversionState={convertDispatch}
            handleCurrencyChange={handleCurrencyChange}
            handleConversion={handleConversion}
          />
          <WithdrawSection
            selectedWallet={selectedWallet}
            primaryCurrency={primaryCurrency}
            cryptoCurrencies={cryptoCurrencies}
            selectedNetwork={selectedCryptoNetwork}
            networkList={cryptoNetwork}
            setSelectedNetwork={setSelectedCryptoNetwork}
            selectedCurrency={selectedCurrency}
            conversionState={conversionState}
            setConversionState={convertDispatch}
            selectedTab={selectedTab}
            handleCurrencyChange={handleCurrencyChange}
            handleConversion={handleConversion}
          />
        </div> */}
      </div>
    </>
  )
}

export default WalletPopupContent

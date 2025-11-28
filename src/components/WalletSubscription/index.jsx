import React, { lazy, memo, useEffect, useState } from 'react'
// import useWalletSocket from '../../Hooks/useWalletSocket'
import { useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { setSelectedWallet, setSumsubKycStatus, setUserData } from '../../redux-store/redux-slices/Users/user'
import { clearBreezeCashDetails, signalCloseRedeemModal } from '../../redux-store/redux-slices/BreezeCash/breezeCash.slice'
import { getAuthToken, setCurrentSelectedCurrency } from '../../utils/common-services/cookie.services'
import useWalletSocketNameSpace from '../../socket-resources/hooks/useWalletSocketNameSpace'
import { setHostKycPopup } from '../../redux-store/redux-slices/sumsub.slice'
import { KYC_LEVELS } from '../../utils/constants'
import { useToast } from '../CustomAddToast'

const CurrencyDropdown = lazy(() => import('../CurrencyDropdown'))
const WalletSubscription = (props) => {
  // const updatedWalletData = useWalletSocket()
  const listenUserWallet = useWalletSocketNameSpace()
  const { addToast } = useToast()

  const dispatch = useDispatch()
  const location = useLocation()
  const { user, selectedWallet } = useSelector((state) => state.user)
  const { showWin, betLock } = useSelector((state) => state.rouletteGame)

  const token = getAuthToken()
  const [updatedWalletData, setUpdatedWalletData] = useState(null)

  useEffect(() => {
    // as soon as the component is mounted, do the following tasks: subscribe to socket events
    if (token) {
      // const token = getAuthTokenFromCookie()
      const cleanUserWallet = listenUserWallet(handleUserWalletData, token)

      return () => {
        cleanUserWallet()
      }
    }
  }, [token])

  const handleUserWalletData = ({ data }) => {
    console.log('Wallet socket data received:', data)
    if (!data) return

    if (data?.sumsubKycStatus) {
      if (data?.sumsubKycStatus[KYC_LEVELS.ADVANCED] === 'completed') {
        addToast({ message: 'Identity verification completed successfully!', appearance: 'success' })
      } else if (data?.sumsubKycStatus[KYC_LEVELS.ADVANCED] === 'pending') {
        addToast({ message: 'Identity verification is under review, please wait for approval.', appearance: 'success' })
      }
      dispatch(setSumsubKycStatus(data.sumsubKycStatus))
    }

    if (data?.closeKycPopup) {
      dispatch(setHostKycPopup(false))
    }

    // If backend instructs to close payout flow, trigger modal close and clear Breeze Cash state
    if (data?.closePayoutPage) {
      dispatch(clearBreezeCashDetails())
      dispatch(signalCloseRedeemModal())
    }

    // Continue updating wallet balances as usual
    setUpdatedWalletData(data)
  }

  useEffect(() => {
    if (location?.pathname !== '/casino/game/roulette' && updatedWalletData) {
      updateUserBalanceOnWallet()
    }
  }, [updatedWalletData, location?.pathname])

  useEffect(() => {
    if (location?.pathname === '/casino/game/roulette' && !betLock && showWin && updatedWalletData) {
      updateUserBalanceOnWallet()
    }
  }, [location?.pathname, showWin, betLock])

  const updateUserBalanceOnWallet = () => {
    const userWalletData = user?.wallets
    const updatedUserWalletData = userWalletData?.map(ele => {
      if (ele.id === updatedWalletData.id) {
        return { ...ele, amount: updatedWalletData.amount }
      } else {
        return ele
      }
    })
    if (selectedWallet?.currencyId === updatedWalletData?.currencyId) {
      setCurrentSelectedCurrency(updatedWalletData?.currencyId)
      dispatch(setSelectedWallet({
        ...selectedWallet,
        amount: updatedWalletData.amount
      }))
    }

    dispatch(setUserData({
      ...user,
      wallets: updatedUserWalletData
    }))
  }

  return (
    <>
      <CurrencyDropdown {...props} />
    </>
  )
}

export default memo(WalletSubscription)

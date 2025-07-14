
import { WagmiConfig } from 'wagmi'
import { Web3Button, Web3Modal } from '@web3modal/react'
import { ethereumClient, wagmiClient } from '../../utils/helper'
import { useTranslation } from 'react-i18next'

function Profile () {
  const { t } = useTranslation('home')

  return (
    <>
      <div className='container'>
        <Web3Button icon='show' label={t('signUp.WalletConnect')} balance='show' />

      </div>

      <Web3Modal
        projectId={process.env.REACT_APP_WALLET_CONNECT_PROJECT_ID}
        ethereumClient={ethereumClient}
      />
    </>
  )
}

function WalletConnect () {
  return (
    <>
      <WagmiConfig client={wagmiClient}>
        <Profile />
      </WagmiConfig>
    </>
  )
}

export default WalletConnect

import React, { useCallback } from 'react'
import { ChipsIcon, NoteIcon } from '../../icons'
import './get-coins.scss'

const GetCoins = () => {
  const handleOpenPurchase = useCallback(() => {
    try {
      // Open existing Wallet/Purchase popup used in header
      const modalTrigger = document.createElement('button')
      modalTrigger.type = 'button'
      modalTrigger.setAttribute('data-bs-toggle', 'modal')
      modalTrigger.setAttribute('data-bs-target', '#walletModal')
      modalTrigger.style.display = 'none'
      document.body.appendChild(modalTrigger)
      modalTrigger.click()
      setTimeout(() => modalTrigger.remove(), 0)
    } catch (e) {
      console.error('Failed to open purchase popup', e)
    }
  }, [])

  const openSamplePdf = useCallback(async () => {
    const staticUrl = '/assets/docs/get-coins.pdf'

    // Try to open directly in a new tab
    const win = window.open(staticUrl, '_blank', 'noopener,noreferrer')
    if (win) {
      win.opener = null
      return
    }

    // Fallback: fetch and open a blob in a new tab
    try {
      const res = await fetch(staticUrl)
      if (res.ok) {
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        window.open(url, '_blank', 'noopener,noreferrer')
        setTimeout(() => URL.revokeObjectURL(url), 5000)
        return
      }
    } catch (e) {}

    // Last resort: open a simple text blob as PDF so user sees something
    const pdfText = 'Mail-In Entry: An Authorized Account Holder (defined below) can receive free LiveCash via a mail-in request.'
    const blob = new Blob([pdfText], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank', 'noopener,noreferrer')
    setTimeout(() => URL.revokeObjectURL(url), 5000)
  }, [])

  return (
    <div className='get-coins-page container-fluid'>
      <div className='row justify-content-center'>
        <div className='col-12 col-lg-10'>
          <h1 className='page-title'>Get Coins</h1>
          <div className='cards-grid'>
            <div className='get-coins-card' role='button' onClick={handleOpenPurchase}>
              <div className='card-icon'><ChipsIcon /></div>
              <div className='card-content'>
                <h3>Purchase Coins</h3>
                <p>Open the checkout to purchase BlueChips securely.</p>
              </div>
              <div className='card-cta'>Open Checkout</div>
            </div>

            <div className='get-coins-card' role='button' onClick={openSamplePdf}>
              <div className='card-icon'><NoteIcon /></div>
              <div className='card-content'>
                <h3>Open Guide</h3>
                <p>Open a PDF guide in a new tab. This is a sample file for now.</p>
              </div>
              <div className='card-cta'>Open PDF</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GetCoins

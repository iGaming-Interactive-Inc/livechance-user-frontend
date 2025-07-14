import React, { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { blockInvalidChar } from '../../utils/helper'
import currenciesData from './../../utils/currency.json'

const WithdrawCard = ({ wallet, setSelectedWallet, setWithdrawAmount, setWithdrawAddress, withdrawAddress, withdrawAmount }) => {
  const { t } = useTranslation('transaction')

  const handleSelectedWallet = (walletInfo) => {
    setSelectedWallet(walletInfo)
    setWithdrawAmount('')
    setWithdrawAddress('')
  }

  return (
    <>
      <div className='accordion-item'>
        <h2 className='accordion-header' id='flush-headingOne'>
          <button
            className='accordion-button '
            type='button'
            data-bs-toggle='collapse'
            onClick={() => handleSelectedWallet(wallet)}
            data-bs-target={`#${currenciesData[wallet.currency?.code.toLowerCase()]?.collapseId}`}
            aria-expanded='true'
            aria-controls={currenciesData[wallet.currency.code.toLowerCase()]?.collapseId}
          >
            <div className='img-box'>
              <img
                src={currenciesData[wallet.currency.code.toLowerCase()]?.coinImg}
                className='img-fluid'
                alt='Currency Img'
              />
            </div>
            <div className='d-flex justify-content-between w-100'>
              <span className='text'>{wallet.currency.code}</span>
              <span className='figure-text'>{wallet.amount}</span>
            </div>
          </button>
        </h2>
        <div
          id={currenciesData[wallet.currency?.code.toLowerCase()]?.collapseId}
          className='accordion-collapse collapse'
          aria-labelledby='flush-headingOne'
          data-bs-parent='#accordionWithdraw'
        >
          <div className='accordion-body'>
            <div className='row'>
              <div className='col-lg-12 col-sm-12 mb-3'>
                <label className='form-label small mb-1'>
                  {t('withdraw.amountField.title')}
                </label>
                <input
                  type='number'
                  className='form-control form-secondary'
                  placeholder={t('withdraw.amountField.placeholder')}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  onKeyDown={blockInvalidChar}

                />
              </div>
              <div className='col-lg-12 col-sm-12 mb-3'>
                <label className='form-label small mb-1'>{t('withdraw.addressField.title')}</label>
                <input
                  type='text'
                  className='form-control form-secondary'
                  placeholder={t('withdraw.addressField.placeholder')}
                  value={withdrawAddress}
                  onChange={(e) => setWithdrawAddress(e.target.value)}
                />
              </div>
              <div className='col-lg-12 col-sm-12'>
                <ul className='list-text-box'>
                  <li className='list-text'>
                    {t('withdraw.noteDesc')}
                  </li>
                  <li className='list-text'>
                    {t('withdraw.note-Sublist')}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default memo(WithdrawCard)

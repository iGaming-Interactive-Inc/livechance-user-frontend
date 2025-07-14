import React, { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { momentConvertInTime } from '../../utils/helper'
import Loader from '../Loader'
import { LOADER } from '../../utils/constants'

const TransactionHistory = ({ transactionData, loading }) => {
  const { t } = useTranslation('transaction')

  return (
    <div className='table-responsive'>
      <table className='table table-striped'>
        <thead>
          <tr>
            <th className='text-left'>{t('depositWithdrawTX.date')}</th>
            <th className='text-center'>{t('depositWithdrawTX.amount')}</th>
            {/* <th className='text-center'>{t('depositWithdrawTX.txId')}</th> */}
            <th className='text-center' style={{ whiteSpace: 'nowrap' }}>{t('depositWithdrawTX.txType')}</th>
            <th className='text-right'>{t('depositWithdrawTX.status')}</th>
          </tr>
        </thead>
        <tbody>
          {transactionData && transactionData.length
            ? transactionData?.map(data => (
              <tr key={data.id}>
                <td className='text-left' style={{ whiteSpace: 'nowrap' }}>{momentConvertInTime(data?.updatedAt)}</td>
                <td className='text-center'>{data?.amount?.toFixed(6)}</td>
                {/* <td className='text-center'>{data?.transactionId}</td> */}
                <td className='text-center'>{data?.transactionType}</td>
                <td className='text-right'>{data?.status}</td>
              </tr>
              ))
            : (
              <tr className='text-center'>
                <td colSpan='5'>
                  {loading
                    ? (
                      <Loader component={LOADER.TABLE_CELL} />
                      )
                    : (
                        t('depositWithdrawTX.noData')
                      )}
                </td>
              </tr>

              )}
        </tbody>
      </table>
    </div>
  )
}

export default memo(TransactionHistory)

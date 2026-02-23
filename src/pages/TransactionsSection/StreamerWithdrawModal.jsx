import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useToast } from '../../components/CustomAddToast'
import { createStreamerWithdrawal } from '../../redux-store/redux/thunk/Users/User'

const MINIMUM_WITHDRAWAL = 100

const StreamerWithdrawModal = ({ balance, onClose }) => {
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const { streamerWithdrawLoading } = useSelector((state) => state.user)
  const [amount, setAmount] = useState('')
  const [payoutUrl, setPayoutUrl] = useState(null)

  const numAmount = Number(amount)
  const isValid = numAmount >= MINIMUM_WITHDRAWAL && numAmount <= (balance || 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!isValid || streamerWithdrawLoading) return

    try {
      const result = await dispatch(createStreamerWithdrawal({ amount: numAmount, addToast })).unwrap()
      const url = result?.data?.data?.url
      if (url) {
        setPayoutUrl(url)
      } else {
        onClose()
      }
    } catch (err) {
      // Error toast already shown by thunk
    }
  }

  return (
    <div className='modal fade show' id='streamer-withdraw-modal' style={{ display: 'block' }}>
      <div className='modal-dialog modal-dialog-centered' style={payoutUrl ? { maxWidth: '600px' } : {}}>
        <div className='modal-content'>
          <div className='modal-header py-3 border-0 px-4'>
            <h5 className='modal-title fs-5 text-white ms-2'>
              {payoutUrl ? 'Complete Withdrawal' : 'Withdraw from Streamer Wallet'}
            </h5>
            <button
              type='button'
              className='btn-close btn-close-white small'
              onClick={onClose}
            />
          </div>
          <div className='modal-body px-4 pb-4'>
            {payoutUrl
              ? (
                <iframe
                  title='BreezeCash Payout'
                  src={payoutUrl}
                  style={{ width: '100%', height: '500px', border: 'none', borderRadius: '8px' }}
                  allow='payment *; clipboard-write *'
                />
                )
              : (
                <form onSubmit={handleSubmit}>
                  <div className='mb-3'>
                    <label className='form-label text-white'>
                      Available Balance: <strong>${Number(balance || 0).toFixed(2)}</strong>
                    </label>
                  </div>
                  <div className='mb-3'>
                    <label className='form-label text-white' htmlFor='withdraw-amount'>
                      Withdrawal Amount (USD)
                    </label>
                    <input
                      id='withdraw-amount'
                      type='number'
                      className='form-control'
                      placeholder={`Min $${MINIMUM_WITHDRAWAL}`}
                      min={MINIMUM_WITHDRAWAL}
                      max={balance || 0}
                      step='0.01'
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      disabled={streamerWithdrawLoading}
                    />
                    {amount && !isValid && (
                      <small className='text-danger mt-1 d-block'>
                        {numAmount < MINIMUM_WITHDRAWAL
                          ? `Minimum withdrawal is $${MINIMUM_WITHDRAWAL}`
                          : `Amount exceeds available balance ($${Number(balance).toFixed(2)})`}
                      </small>
                    )}
                  </div>
                  <div className='d-flex gap-2 justify-content-end'>
                    <button
                      type='button'
                      className='btn secondary-btn'
                      onClick={onClose}
                      disabled={streamerWithdrawLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type='submit'
                      className='btn primary-btn'
                      disabled={!isValid || streamerWithdrawLoading}
                    >
                      {streamerWithdrawLoading ? 'Processing...' : 'Withdraw'}
                    </button>
                  </div>
                </form>
                )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default StreamerWithdrawModal

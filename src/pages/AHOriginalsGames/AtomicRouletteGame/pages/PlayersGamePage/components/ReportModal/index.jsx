import { useMemo, useState } from 'react'
import CommonModal from '../../../../../../../components/CommonModal'
import { CommonButton } from '../../../../../../../components/CustomButton'
import './report-modal.scss'

const WORD_LIMIT = 300

const ReportModal = ({ show, onClose, onSubmit }) => {
  const [reason, setReason] = useState('')
  const [details, setDetails] = useState('')

  const wordCount = useMemo(() => {
    if (!details?.trim()) return 0
    return details.trim().split(/\s+/).length
  }, [details])

  const handleDetailsChange = (event) => {
    const nextValue = event.target.value
    const nextWordCount = nextValue.trim() ? nextValue.trim().split(/\s+/).length : 0

    if (nextWordCount <= WORD_LIMIT || nextValue.length < details.length) {
      setDetails(nextValue)
    }
  }

  const reportReasons = [
    { value: '', label: 'Select reason' },
    { value: 'harassment', label: 'Harassment or hate speech' },
    { value: 'cheating', label: 'Cheating or fraud' },
    { value: 'spam', label: 'Spam or advertising' },
    { value: 'impersonation', label: 'Impersonation' },
    { value: 'other', label: 'Other' }
  ]

  return (
    <CommonModal
      show={show}
      onClose={onClose}
      title='Report'
      footer
    >
      <div className='report-modal-content'>
        <div className='report-field'>
          <label htmlFor='report-reason'>Reason</label>
          <div className='report-select-wrapper'>
            <select
              id='report-reason'
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            >
              {reportReasons.map(option => (
                <option key={option.value || 'default'} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className='report-field'>
          <label htmlFor='report-details'>Details</label>
          <textarea
            id='report-details'
            value={details}
            onChange={handleDetailsChange}
            placeholder='Share details about the issue...'
            rows={6}
          />
          <div className='report-word-count'>
            {wordCount}/{WORD_LIMIT} words
          </div>
        </div>

        <div className='report-actions'>
          <CommonButton
            label='Cancel'
            variant='outline'
            onClick={onClose}
          />
          <CommonButton
            label='Submit Report'
            onClick={() => onSubmit?.({ reportLabel: reason, description: details })}
            disabled={!reason || !details.trim()}
          />
        </div>
      </div>
    </CommonModal>
  )
}

export default ReportModal

import { InfiniteRatingIcon } from '../../icons'
import './radiotab.scss'

const RadioTabs = ({ options, selectedValue, onChange, ratingValue, disabled = false }) => {
  return (
    <div className='radio-buttons'>
      {options.map((option) => {
        const isActive = selectedValue === option.value
        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={`${isActive ? 'active' : ''}`}
            disabled={disabled}
          >
            {
              !ratingValue &&
                <span className='radio-tabs' />
            }

            {option.label === '∞'
              ? (
                <InfiniteRatingIcon />
                )
              : option.label}
          </button>
        )
      })}
    </div>
  )
}

export default RadioTabs

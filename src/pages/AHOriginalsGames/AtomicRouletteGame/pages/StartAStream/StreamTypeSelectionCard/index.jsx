import './streamTypeSelectionCard.scss'

const StreamTypeSelectionCard = ({ title = '', desc = '', isActive, onSelectCard }) => {
  return (
    <div className={`stream-type-selection-card-wrapper ${isActive ? 'active' : ''}`} onClick={onSelectCard}>
      <div className='stream-type-title'>{title}</div>
      <div className='stream-type-description'>{desc}</div>
    </div>
  )
}

export default StreamTypeSelectionCard

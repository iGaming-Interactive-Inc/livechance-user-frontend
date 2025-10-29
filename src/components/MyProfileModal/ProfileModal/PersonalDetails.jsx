import XPProgressBar from '../../common/XPProgressBar'
import LevelIcon from '../../common/LevelIcon'

const PersonalDetails = ({ user }) => {
  const { currentXp, level, nextLevelXp } = user
  return (
    <div className='personal-details'>
      <LevelIcon level={Number(level)} />
      <div className='flex-1'>
        <div className='username'>{user?.userName || ''}</div>
        <XPProgressBar currentXP={currentXp} maxXP={nextLevelXp} />
      </div>
    </div>
  )
}

export default PersonalDetails

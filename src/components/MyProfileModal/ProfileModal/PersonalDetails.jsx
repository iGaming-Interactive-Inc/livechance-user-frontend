import IconLevel2 from './IconLevelTwo.jsx'
import XPProgressBar from '../../common/XPProgressBar'

const PersonalDetails = ({ user }) => {
  return (
    <div class='personal-details'>
      <IconLevel2 />
      <div>
        <div class='username'>{user?.userName || ''}</div>
        <XPProgressBar currentXP={8100} maxXP={10000} />
      </div>
    </div>
  )
}

export default PersonalDetails

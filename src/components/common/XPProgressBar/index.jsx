import React from 'react'
import './_xpProgressBar.scss'
import { isMobile } from 'react-device-detect'
import { InfoTooltipIcon } from '../../../icons'
import { getCurrentLevelProgressPercentage } from '../../../utils/common-functions'
import Tooltip from 'rc-tooltip'

const XPProgressBar = ({ currentXP }) => {
  const percentage = getCurrentLevelProgressPercentage(currentXP)

  const BAR_TOTAL_WIDTH = isMobile ? 175 : 274

  // Calculate the width of the fill bar in pixels
  // Math.round() is used to ensure a clean pixel value
  const fillWidth = Math.round((percentage / 100) * BAR_TOTAL_WIDTH)

  // Format the XP count with a comma for better readability if needed
  const formattedXP = currentXP?.toLocaleString()

  const overlayText = 'This is your progress until the next level. When you level up, you earn new rewards. Earn more XP and level up quicker by playing more games.'

  return (
    <div className='progress-container'>
      <div className='progress-bar'>
        {/* The style for width is applied inline using the calculated fillWidth */}
        <div className='progress-bar-bg'>
          <div
            className='progress-bar-fill'
            style={{ width: `${fillWidth}px` }}
          />
        </div>
        {/* Display the percentage */}
        <div className='progress-percent'>{Math.round(percentage)}%</div>
        <Tooltip
          overlay={overlayText}
          placement='bottomRight'
          destroyTooltipOnHide
          overlayStyle={{ maxWidth: 260, whiteSpace: 'normal', wordBreak: 'break-word' }}
          getTooltipContainer={() => document.getElementById('my-profile-modal') || document.body}
        >
          <span className='cursor-pointer'><InfoTooltipIcon /></span>
        </Tooltip>
      </div>

      {/* Display the XP count */}
      {!isMobile && <div className='xp-count'>{formattedXP} XP</div>}
    </div>
  )
}

export default XPProgressBar

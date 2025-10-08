import React from 'react'
import Icon from '../../Icon'
import './_levelCard.scss'

const LevelCard = () => {
  return (
    <div className='bg-[#0d111c] level-up-card-wrapper'>
      {/* Main Level Card Container */}
      <div className='level-card-container'>
        <div className='level-card-level-icon'>
          <Icon name='level-two' />
        </div>
        <div className='level-icon-wrapper' />

        {/* Level Heading Text */}
        <div className='level-heading'>Level 4</div>

        {/* XP Target Text */}
        <div className='xp-target-text'>100,000 XP</div>

        {/* Level Up Rewards Title */}
        <div className='rewards-title'>Level Up Rewards</div>

        {/* Rewards List */}
        <div className='rewards-list'>
          <div className='reward-item'>
            <div className='reward-text'>Rakeback Rewards</div>
            <div className='reward-icon-wrapper'>
              <Icon name='lock' />
            </div>
          </div>

          <div className='reward-item'>
            <div className='reward-text'>Monthly Rewards</div>
            <div className='reward-icon-wrapper'>
              <Icon name='lock' />
            </div>
          </div>

          <div className='reward-item'>
            <div className='reward-text'>VIP Host</div>
            <div className='reward-icon-wrapper'>
              <Icon name='lock' />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LevelCard
